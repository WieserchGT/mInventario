import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { firmarImagenes, obtenerProductos } from "@/lib/productos/data";
import ProductGrid from "@/components/ProductGrid";
import ProductToast from "@/components/ProductToast";
import styles from "./page.module.css";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; fallo?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const rows = await obtenerProductos(supabase);
  const productos = await firmarImagenes(supabase, rows);

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>VISTA DE INVENTARIO</p>
          <h1>Productos</h1>
          <p className={styles.description}>
            Consulta tus medicamentos y las fechas de caducidad de sus lotes.
          </p>
        </div>
        <div className={styles.actions}>
          <button className={styles.secondaryButton} type="button" disabled>
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 3v9m0 0 3-3m-3 3L7 9M4 13v3h12v-3" />
            </svg>
            Exportar
          </button>
          <Link className={styles.primaryButton} href="/productos/nuevo">
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Añadir producto
          </Link>
        </div>
      </div>

      <section className={styles.section} aria-labelledby="recientes">
        <div className={styles.sectionHeading}>
          <h2 id="recientes">Tu inventario</h2>
          <span>
            {productos.length} {productos.length === 1 ? "producto" : "productos"}
          </span>
        </div>
        <ProductGrid productos={productos} />
      </section>
    </main>
  );
}
