import styles from "./EmptyPage.module.css";

export default function EmptyPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className={styles.main}>
      <p className={styles.eyebrow}>PRÓXIMAMENTE</p>
      <h1>{title}</h1>
      <p className={styles.description}>{description}</p>
      <section aria-label="Estado de la sección" className={styles.empty}>
        <span aria-hidden="true" className={styles.icon}>
          <svg viewBox="0 0 48 48">
            <path d="M8 14.5 24 6l16 8.5v19L24 42 8 33.5v-19Z" />
            <path d="m8.5 15 15.5 8 15.5-8M24 23v18M16 10.5l16 9" />
          </svg>
        </span>
        <h2>Esta sección está lista para su siguiente fase</h2>
        <p>Por ahora no hay información que mostrar aquí.</p>
      </section>
    </main>
  );
}
