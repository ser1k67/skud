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
            {status === "connecting" && (
              <span className={styles.status}> · Подключение...</span>
            )}
            {status === "streaming" && (
              <span className={`${styles.status} ${styles.statusLive}`}> · LIVE</span>
            )}
            {status === "error" && (
              <span className={`${styles.status} ${styles.statusError}`}> · Ошибка</span>
            )}
          </span>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Закрыть окно"
            title="Закрыть"
          >
            X
          </button>
        </div>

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