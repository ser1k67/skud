import { Link } from "react-router-dom";
import styles from "./EmployersTable.module.css";

export interface ShiftEmployee {
  id: string;
  firstName: string;
  lastName: string;
  staffRole: string;
  isShiftOpen: boolean;
  shiftStartedAt?: string; // например, "08:30", если смена открыта
  photoUrl?: string;
}


interface EmployersTableProps {
  employees?: ShiftEmployee[];
}

const MOCK_EMPLOYEES: ShiftEmployee[] = [
  {
    id: "1",
    firstName: "Алексей",
    lastName: "Смирнов",
    staffRole: "Оператор",
    isShiftOpen: true,
    shiftStartedAt: "08:30",
  },
  {
    id: "2",
    firstName: "Мария",
    lastName: "Ким",
    staffRole: "Старший смены",
    isShiftOpen: false,
  },
  {
    id: "3",
    firstName: "Даниил",
    lastName: "Волков",
    staffRole: "Оператор",
    isShiftOpen: true,
    shiftStartedAt: "09:00",
  },
];



export function EmployersTable({ employees = MOCK_EMPLOYEES }: EmployersTableProps) {
  const activeCount = employees.filter((e) => e.isShiftOpen).length;

  const sortedEmployees = [...employees].sort(
    (a, b) => Number(b.isShiftOpen) - Number(a.isShiftOpen)
  );

  return (
    <section className={styles.board}>
      <div className={styles.topBar}>
        <p className={styles.title}>
          На смене: {activeCount} из {employees.length}
        </p>
      </div>

      <div className={styles.list}>
        {sortedEmployees.map((emp) => (
          <div
            key={emp.id}
            className={`${styles.card} ${emp.isShiftOpen ? styles.cardActive : ""}`}
          >
            <div className={styles.person}>
              {emp.photoUrl ? (
                <img
                  src={emp.photoUrl}
                  alt={`${emp.firstName} ${emp.lastName}`}
                  className={styles.avatar}
                />
              ) : (
                <span className={styles.avatarFallback}>
                  {emp.firstName[0]}
                  {emp.lastName[0]}
                </span>
              )}

              <div>
                <div className={styles.name}>
                  {emp.firstName} {emp.lastName}
                </div>
                <div className={styles.role}>{emp.staffRole}</div>
              </div>
            </div>

            <div className={styles.statusBox}>
              {emp.isShiftOpen ? (
                <>
                  <span className={`${styles.status} ${styles.statusOpen}`}>
                    <span className={styles.dot} />
                    Смена открыта
                  </span>
                  {emp.shiftStartedAt && (
                    <span className={styles.time}>с {emp.shiftStartedAt}</span>
                  )}
                </>
              ) : (
                <span className={`${styles.status} ${styles.statusClosed}`}>
                  Смена не начата
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}