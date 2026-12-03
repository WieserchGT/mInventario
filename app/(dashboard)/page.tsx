import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { firmarImagenes, obtenerEstadisticas, obtenerProductos } from "@/lib/productos/data";
import ProductGrid from "@/components/ProductGrid";
import ProductToast from "@/components/ProductToast";
import styles from "./page.module.css";
import { formatearMoneda } from "@/lib/utils/moneda";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; fallo?: string; q?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const [rows, resumen] = await Promise.all([
    obtenerProductos(supabase, { consulta: params.q }),
    obtenerEstadisticas(supabase),
  ]);
  const productos = await firmarImagenes(supabase, rows);

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>Dashboard</h1>
        </div>
        <div className={styles.actions}>
          <Link className={styles.secondaryButton} href="/api/exportar">
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 3v9m0 0 3-3m-3 3L7 9M4 13v3h12v-3" />
            </svg>
            Exportar
          </Link>
          <Link className={styles.primaryButton} href="/productos/nuevo">
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Añadir producto
          </Link>
        </div>
      </div>

      <section className={styles.metrics} aria-label="Resumen">
        <article className={styles.metric}><h2>Productos</h2><strong>{resumen.productos}</strong></article>
        <article className={styles.metric}><h2>Cajas</h2><strong>{resumen.cajas}</strong></article>
        <article className={styles.metric}><h2>Caducan en 30 días</h2><strong>{resumen.caducan30}</strong></article>
        <article className={styles.metric}><h2>Caducan en 90 días</h2><strong>{resumen.caducan90}</strong></article>
        <article className={styles.metric}><h2>Stock bajo</h2><strong>{resumen.stockBajo}</strong></article>
        <article className={styles.metric}><h2>Valor estimado</h2>        <strong>{formatearMoneda(resumen.valor)}</strong></article>
      </section>

      <section className={styles.section} aria-labelledby="recientes">
        <div className={styles.sectionHeading}>
          <h2 id="recientes">Productos</h2>
          <span>
            {productos.length} {productos.length === 1 ? "producto" : "productos"}
          </span>
        </div>
        <ProductGrid filtroActivo={Boolean(params.q)} productos={productos} />
      </section>
    </main>
  );
}
