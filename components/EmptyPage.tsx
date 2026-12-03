import styles from "./EmptyPage.module.css";

export default function EmptyPage({
  title,
}: {
  title: string;
}) {
  return (
    <main className={styles.main}>
      <h1>{title}</h1>
      <section aria-label="Estado de la sección" className={styles.empty}>
        <h2>Aún no hay datos</h2>
      </section>
    </main>
  );
}
