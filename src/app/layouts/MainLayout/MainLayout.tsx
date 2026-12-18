import styles from "./MainLayout.module.css"
import { Header } from "../../../widgets/Header/Header";
import { EmployersTable } from "../../../widgets/EmployersTable/ui/EmployersTable";

export function MainLayout() {
  return(
    <div className={styles.layout}>
      <header className={styles.header}>
        <Header/>
      </header>
      <main className={styles.content}>
        <EmployersTable/>
      </main>
    </div>
  )
}