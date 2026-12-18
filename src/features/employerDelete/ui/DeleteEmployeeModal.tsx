import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./DeleteEmployeeModal.module.css";
import { EmployerDeleteDto } from "../model/typing";
import { employerDeleteSchema } from "../model/schemes";
import { useEmployerDelete } from "../api/employerDelete";
import { useEmployersGet } from "../../../widgets/EmployersTable/api/Employers";
import { EmployerItem } from "../../employerRedact/model/typing";
import { SearchableOption, SearchableSelect } from "../../../shared/SearchableSelect/SearchableSelect";

interface DeleteEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const DEFAULT_VALUES: EmployerDeleteDto = {
  id: "",
  ManagerNickname: "",
  ManagerPassword: "",
};

export function DeleteEmployeeModal({
  isOpen,
  onClose,
  onSuccess,
}: DeleteEmployeeModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const employersQuery = useEmployersGet({ enabled: isOpen });
  const deleteMutation = useEmployerDelete();

  const employers: EmployerItem[] = useMemo(() => {
    const list = Array.isArray(employersQuery.data?.employees)
      ? employersQuery.data.employees
      : [];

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
    employerDeleteSchema
  ) as unknown as Resolver<EmployerDeleteDto>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EmployerDeleteDto>({
    resolver,
    defaultValues: DEFAULT_VALUES,
  });

  const selectedId = watch("id");

  const selectedEmployee = useMemo(
    () =>
      employers.find((emp) => String(emp.id) === String(selectedId)) ?? null,
    [employers, selectedId]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (employers.length > 0 && !selectedId) {
      setValue("id", employers[0].id);
    }
  }, [isOpen, employers, selectedId, setValue]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const isSubmitting = deleteMutation.isPending;

  const resetForm = () => {
    reset(DEFAULT_VALUES);
    setShowPassword(false);
    deleteMutation.reset();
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

  const onSubmit = (values: EmployerDeleteDto) => {
    deleteMutation.mutate(values, {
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
    errors.ManagerNickname?.message ||
    errors.ManagerPassword?.message;

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <h2 className={styles.title}>Удалить сотрудника</h2>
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
          <div className={styles.field}>
            <label className={styles.label} htmlFor="del-emp-select">
              Сотрудник
            </label>
            <SearchableSelect
              id="del-emp-select"
              options={employerOptions}
              value={selectedId}
              onChange={(val) => setValue("id", val, { shouldValidate: true })}
              placeholder="Поиск по ФИО или должности..."
              emptyText="Сотрудники не найдены"
              disabled={isSubmitting || employersQuery.isLoading}
            />
          </div>

          {selectedEmployee && (
            <div className={styles.summaryBox}>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>ФИО</span>
                <span>
                  {selectedEmployee.LastName} {selectedEmployee.FirstName}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Должность</span>
                <span>{selectedEmployee.StaffRole}</span>
              </div>
            </div>
          )}

          <div className={styles.sectionLabel}>Подтверждение менеджера</div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="del-mng-nickname">
              Никнейм
            </label>
            <input
              id="del-mng-nickname"
              type="text"
              className={styles.input}
              placeholder="manager_login"
              autoComplete="username"
              disabled={isSubmitting}
              {...register("ManagerNickname")}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="del-mng-password">
              Пароль
            </label>
            <div className={styles.passwordWrap}>
              <input
                id="del-mng-password"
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

          {firstError && <div className={styles.errorBox}>{firstError}</div>}
          {deleteMutation.isSuccess && (
            <div className={styles.successBox}>Сотрудник удалён</div>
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
              className={styles.dangerBtn}
              disabled={isSubmitting || employers.length === 0}
            >
              {isSubmitting ? "Удаление..." : "Удалить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}