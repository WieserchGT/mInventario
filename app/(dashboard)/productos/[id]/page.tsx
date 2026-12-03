import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import ProductToast from "@/components/ProductToast";
import ProductLotManager from "@/components/ProductLotManager";
import { obtenerProducto, textoCaducidad } from "@/lib/productos/data";
import { createClient } from "@/lib/supabase/server";
import { consumirProducto } from "./actions";
import styles from "./detail.module.css";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const [{ id }, supabase] = await Promise.all([params, createClient()]);
  const producto = await obtenerProducto(supabase, id);
  return { title: producto?.nombre ?? "Producto" };
}

export default async function ProductoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; fallo?: string }>;
}) {
  const [{ id }, query, supabase] = await Promise.all([params, searchParams, createClient()]);
  const producto = await obtenerProducto(supabase, id);
  if (!producto) notFound();

  return (
    <main className={styles.main}>
      <ProductToast aviso={query.aviso} fallo={query.fallo} />
      <Link className={styles.back} href="/productos">← Volver a productos</Link>
      <div className={styles.header}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>{producto.nombre}</h1>
          <p className={styles.subtitle}>
            {producto.marca || "Sin marca"} · {producto.presentacion}
            {producto.contenido && ` · ${producto.contenido}`}
          </p>
        </div>
        <Link className={styles.edit} href={`/productos/${producto.id}/editar`}>
          Editar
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
            <div>
              <dt>Caducidad próxima</dt>
              <dd>
                {producto.caducidad_proxima
                  ? `${textoCaducidad(producto.caducidad_proxima)} · ${producto.caducidad_proxima}`
                  : "Sin caducidad"}
              </dd>
            </div>
            <div className={styles.notes}><dt>Notas</dt><dd>{producto.notas || "Sin notas"}</dd></div>
          </dl>
        </div>
      </section>

      <section className={styles.lots} aria-labelledby="lotes-heading">
        <div className={styles.lotsHeading}>
          <div>
            <h2 id="lotes-heading">Lotes</h2>
          </div>
          <form action={consumirProducto.bind(null, producto.id)}>
            <button className={styles.consume} disabled={producto.stock_total < 1} type="submit">
              Consumir FEFO −1
            </button>
          </form>
        </div>
        <ProductLotManager lotes={producto.lotes} productoId={producto.id} />
      </section>
    </main>
  );
}
