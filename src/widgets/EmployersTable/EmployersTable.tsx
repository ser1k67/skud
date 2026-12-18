import styles from "./EmployersTable.module.css";

export interface ShiftEmployee {
  id: string;
  firstName: string;
  lastName: string;
  staffRole: string;
  isShiftOpen: boolean;
  shiftStartedAt?: string;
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
                    <span className={styles.name}>
                      {emp.firstName} {emp.lastName}
                    </span>
                  </div>
                </td>

                <td className={styles.roleCell}>{emp.staffRole}</td>

                <td>
                  {emp.isShiftOpen ? (
                    <span className={styles.statusOpen}>Открыта</span>
                  ) : (
                    <span className={styles.statusClosed}>Не начата</span>
                  )}
                </td>

                <td className={styles.timeCell}>
                  {emp.isShiftOpen && emp.shiftStartedAt
                    ? `с ${emp.shiftStartedAt}`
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