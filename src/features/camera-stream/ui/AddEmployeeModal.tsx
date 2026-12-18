import { useEffect, useRef, useState } from "react";
import styles from "./AddEmployeeModal.module.css";

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8080";

export function AddEmployeeModal({
  isOpen,
  onClose,
  onSuccess,
}: AddEmployeeModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [staffRole, setStaffRole] = useState("");
  const [managerNickname, setManagerNickname] = useState("");
  const [managerPassword, setManagerPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(photoFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [photoFile]);

  if (!isOpen) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Выберите файл изображения");
      return;
    }
    setPhotoFile(file);
  };

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setStaffRole("");
    setManagerNickname("");
    setManagerPassword("");
    setShowPassword(false);
    setPhotoFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !staffRole.trim() ||
      !managerNickname.trim() ||
      !managerPassword.trim()
    ) {
      setErrorMsg("Заполните все поля сотрудника и данные менеджера");
      return;
    }

    if (!photoFile) {
      setErrorMsg("Загрузите фотографию сотрудника");
      return;
    }

    const formData = new FormData();
    formData.append("first_name", firstName.trim());
    formData.append("last_name", lastName.trim());
    formData.append("staff_role", staffRole.trim());
    formData.append("manager_nickname", managerNickname.trim());
    formData.append("manager_password", managerPassword);
    formData.append("photo", photoFile, photoFile.name);

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/employee/add`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setErrorMsg(
          data?.error || `Ошибка добавления сотрудника (${response.status})`
        );
        return;
      }

      setSuccessMsg(data?.status || "Сотрудник успешно добавлен");
      onSuccess?.();

      window.setTimeout(() => {
        resetForm();
        onClose();
      }, 650);
    } catch {
      setErrorMsg("Не удалось связаться с сервером");
    } finally {
      setIsSubmitting(false);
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
          <h2 className={styles.title}>Добавить сотрудника</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleClose}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.bodyGrid}>
            <div className={styles.fieldsCol}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="emp-first-name">
                  Имя
                </label>
                <input
                  id="emp-first-name"
                  type="text"
                  className={styles.input}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Иван"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="emp-last-name">
                  Фамилия
                </label>
                <input
                  id="emp-last-name"
                  type="text"
                  className={styles.input}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Иванов"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="emp-role">
                  Должность
                </label>
                <input
                  id="emp-role"
                  type="text"
                  className={styles.input}
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value)}
                  placeholder="Оператор"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.sectionLabel}>Подтверждение менеджера</div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="mng-nickname">
                  Никнейм
                </label>
                <input
                  id="mng-nickname"
                  type="text"
                  className={styles.input}
                  value={managerNickname}
                  onChange={(e) => setManagerNickname(e.target.value)}
                  placeholder="manager_login"
                  autoComplete="username"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="mng-password">
                  Пароль
                </label>
                <div className={styles.passwordWrap}>
                  <input
                    id="mng-password"
                    type={showPassword ? "text" : "password"}
                    className={`${styles.input} ${styles.passwordInput}`}
                    value={managerPassword}
                    onChange={(e) => setManagerPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                    disabled={isSubmitting}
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

            <div className={styles.photoCol}>
              <span className={styles.label}>Фото</span>
              <div
                className={styles.photoBox}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Предпросмотр фото сотрудника"
                    className={styles.photoPreview}
                  />
                ) : (
                  <div className={styles.photoPlaceholder}>
                    Нажмите, чтобы выбрать фото
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className={styles.fileInputHidden}
                onChange={handlePhotoChange}
                disabled={isSubmitting}
              />

              <button
                type="button"
                className={styles.photoBtn}
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
              >
                {photoFile ? "Заменить фото" : "Выбрать файл"}
              </button>
            </div>
          </div>

          {errorMsg && <div className={styles.errorBox}>{errorMsg}</div>}
          {successMsg && <div className={styles.successBox}>{successMsg}</div>}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Отмена
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Отправка..." : "Подтвердить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}