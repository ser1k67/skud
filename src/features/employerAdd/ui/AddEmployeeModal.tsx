import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./AddEmployeeModal.module.css";
import { EmployerAddDto } from "../model/typing";
import { useEmployerAdd } from "../api/employerAdd";
import { employerAddSchema } from "../model/schema";

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const DEFAULT_VALUES: EmployerAddDto = {
  FirstName: "",
  LastName: "",
  StaffRole: "",
  ManagerNickname: "",
  ManagerPassword: "",
  PhotoBytes: null as unknown as File,
};

export function AddEmployeeModal({ isOpen, onClose, onSuccess }: AddEmployeeModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const addMutation = useEmployerAdd();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EmployerAddDto>({
    resolver: zodResolver(employerAddSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const photoFile = watch("PhotoBytes");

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

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const isSubmitting = addMutation.isPending;

  const resetForm = () => {
    reset(DEFAULT_VALUES);
    setShowPassword(false);
    setPreviewUrl(null);
    addMutation.reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    resetForm();
    onClose();
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setValue("PhotoBytes", file as File, { shouldValidate: true });
  };

  const onSubmit = (values: EmployerAddDto) => {
    addMutation.mutate(values, {
      onSuccess: () => {
        onSuccess?.();
        closeTimerRef.current = window.setTimeout(() => {
          resetForm();
          onClose();
        }, 650);
      },
    });
  };

  const firstError =
    errors.FirstName?.message ||
    errors.LastName?.message ||
    errors.StaffRole?.message ||
    errors.ManagerNickname?.message ||
    errors.ManagerPassword?.message ||
    errors.PhotoBytes?.message;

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

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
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
                  placeholder="Иван"
                  disabled={isSubmitting}
                  {...register("FirstName")}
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
                  placeholder="Иванов"
                  disabled={isSubmitting}
                  {...register("LastName")}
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
                  placeholder="Оператор"
                  disabled={isSubmitting}
                  {...register("StaffRole")}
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
                  placeholder="manager_login"
                  autoComplete="username"
                  disabled={isSubmitting}
                  {...register("ManagerNickname")}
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
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    {...register("ManagerPassword")}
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

          {firstError && <div className={styles.errorBox}>{firstError}</div>}
          {addMutation.isSuccess && (
            <div className={styles.successBox}>Сотрудник успешно добавлен</div>
          )}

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