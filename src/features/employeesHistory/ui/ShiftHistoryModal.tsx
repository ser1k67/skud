import { useState } from "react";
import styles from "./ShiftHistoryModal.module.css";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { downloadShiftsExcel } from "../api/exportShifts";

interface ShiftHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function toInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ShiftHistoryModal({ isOpen, onClose }: ShiftHistoryModalProps) {
  const toast = useToast();

  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(today.getDate() - 7);

  const [from, setFrom] = useState(() => toInputDate(weekAgo));
  const [to, setTo] = useState(() => toInputDate(today));
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const applyPreset = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setError(null);
    setFrom(toInputDate(start));
    setTo(toInputDate(end));
  };

  const applyCurrentMonth = () => {
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth(), 1);
    setError(null);
    setFrom(toInputDate(start));
    setTo(toInputDate(end));
  };

  const handleClose = () => {
    if (isDownloading) return;
    setError(null);
    onClose();
  };

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!from || !to) {
      setError("Выберите обе даты");
      return;
    }
    if (from > to) {
      setError("Дата начала не может быть позже даты окончания");
      return;
    }

    setIsDownloading(true);
    try {
      const blob = await downloadShiftsExcel({ from, to });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `shifts_${from}_${to}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("История смен скачана");
      onClose();
    } catch {
      setError("Не удалось выгрузить историю смен");
      toast.error("Не удалось выгрузить историю смен");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <h2 className={styles.title}>История смен</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleClose}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <form className={styles.form} onSubmit={handleDownload}>
          <div className={styles.presets}>
            <button
              type="button"
              className={styles.presetBtn}
              onClick={() => applyPreset(7)}
              disabled={isDownloading}
            >
              7 дней
            </button>
            <button
              type="button"
              className={styles.presetBtn}
              onClick={() => applyPreset(30)}
              disabled={isDownloading}
            >
              30 дней
            </button>
            <button
              type="button"
              className={styles.presetBtn}
              onClick={applyCurrentMonth}
              disabled={isDownloading}
            >
              Этот месяц
            </button>
          </div>

          <div className={styles.datesRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="shifts-from">
                С даты
              </label>
              <input
                id="shifts-from"
                type="date"
                className={styles.input}
                value={from}
                max={to || undefined}
                onChange={(e) => {
                  setError(null);
                  setFrom(e.target.value);
                }}
                disabled={isDownloading}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="shifts-to">
                По дату
              </label>
              <input
                id="shifts-to"
                type="date"
                className={styles.input}
                value={to}
                min={from || undefined}
                onChange={(e) => {
                  setError(null);
                  setTo(e.target.value);
                }}
                disabled={isDownloading}
              />
            </div>
          </div>

          {error && <div className={styles.errorBox}>{error}</div>}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={handleClose}
              disabled={isDownloading}
            >
              Отмена
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isDownloading}
            >
              {isDownloading ? "Выгрузка..." : "Скачать Excel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}