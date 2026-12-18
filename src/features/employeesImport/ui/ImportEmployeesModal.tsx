import { useRef, useState } from "react";
import styles from "./ImportEmployeesModal.module.css";
import { useEmployeesImport } from "../model/useEmployeesImport";

interface ImportEmployeesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ImportEmployeesModal({ isOpen, onClose, onSuccess }: ImportEmployeesModalProps) {
  const [managerNickname, setManagerNickname] = useState("");
  const [managerPassword, setManagerPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    file,
    selectFile,
    result,
    isDownloadingTemplate,
    isImporting,
    submitImport,
    handleDownloadTemplate,
    resetImport,
  } = useEmployeesImport();

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    if (isImporting) return;
    setManagerNickname("");
    setManagerPassword("");
    setShowPassword(false);
    setLocalError(null);
    resetImport();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    selectFile(e.target.files?.[0] ?? null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!file) {
      setLocalError("Выберите Excel-файл перед отправкой");
      return;
    }
    if (!managerNickname.trim() || !managerPassword) {
      setLocalError("Укажите логин и пароль менеджера");
      return;
    }

    submitImport(
      { managerNickname, managerPassword },
      {
        onSuccess: () => {
          onSuccess?.();
        },
      }
    );
  };

  const formatSize = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <h2 className={styles.title}>Импорт сотрудников из Excel</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleResetAndClose}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {/* <div className={styles.templateBar}>
            <span className={styles.hint}>
              Нужен файл строго по колонкам шаблона
            </span>
          </div> */}
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={handleDownloadTemplate}
              disabled={isDownloadingTemplate || isImporting}
            >
              {isDownloadingTemplate ? "Скачивание..." : "Скачать шаблон"}
            </button>

          <div
            className={styles.dropZone}
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            {file ? (
              <div className={styles.fileMeta}>
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>{formatSize(file.size)}</span>
              </div>
            ) : (
              <span className={styles.dropText}>
                Нажмите, чтобы отправить таблицу
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className={styles.fileInputHidden}
            onChange={handleFileChange}
            disabled={isImporting}
          />

          <div className={styles.sectionLabel}>Подтверждение менеджера</div>

          <div className={styles.fieldsRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="imp-nickname">
                Никнейм
              </label>
              <input
                id="imp-nickname"
                type="text"
                className={styles.input}
                placeholder="manager_login"
                value={managerNickname}
                onChange={(e) => setManagerNickname(e.target.value)}
                disabled={isImporting}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="imp-password">
                Пароль
              </label>
              <div className={styles.passwordWrap}>
                <input
                  id="imp-password"
                  type={showPassword ? "text" : "password"}
                  className={`${styles.input} ${styles.passwordInput}`}
                  placeholder="••••••••"
                  value={managerPassword}
                  onChange={(e) => setManagerPassword(e.target.value)}
                  disabled={isImporting}
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isImporting}
                  aria-label="Показать пароль"
                >
                    {showPassword ? (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-7.94" />
                        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.62" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                </button>
              </div>
            </div>
          </div>

          {localError && <div className={styles.errorBox}>{localError}</div>}

          {result && (
            <div className={styles.resultBox}>
              <div className={styles.resultTitle}>
                Импортировано: <strong>{result.imported}</strong> из{" "}
                <strong>{result.total}</strong>
              </div>
              {result.errors && result.errors.length > 0 && (
                <ul className={styles.errorList}>
                  {result.errors.map((err) => (
                    <li key={`${err.row}-${err.message}`}>
                      Строка {err.row}: {err.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={handleResetAndClose}
              disabled={isImporting}
            >
              Закрыть
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isImporting || !file}
            >
              {isImporting ? "Загрузка..." : "Импортировать"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}