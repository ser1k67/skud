import { NavLink } from "react-router-dom"
import styles from "./AsideMenu.module.css"

export function AsideMenu() {
  return(
    <div className={styles.layout}>
      <nav className={styles.content}>
        <NavLink 
          to="/openshift"
          className={({ isActive }) => isActive ? `${styles.button} ${styles.active}` : styles.button}
        >
          Открыть смену
        </NavLink>
        <NavLink 
          to="/closeshift"
          className={({ isActive }) => isActive ? `${styles.button} ${styles.active}` : styles.button}
        >
          Закрыть смену
        </NavLink>
        <NavLink 
          to="/shifthistory"
          className={({ isActive }) => isActive ? `${styles.button} ${styles.active}` : styles.button}
        >
          История смен
        </NavLink>
      </nav>
    </div>
  )
} 