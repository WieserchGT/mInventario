import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Iniciar sesión | Arciniega",
  description: "Accede a tu inventario personal de medicamentos.",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <div aria-hidden="true" className={styles.ambient} />
      <ThemeToggle className={styles.themeToggle} />
      <section aria-labelledby="login-title" className={styles.card}>
        <Link aria-label="Arciniega, ir al inicio" className={styles.brand} href="/login">
          <Image
            alt=""
            className={styles.brandMark}
            height={48}
            priority
            src="/logoweb.png"
            width={48}
          />
          <span>Arciniega</span>
        </Link>

        <div className={styles.intro}>
          <p className={styles.eyebrow}>ESPACIO PERSONAL</p>
          <h1 id="login-title">Qué bueno verte</h1>
          <p>Inicia sesión para consultar tu inventario privado.</p>
        </div>

        <LoginForm />

        <p className={styles.privacy}>
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <rect x="4" y="9" width="12" height="9" rx="2" />
            <path d="M7 9V6a3 3 0 0 1 6 0v3m-3 4v2" />
          </svg>
          Tu inventario es privado y solo tú puedes acceder.
        </p>
      </section>
      <p className={styles.footer}>Arciniega <span>·</span> Tu espacio, bajo control.</p>
    </main>
  );
}
