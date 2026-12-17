import type { RefObject } from "react";
import type { CameraStatus } from "../model/cameraMachine.ts";
import styles from "./CameraStreamModal.module.css";

interface CameraStreamModalProps {
  isOpen: boolean;
  status: CameraStatus;
  error: string | null;
  width: number;
  height: number;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  title?: string;
  onClose: () => void;
}

export function CameraStreamModal({
  isOpen,
  status,
  error,
  width,
  height,
  canvasRef,
  title = "Камера",
  onClose,
}: CameraStreamModalProps) {
  return (
    <div
      className={styles.overlay}
      style={{ display: isOpen ? "flex" : "none" }}
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <span>
            {title}
            {status === "connecting" && " · Подключение..."}
            {status === "streaming" && " · LIVE"}
            {status === "error" && " · Ошибка"}
          </span>

          <button type="button" className={styles.closeBtn} onClick={onClose}>
            Закрыть
          </button>
        </div>
        {/* остальное без изменений */}

        {error && <div className={styles.error}>{error}</div>}

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className={styles.canvas}
        />
      </div>
    </div>
  );
}