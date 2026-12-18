import { useEffect, useRef } from "react";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { useEmployersGet } from "../api/Employers";
import styles from "./EmployersTable.module.css";

export function EmployersTable() {
  const toast = useToast();
  const { data, isLoading, isError, errorUpdatedAt } = useEmployersGet();
  const lastErrorAtRef = useRef<number>(0);

  useEffect(() => {
    if (!isError || !errorUpdatedAt) return;
    if (lastErrorAtRef.current === errorUpdatedAt) return;
    lastErrorAtRef.current = errorUpdatedAt;
    toast.error("Не удалось загрузить сотрудников");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError, errorUpdatedAt]);

  const employees = data?.employers ?? [];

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
                  {emp.is_active ? (
                    <span className={styles.statusOpen}>Открыта</span>
                  ) : (
                    <span className={styles.statusClosed}>Не начата</span>
                  )}
                </td>

                <td className={styles.timeCell}>
                  {emp.is_active && emp.created_at
                    ? `с ${emp.created_at}`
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