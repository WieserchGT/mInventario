import type { Metadata } from "next";
import Image from "next/image";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <div aria-hidden="true" className={styles.preview}>
        <span className={styles.previewTitle} />
        <div className={styles.previewMetrics}>
          <span /><span /><span />
        </div>
        <div className={styles.previewCards}>
          <span /><span /><span /><span />
        </div>
      </div>
      <section aria-labelledby="login-title" className={styles.card}>
        <Image
          alt=""
          className={styles.brandMark}
          height={112}
          priority
          src="/logoweb.png"
          width={112}
        />
        <h1 className={styles.title} id="login-title">Iniciar sesión</h1>
        <LoginForm />
      </section>
    </main>
  );
}
