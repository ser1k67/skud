import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./EditEmployeeModal.module.css";
import { EmployerEditDto, EmployerItem } from "../model/typing";
import { employerEditSchema } from "../model/schemes";
import { useEmployerEdit } from "../api/employerEdit";
import { useEmployersGet } from "../../../widgets/EmployersTable/api/Employers";
import { SearchableOption, SearchableSelect } from "../../../shared/SearchableSelect/SearchableSelect";

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const DEFAULT_VALUES: EmployerEditDto = {
  id: "",
  FirstName: "",
  LastName: "",
  StaffRole: "",
  ManagerNickname: "",
  ManagerPassword: "",
  PhotoBytes: null,
};

export function EditEmployeeModal({
  isOpen,
  onClose,
  onSuccess,
}: EditEmployeeModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const employersQuery = useEmployersGet({ enabled: isOpen });
  const editMutation = useEmployerEdit();

  const employers: EmployerItem[] = useMemo(() => {
    const raw = employersQuery.data;
    const list = Array.isArray(raw?.employees) ? raw.employees : [];

    return list.map((emp) => ({
      id: emp.id,
      FirstName: emp.first_name,
      LastName: emp.last_name,
      StaffRole: emp.staff_role,
    }));
  }, [employersQuery.data]);

  const employerOptions: SearchableOption[] = useMemo(
    () =>
      employers.map((emp) => ({
        value: emp.id,
        label: `${emp.LastName} ${emp.FirstName}`,
        meta: emp.StaffRole,
      })),
    [employers]
  );

  const resolver = zodResolver(
    employerEditSchema
  ) as unknown as Resolver<EmployerEditDto>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EmployerEditDto>({
    resolver,
    defaultValues: DEFAULT_VALUES,
  });

  const selectedId = watch("id");
  const photoFile = watch("PhotoBytes");

  const selectedEmployee = useMemo(
    () =>
      employers.find((emp) => String(emp.id) === String(selectedId)) ?? null,
    [employers, selectedId]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (employers.length > 0 && !selectedId) {
      const first = employers[0];
      reset({
        id: first.id,
        FirstName: first.FirstName,
        LastName: first.LastName,
        StaffRole: first.StaffRole,
        ManagerNickname: "",
        ManagerPassword: "",
        PhotoBytes: null,
      });
    }
  }, [isOpen, employers, selectedId, reset]);

  useEffect(() => {
    if (photoFile instanceof File) {
      const objectUrl = URL.createObjectURL(photoFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(selectedEmployee?.photoUrl ?? null);
  }, [photoFile, selectedEmployee?.photoUrl]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const isSubmitting = editMutation.isPending;

  const resetForm = () => {
    reset(DEFAULT_VALUES);
    setShowPassword(false);
    setPreviewUrl(null);
    editMutation.reset();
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

  const handleSelectEmployeeById = (val: string | number) => {
    const emp = employers.find((item) => String(item.id) === String(val));
    if (!emp) return;
    if (fileInputRef.current) fileInputRef.current.value = "";
    reset({
      id: emp.id,
      FirstName: emp.FirstName,
      LastName: emp.LastName,
      StaffRole: emp.StaffRole,
      ManagerNickname: "",
      ManagerPassword: "",
      PhotoBytes: null,
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setValue("PhotoBytes", file, { shouldValidate: true });
  };

  const onSubmit = (values: EmployerEditDto) => {
    editMutation.mutate(values, {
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
    errors.id?.message ||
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
          <h2 className={styles.title}>Редактировать сотрудника</h2>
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
                <label className={styles.label} htmlFor="edit-emp-select">
                  Сотрудник
                </label>
                <SearchableSelect
                  id="edit-emp-select"
                  options={employerOptions}
                  value={selectedId}
                  onChange={handleSelectEmployeeById}
                  placeholder="Поиск по ФИО или должности..."
                  emptyText="Сотрудники не найдены"
                  disabled={isSubmitting || employersQuery.isLoading}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="edit-emp-first-name">
                  Имя
                </label>
                <input
                  id="edit-emp-first-name"
                  type="text"
                  className={styles.input}
                  placeholder="Иван"
                  disabled={isSubmitting}
                  {...register("FirstName")}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="edit-emp-last-name">
                  Фамилия
                </label>
                <input
                  id="edit-emp-last-name"
                  type="text"
                  className={styles.input}
                  placeholder="Иванов"
                  disabled={isSubmitting}
                  {...register("LastName")}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="edit-emp-role">
                  Должность
                </label>
                <input
                  id="edit-emp-role"
                  type="text"
                  className={styles.input}
                  placeholder="Оператор"
                  disabled={isSubmitting}
                  {...register("StaffRole")}
                />
              </div>

              <div className={styles.sectionLabel}>Подтверждение менеджера</div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="edit-mng-nickname">
                  Никнейм
                </label>
                <input
                  id="edit-mng-nickname"
                  type="text"
                  className={styles.input}
                  placeholder="manager_login"
                  autoComplete="username"
                  disabled={isSubmitting}
                  {...register("ManagerNickname")}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="edit-mng-password">
                  Пароль
                </label>
                <div className={styles.passwordWrap}>
                  <input
                    id="edit-mng-password"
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
          {editMutation.isSuccess && (
            <div className={styles.successBox}>Сотрудник успешно обновлён</div>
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
              {isSubmitting ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}