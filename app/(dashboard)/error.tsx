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
        <h1>No se pudo cargar esta página</h1>
        <p>Ocurrió un problema al consultar tu inventario. Inténtalo de nuevo.</p>
        <button onClick={reset} type="button">Volver a intentar</button>
      </section>
    </main>
  );
}
