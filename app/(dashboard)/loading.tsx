import styles from "./loading.module.css";

export default function LoadingDashboard() {
  return (
    <main
      aria-busy="true"
      aria-label="Cargando inventario"
      className={styles.main}
      role="status"
    >
      <div className={styles.heading}>
        <span className={styles.line} />
        <span className={styles.title} />
        <span className={styles.lineShort} />
      </div>
      <div className={styles.grid}>
        {Array.from({ length: 6 }, (_, index) => (
          <article className={styles.card} key={index}>
            <span className={styles.image} />
            <span className={styles.line} />
            <span className={styles.title} />
            <span className={styles.lineShort} />
          </article>
        ))}
      </div>
    </main>
  );
}
