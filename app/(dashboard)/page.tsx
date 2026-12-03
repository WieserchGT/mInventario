import styles from "./page.module.css";

const productos = [
  {
    nombre: "Lágrimas artificiales",
    marca: "Systane",
    categoria: "Gotas oftálmicas",
    presentacion: "Frasco · 10 ml",
    stock: "4 cajas",
    precio: "$248.00",
    caducidad: "Caduca en 8 meses",
    tono: "verde",
    ilustracion: "gotas",
  },
  {
    nombre: "Ketotifeno",
    marca: "Sophia",
    categoria: "Gotas oftálmicas",
    presentacion: "Frasco · 5 ml",
    stock: "2 cajas",
    precio: "$186.50",
    caducidad: "Caduca en 3 meses",
    tono: "amarillo",
    ilustracion: "frasco",
  },
  {
    nombre: "Paracetamol",
    marca: "Genérico",
    categoria: "Pastillas",
    presentacion: "Caja · 20 tabletas",
    stock: "1 caja",
    precio: null,
    caducidad: "Caduca en 12 meses",
    tono: "verde",
    ilustracion: "caja",
  },
  {
    nombre: "Gel oftálmico",
    marca: "Refresh",
    categoria: "Gotas oftálmicas",
    presentacion: "Tubo · 10 g",
    stock: "3 cajas",
    precio: "$312.00",
    caducidad: "Caduca en 20 días",
    tono: "naranja",
    ilustracion: "gel",
  },
];

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>VISTA DE INVENTARIO</p>
          <h1>Productos</h1>
          <p className={styles.description}>
            Un vistazo claro a lo que tienes y lo que está por caducar.
          </p>
        </div>
        <div className={styles.actions}>
          <button className={styles.secondaryButton} type="button" disabled>
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 3v9m0 0 3-3m-3 3L7 9M4 13v3h12v-3" />
            </svg>
            Exportar
          </button>
          <button className={styles.primaryButton} type="button" disabled>
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Añadir producto
          </button>
        </div>
      </div>

      <section className={styles.section} aria-labelledby="recientes">
        <div className={styles.sectionHeading}>
          <h2 id="recientes">Tu inventario</h2>
          <span>4 productos de muestra</span>
        </div>
        <div className={styles.productGrid}>
          {productos.map((producto) => (
            <article className={styles.productCard} key={producto.nombre}>
              <div
                className={`${styles.productImage} ${styles[producto.ilustracion]}`}
                aria-hidden="true"
              >
                <span className={styles.imageGlow} />
                <span className={styles.packageArt}>
                  {producto.ilustracion === "caja" ? (
                    <span className={styles.tabletArt} />
                  ) : (
                    <>
                      <span className={styles.capArt} />
                      <span className={styles.labelArt} />
                    </>
                  )}
                </span>
                <span className={styles.moreButton}>
                  <svg viewBox="0 0 20 20">
                    <circle cx="4" cy="10" r="1" />
                    <circle cx="10" cy="10" r="1" />
                    <circle cx="16" cy="10" r="1" />
                  </svg>
                </span>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.productMeta}>
                  <span>{producto.categoria}</span>
                  {producto.precio && (
                    <span className={styles.price}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <path d="M8 1.5v13M11.5 4H6.75a2 2 0 0 0 0 4h2.5a2 2 0 0 1 0 4H4.5" />
                      </svg>
                      {producto.precio}
                    </span>
                  )}
                </div>
                <h3>{producto.nombre}</h3>
                <p className={styles.brand}>{producto.marca} <span>·</span> {producto.presentacion}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.stock}>
                    <svg aria-hidden="true" viewBox="0 0 16 16">
                      <path d="m2 5 6-3 6 3v6l-6 3-6-3V5Z" />
                      <path d="m2.5 5.25 5.5 3 5.5-3M8 8.5V14" />
                    </svg>
                    {producto.stock}
                  </span>
                  <span className={styles.expiry}>
                    <span className={`${styles.dot} ${styles[producto.tono]}`} />
                    {producto.caducidad}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
