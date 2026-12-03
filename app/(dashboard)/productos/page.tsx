import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import ProductToast from "@/components/ProductToast";
import { createClient } from "@/lib/supabase/server";
import { firmarImagenes, obtenerProductos } from "@/lib/productos/data";
import { CATEGORIAS_PRODUCTO } from "@/lib/productos/types";
import styles from "./page.module.css";

type ParametrosProductos = {
  q?: string;
  categoria?: string;
  aviso?: string;
  fallo?: string;
};

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<ParametrosProductos>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const categoria = CATEGORIAS_PRODUCTO.includes(
    params.categoria as (typeof CATEGORIAS_PRODUCTO)[number],
  )
    ? params.categoria
    : undefined;
  const filas = await obtenerProductos(supabase, {
    consulta: params.q,
    categoria,
  });
  const productos = await firmarImagenes(supabase, filas);

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>INVENTARIO</p>
          <h1>Productos</h1>
          <p className={styles.description}>
            Administra tus medicamentos, imágenes y existencias.
          </p>
        </div>
        <Link className={styles.addButton} href="/productos/nuevo">
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="M10 4v12M4 10h12" />
          </svg>
          Añadir producto
        </Link>
      </div>

      <form action="/productos" className={styles.filters} method="get">
        {params.q && <input name="q" type="hidden" value={params.q} />}
        <label htmlFor="filtro-categoria">Categoría</label>
        <select defaultValue={categoria ?? ""} id="filtro-categoria" name="categoria">
          <option value="">Todas las categorías</option>
          {CATEGORIAS_PRODUCTO.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button type="submit">Filtrar</button>
      </form>

      <section aria-label="Productos">
        <p className={styles.count}>
          {productos.length} {productos.length === 1 ? "producto" : "productos"}
          {params.q ? ` · búsqueda: “${params.q}”` : ""}
        </p>
        <ProductGrid productos={productos} filtroActivo={Boolean(params.q || categoria)} />
      </section>
    </main>
  );
}
