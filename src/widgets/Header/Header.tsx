import { useState } from "react";
import styles from "./Header.module.css";
import {
  CameraStreamModal,
  createMockPixelSocket,
  useCameraStream,
} from "../../features/camera-stream";

type ShiftAction = "open" | "close" | null;

const CAMERA_WIDTH = 640;
const CAMERA_HEIGHT = 480;

export function Header() {
  const [shiftAction, setShiftAction] = useState<ShiftAction>(null);
  const [employersListModal, setEmployersListModal] = useState(false);

  const camera = useCameraStream({
    url: "",
    width: CAMERA_WIDTH,
    height: CAMERA_HEIGHT,
    // Убери createSocket, когда подключишь реальный бэк в url:
    createSocket: () => createMockPixelSocket(6, CAMERA_HEIGHT),
  });

  const handleOpenShift = () => {
    setShiftAction("open");
    camera.start();
  };

  const handleCloseShift = () => {
    setShiftAction("close");
    camera.start();
  };

  const handleStopCamera = () => {
    camera.stop();
    setShiftAction(null);
  };

  const titleByAction =
    shiftAction === "open"
      ? "Начать смену"
      : shiftAction === "close"
        ? "Закончить смену"
        : "Камера";

  return (
    <>
      <div className={styles.layout}>
        <div className={styles.btnlayout}>
          <div className={styles.openshift} onClick={handleOpenShift}>
            Начать смену
          </div>
          <div className={styles.closeshift} onClick={handleCloseShift}>
            Закончить смену
          </div>
        </div>

        <div className={styles.btnlayout}>
          <div className={styles.employersListBtn} onClick={() => {}}>
            История смен
          </div>
          <div
            className={styles.employersListBtn}
            onClick={() => setEmployersListModal(true)}
          >
            Сотрудники
          </div>
        </div>
      </div>

      <CameraStreamModal
        isOpen={camera.isModalOpen}
        status={camera.status}
        error={camera.error}
        width={CAMERA_WIDTH}
        height={CAMERA_HEIGHT}
        canvasRef={camera.canvasRef}
        title={titleByAction}
        onClose={handleStopCamera}
      />
    </>
  );
}