import ProductImageField from "@/components/ProductImageField";
import styles from "./page.module.css";

export default function ProductosPage() {
  return (
    <main className={styles.main}>
      <p className={styles.eyebrow}>INVENTARIO</p>
      <h1>Productos</h1>
      <p className={styles.description}>
        Prepara la imagen del producto para el formulario de inventario.
      </p>
      <section aria-labelledby="imagen-heading" className={styles.imageSection}>
        <div>
          <h2 id="imagen-heading">Imagen del producto</h2>
          <p>
            La vista previa se procesa en este dispositivo. El guardado del producto y
            la carga a Supabase se habilitarán con el CRUD.
          </p>
        </div>
        <ProductImageField />
      </section>
    </main>
  );
}
