import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Header.module.css";
import {
  CameraStreamModal,
  useCameraStream,
} from "../../features/camera-stream";
import { AddEmployeeModal } from "../../features/employerAdd/ui/AddEmployeeModal";
import { EditEmployeeModal } from "../../features/employerRedact/ui/EditEmployeeModal";
import { DeleteEmployeeModal } from "../../features/employerDelete/ui/DeleteEmployeeModal";
import { ImportEmployeesModal } from "../../features/employeesImport/ui/ImportEmployeesModal";
import { ShiftHistoryModal } from "../../features/employeesHistory/ui/ShiftHistoryModal";

type ShiftAction = "open" | "close" | null;
type OpenMenu = "shift" | "employees" | null;

const CAMERA_WIDTH = 640;
const CAMERA_HEIGHT = 480;

const WS_BASE_URL =
  import.meta.env.VITE_WS_SHIFT_URL ?? "ws://127.0.0.1:8080/api/ws/shift";

function buildShiftSocketUrl(action: ShiftAction): string {
  const url = new URL(WS_BASE_URL);
  if (action) {
    url.searchParams.set("action", action);
  }
  return url.toString();
}

export function Header() {
  const [shiftAction, setShiftAction] = useState<ShiftAction>(null);
  const [addEmployeeModal, setAddEmployeeModal] = useState(false);
  const [importExcelModal, setImportExcelModal] = useState(false);
  const [shiftHistoryModal, setShiftHistoryModal] = useState(false);
  const [editEmployeeModal, setEditEmployeeModal] = useState(false);
  const [deleteEmployeeModal, setDeleteEmployeeModal] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

  const headerRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const wsUrl = useMemo(() => buildShiftSocketUrl(shiftAction), [shiftAction]);

  const camera = useCameraStream({
    url: wsUrl,
    width: CAMERA_WIDTH,
    height: CAMERA_HEIGHT,
  });

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleMouseEnter = (menu: OpenMenu) => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setOpenMenu(menu);
    }, 100);
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 140);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        clearHoverTimer();
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearHoverTimer();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleShiftClick = (action: Exclude<ShiftAction, null>) => {
    clearHoverTimer();
    setOpenMenu(null);
    setShiftAction(action);
    window.setTimeout(() => {
      camera.start();
    }, 0);
  };

  const handleStopCamera = () => {
    camera.stop();
    setShiftAction(null);
  };

  const handleOpenAddEmployee = () => {
    clearHoverTimer();
    setOpenMenu(null);
    setAddEmployeeModal(true);
  };

  const handleOpenImportExcel = () => {
    clearHoverTimer();
    setOpenMenu(null);
    setImportExcelModal(true);
  };

  const handleOpenEditEmployee = () => {
    clearHoverTimer();
    setOpenMenu(null);
    setEditEmployeeModal(true);
  };

  const handleOpenDeleteEmployee = () => {
    clearHoverTimer();
    setOpenMenu(null);
    setDeleteEmployeeModal(true);
  };

  const titleByAction =
    shiftAction === "open"
      ? "Начать смену"
      : shiftAction === "close"
        ? "Закончить смену"
        : "Камера";

  return (
    <>
      <header className={styles.layout} ref={headerRef}>
        {/* Плашка 1: Смена */}
        <div
          className={styles.dropdown}
          onMouseEnter={() => handleMouseEnter("shift")}
          onMouseLeave={handleMouseLeave}
        >
          <button
            type="button"
            className={`${styles.tabBtn} ${openMenu === "shift" ? styles.tabBtnOpen : ""}`}
            aria-expanded={openMenu === "shift"}
            onClick={() => {
              clearHoverTimer();
              setOpenMenu((prev) => (prev === "shift" ? null : "shift"));
            }}
          >
            <span>Смена</span>
            <span className={styles.chevron}>▾</span>
          </button>

          {openMenu === "shift" && (
            <div className={styles.menu} role="menu">
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuItemAccent}`}
                onClick={() => handleShiftClick("open")}
              >
                Начать смену
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => handleShiftClick("close")}
              >
                Закончить смену
              </button>
              <div className={styles.menuSep} />
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => {
                  clearHoverTimer();
                  setOpenMenu(null);
                  setShiftHistoryModal(true);
                }}
              >
                История смен
              </button>
            </div>
          )}
        </div>

        {/* Плашка 2: Сотрудники */}
        <div
          className={styles.dropdown}
          onMouseEnter={() => handleMouseEnter("employees")}
          onMouseLeave={handleMouseLeave}
        >
          <button
            type="button"
            className={`${styles.tabBtn} ${openMenu === "employees" ? styles.tabBtnOpen : ""}`}
            aria-expanded={openMenu === "employees"}
            onClick={() => {
              clearHoverTimer();
              setOpenMenu((prev) => (prev === "employees" ? null : "employees"));
            }}
          >
            <span>Сотрудники</span>
            <span className={styles.chevron}>▾</span>
          </button>

          {openMenu === "employees" && (
            <div className={styles.menu} role="menu">
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuItemAccent}`}
                onClick={handleOpenAddEmployee}
              >
                Добавить
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={handleOpenImportExcel}
              >
                Загрузить из Excel
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={handleOpenEditEmployee}
              >
                Редактировать
              </button>
              <div className={styles.menuSep} />
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={handleOpenDeleteEmployee}
              >
                Удалить
              </button>
            </div>
          )}
        </div>
      </header>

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

      <AddEmployeeModal
        isOpen={addEmployeeModal}
        onClose={() => setAddEmployeeModal(false)}
      />

      <ShiftHistoryModal
        isOpen={shiftHistoryModal}
        onClose={() => setShiftHistoryModal(false)}
      />

      <ImportEmployeesModal
        isOpen={importExcelModal}
        onClose={() => setImportExcelModal(false)}
      />

      <EditEmployeeModal
        isOpen={editEmployeeModal}
        onClose={() => setEditEmployeeModal(false)}
      />

      <DeleteEmployeeModal
        isOpen={deleteEmployeeModal}
        onClose={() => setDeleteEmployeeModal(false)}
      />
    </>
  );
}