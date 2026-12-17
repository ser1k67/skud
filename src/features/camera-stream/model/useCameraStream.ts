import { useCallback, useEffect, useReducer, useRef } from "react";
import { cameraReducer, INITIAL_CAMERA_STATE } from "./cameraMachine.ts";

interface UseCameraStreamOptions {
  url: string;
  width: number;
  height: number;
  createSocket?: (url: string) => WebSocket;
}

export function useCameraStream({
  url,
  width,
  height,
  createSocket,
}: UseCameraStreamOptions) {
  const [state, dispatch] = useReducer(cameraReducer, INITIAL_CAMERA_STATE);

  const wsRef = useRef<WebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

  const start = useCallback(() => {
    if (wsRef.current) return;

    dispatch({ type: "START" });

    const ws = createSocket ? createSocket(url) : new WebSocket(url);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;

    ws.onopen = () => {
      dispatch({ type: "WS_OPEN" });
    };

    ws.onmessage = (event) => {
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
  }, [closeSocketOnly, createSocket, height, url, width]);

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

export function createMockPixelSocket(width: number, height: number): WebSocket {
  let timerId: number | null = null;
  let tick = 0;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const fakeSocket = {
    binaryType: "arraybuffer" as BinaryType,
    onopen: null as ((ev: Event) => void) | null,
    onmessage: null as ((ev: MessageEvent) => void) | null,
    onerror: null as ((ev: Event) => void) | null,
    onclose: null as ((ev: CloseEvent) => void) | null,
    close() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      this.onclose?.(new CloseEvent("close"));
    },
  };

  window.setTimeout(() => {
    fakeSocket.onopen?.(new Event("open"));

    timerId = window.setInterval(() => {
      if (!ctx) return;
      tick += 1;

      ctx.fillStyle = "#2c2c2f";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#79ae56";
      ctx.fillRect((tick * 12) % width, 0, 48, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      fakeSocket.onmessage?.({
        data: imageData.data.buffer.slice(0),
      } as MessageEvent);
    }, 100);
  }, 100);

  return fakeSocket as unknown as WebSocket;
}