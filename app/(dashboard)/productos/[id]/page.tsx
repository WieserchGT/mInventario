import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import ProductToast from "@/components/ProductToast";
import { obtenerProducto } from "@/lib/productos/data";
import { createClient } from "@/lib/supabase/server";
import styles from "./detail.module.css";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const fecha = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric" });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const [{ id }, supabase] = await Promise.all([params, createClient()]);
  const producto = await obtenerProducto(supabase, id);
  return { title: producto ? `${producto.nombre} | Arciniega` : "Producto | Arciniega" };
}

export default async function ProductoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string }>;
}) {
  const [{ id }, query, supabase] = await Promise.all([params, searchParams, createClient()]);
  const producto = await obtenerProducto(supabase, id);
  if (!producto) notFound();

  return (
    <main className={styles.main}>
      <ProductToast aviso={query.aviso} />
      <Link className={styles.back} href="/productos">← Volver a productos</Link>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>{producto.categoria}</p>
          <h1>{producto.nombre}</h1>
          <p className={styles.subtitle}>
            {producto.marca || "Sin marca"} · {producto.presentacion}
            {producto.contenido && ` · ${producto.contenido}`}
          </p>
        </div>
        <Link className={styles.edit} href={`/productos/${producto.id}/editar`}>
          Editar producto
        </Link>
      </div>

      <section className={styles.productPanel}>
        <ProductImage
          alt={`Imagen de ${producto.nombre}`}
          className={styles.heroImage}
          src={producto.imagen_url}
        />
        <div className={styles.details}>
          <h2>Información</h2>
          <dl>
            <div><dt>Nombre</dt><dd>{producto.nombre}</dd></div>
            <div><dt>Marca o laboratorio</dt><dd>{producto.marca || "Sin especificar"}</dd></div>
            <div><dt>Categoría</dt><dd>{producto.categoria}</dd></div>
            <div><dt>Presentación</dt><dd>{producto.presentacion}</dd></div>
            <div><dt>Contenido</dt><dd>{producto.contenido || "Sin especificar"}</dd></div>
            <div><dt>Precio unitario</dt><dd>{producto.precio === null ? "Sin precio" : moneda.format(producto.precio)}</dd></div>
            <div><dt>Stock mínimo</dt><dd>{producto.stock_minimo} cajas</dd></div>
            <div><dt>Stock actual</dt><dd>{producto.stock_total} cajas</dd></div>
            <div className={styles.notes}><dt>Notas</dt><dd>{producto.notas || "Sin notas"}</dd></div>
          </dl>
        </div>
      </section>

      <section className={styles.lots} aria-labelledby="lotes-heading">
        <div className={styles.lotsHeading}>
          <div>
            <p className={styles.eyebrow}>EXISTENCIAS</p>
            <h2 id="lotes-heading">Lotes</h2>
          </div>
          <span>{producto.lotes.length} {producto.lotes.length === 1 ? "lote" : "lotes"}</span>
        </div>
        {producto.lotes.length ? (
          <div className={styles.lotList}>
            {producto.lotes.map((lote) => (
              <article className={styles.lot} key={lote.id}>
                <div>
                  <strong>{lote.cantidad} {lote.cantidad === 1 ? "caja" : "cajas"}</strong>
                  <span>Caduca el {fecha.format(new Date(`${lote.fecha_caducidad}T00:00:00`))}</span>
                </div>
                <div>
                  <strong>{lote.lugar_compra || "Lugar de compra no especificado"}</strong>
                  {lote.fecha_compra && <span>Comprado el {fecha.format(new Date(`${lote.fecha_compra}T00:00:00`))}</span>}
                </div>
                {lote.unidades_por_caja && <span>{lote.unidades_por_caja} unidades por caja</span>}
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.noLots}>Este producto todavía no tiene lotes registrados.</p>
        )}
      </section>
    </main>
  );
}
