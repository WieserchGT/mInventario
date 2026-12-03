import { cerrarSesion } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserOrNull } from "@/lib/supabase/session";
import styles from "../inventory.module.css";

export const metadata = { title: "Ajustes" };

export default async function AjustesPage() {
  const supabase = await createClient();
  const user = await getUserOrNull(supabase);

  return (
    <main className={styles.main}>
      <div className={styles.heading}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>Ajustes</h1>
        </div>
      </div>
      <div className={styles.settings}>
        <div className={styles.setting}>
          <span className={styles.settingValue}>{user?.email}</span>
        </div>
        <div className={styles.setting}>
          <span>Tema</span>
          <ThemeToggle />
        </div>
        <div className={styles.setting}>
          <span className="inventory-word">Inventario</span>
          <Link href="/api/exportar">Exportar CSV</Link>
        </div>
        <div className={styles.setting}>
          <span>Cuenta</span>
          <form action={cerrarSesion}>
            <button type="submit">Cerrar sesión</button>
          </form>
        </div>
      </div>
    </main>
  );
}
