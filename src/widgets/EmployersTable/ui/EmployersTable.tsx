import { useEffect, useRef } from "react";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { useEmployersGet } from "../api/Employers";
import styles from "./EmployersTable.module.css";
import { formatShiftTime } from "../../../shared/utils/timeToTime";

export function EmployersTable() {
  const toast = useToast();
  const {
    data,
    isLoading,
    isFetching,
    isError,
    errorUpdatedAt,
    refetch,
  } = useEmployersGet();
  const lastErrorAtRef = useRef<number>(0);

  useEffect(() => {
    if (!isError || !errorUpdatedAt) return;
    if (lastErrorAtRef.current === errorUpdatedAt) return;
    lastErrorAtRef.current = errorUpdatedAt;
    toast.error("Не удалось загрузить сотрудников");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError, errorUpdatedAt]);

  const employees = data?.employees ?? [];

  if (isLoading) {
    return <div>Загрузка сотрудников...</div>;
  }

  const activeCount = employees.filter((e) => e.is_active).length;

  const sortedEmployees = [...employees].sort(
    (a, b) => Number(b.is_active) - Number(a.is_active)
  );

  return (
    <section className={styles.board}>
      <div className={styles.topBar}>
        <h2 className={styles.title}>
          На смене: {activeCount} из {employees.length}
        </h2>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={() => refetch()}
          disabled={isFetching}
          aria-label="Обновить список сотрудников"
          title="Обновить"
        >
          <svg
            className={`${styles.refreshIcon} ${isFetching ? styles.spinning : ""}`}
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </button>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Сотрудник</th>
              <th>Должность</th>
              <th>Статус</th>
              <th className={styles.timeHeader}>Время</th>
            </tr>
          </thead>
          <tbody>
            {sortedEmployees.map((emp) => (
              <tr key={emp.id} className={styles.row}>
                <td>
                  <div className={styles.personCell}>
                    <span className={styles.avatarFallback}>
                      {emp.first_name?.[0] ?? ""}
                      {emp.last_name?.[0] ?? ""}
                    </span>
                    <span className={styles.name}>
                      {emp.first_name} {emp.last_name}
                    </span>
                  </div>
                </td>

                <td className={styles.roleCell}>{emp.staff_role}</td>

                <td>
                  {emp.on_shift ? (
                    <span className={styles.statusOpen}>Открыта</span>
                  ) : (
                    <span className={styles.statusClosed}>Не начата</span>
                  )}
                </td>

                <td className={styles.timeCell}>
                  {emp.on_shift && emp.shift_started_at
                    ? `с ${formatShiftTime(emp.shift_started_at)}`
                    : "---"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}