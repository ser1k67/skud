import { useState } from "react"
import styles from "./Header.module.css"

export function Header() {
  const [openShiftModal, setOpenShiftModal] = useState(false)
  const [closeShiftModal, setCloseShiftModal] = useState(false)
  const [employersListModal, setEmployersListModal] = useState(false)

  return(
    <div className={styles.layout}>
      <div className={styles.btnlayout}>
        <div className={styles.openshift}>Начать смену</div>
        <div className={styles.closeshift}>Закончить смену</div>
      </div>
      <div className={styles.btnlayout}>
        <div className={styles.employersListBtn}>История смен</div>
        <div className={styles.employersListBtn}>Сотрудники</div>
      </div>
    </div>
  )
}