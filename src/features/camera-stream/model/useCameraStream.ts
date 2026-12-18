import { useCallback, useEffect, useReducer, useRef } from "react";
import { cameraReducer, INITIAL_CAMERA_STATE } from "./cameraMachine.ts";

export type ShiftAction = "open" | "close";

export interface ShiftSocketEvent {
  type: "matched" | "no_match" | "status" | "error";
  message?: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    staffRole: string;
  };
}

interface UseCameraStreamOptions {
  url: string;
  width: number;
  height: number;
  defaultAction?: ShiftAction;
  createSocket?: (url: string, action: ShiftAction) => WebSocket;
  onEvent?: (event: ShiftSocketEvent) => void;
}

function buildWsUrl(baseUrl: string, action: ShiftAction): string {
  const parsed = new URL(baseUrl);
  parsed.searchParams.set("action", action);
  return parsed.toString();
}

export function useCameraStream({
  url,
  width,
  height,
  defaultAction = "open",
  createSocket,
  onEvent,
}: UseCameraStreamOptions) {
  const [state, dispatch] = useReducer(cameraReducer, INITIAL_CAMERA_STATE);

  const wsRef = useRef<WebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastActionRef = useRef<ShiftAction>(defaultAction);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const closeSocketOnly = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onerror = null;
      wsRef.current.onclose = null;
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    closeSocketOnly();
    dispatch({ type: "STOP" });
  }, [closeSocketOnly]);

  const start = useCallback(
    (action?: ShiftAction) => {
      if (wsRef.current) return;
      if (!url && !createSocket) {
        dispatch({
          type: "WS_ERROR",
          message: "Не задан WebSocket URL камеры",
        });
        return;
      }

      const activeAction = action ?? lastActionRef.current;
      lastActionRef.current = activeAction;

      dispatch({ type: "START" });

      const targetUrl = url ? buildWsUrl(url, activeAction) : "";
      const ws = createSocket
        ? createSocket(targetUrl, activeAction)
        : new WebSocket(targetUrl);

      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      ws.onopen = () => {
        dispatch({ type: "WS_OPEN" });
      };

      ws.onmessage = (event) => {
        if (typeof event.data === "string") {
          try {
            const payload = JSON.parse(event.data) as ShiftSocketEvent;
            onEventRef.current?.(payload);
            if (payload.type === "error" && payload.message) {
              closeSocketOnly();
              dispatch({ type: "WS_ERROR", message: payload.message });
            }
          } catch {
            // Игнорируем не-JSON текстовые кадры, если такие появятся
          }
          return;
        }

        if (!(event.data instanceof ArrayBuffer)) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const expectedLength = width * height * 4;
        if (event.data.byteLength !== expectedLength) {
          closeSocketOnly();
          dispatch({
            type: "FRAME_SIZE_MISMATCH",
            message: `Кадр ${event.data.byteLength} Б != ${width}x${height}x4 (${expectedLength} Б)`,
          });
          return;
        }

        const pixels = new Uint8ClampedArray(event.data);
        const imageData = new ImageData(pixels, width, height);
        ctx.putImageData(imageData, 0, 0);
      };

      ws.onerror = () => {
        closeSocketOnly();
        dispatch({ type: "WS_ERROR", message: "Ошибка WebSocket-соединения" });
      };

      ws.onclose = () => {
        wsRef.current = null;
        dispatch({ type: "WS_CLOSE" });
      };
    },
    [closeSocketOnly, createSocket, height, url, width]
  );

  const toggle = useCallback(() => {
    const isActive = state.status === "connecting" || state.status === "streaming";
    if (isActive) {
      stop();
    } else {
      start();
    }
  }, [start, state.status, stop]);

  useEffect(() => {
    return () => {
      closeSocketOnly();
    };
  }, [closeSocketOnly]);

  return {
    status: state.status,
    isModalOpen: state.isModalOpen,
    error: state.error,
    canvasRef,
    start,
    stop,
    toggle,
  };
}