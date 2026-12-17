import { Outlet } from "react-router-dom";
import styles from "./MainLayout.module.css"
import { AsideMenu } from "../../../widgets/AsideMenu/AsideMenu";

export function MainLayout() {
  return(
    <div className={styles.layout}>
      <AsideMenu/>
      <main className={styles.content}>
        <Outlet/>
      </main>
    </div>
  )
}