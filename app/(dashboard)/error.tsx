"use client";

import { useEffect } from "react";
import styles from "./error.module.css";

export default function ErrorDashboard({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error al mostrar una página del inventario.", error);
  }, [error]);

  return (
    <main className={styles.main}>
      <section className={styles.panel} role="alert">
        <h1>No se pudo cargar la información</h1>
        <button onClick={reset} type="button">Reintentar</button>
      </section>
    </main>
  );
}
