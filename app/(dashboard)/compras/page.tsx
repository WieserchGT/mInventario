import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { obtenerProductos } from "@/lib/productos/data";
import { formatearMoneda } from "@/lib/utils/moneda";
import ProductToast from "@/components/ProductToast";
import InventoryCopyButton from "@/components/InventoryCopyButton";
import type { ProductoResumen } from "@/lib/productos/types";
import styles from "../inventory.module.css";

export const metadata: Metadata = { title: "Lista de compras" };

export default async function ComprasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; aviso?: string; fallo?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const productos = await obtenerProductos(supabase, { consulta: params.q });
  const lista = productos
    .filter((producto) => producto.stock_total <= producto.stock_minimo)
    .map((producto) => ({
      producto,
      faltante: Math.max(0, producto.stock_minimo - producto.stock_total),
    }));
  const total = lista.reduce(
    (suma, fila) =>
      fila.producto.precio === null ? suma : suma + fila.producto.precio * fila.faltante,
    0,
  );
  const texto = textoCompra(lista, formatearMoneda);

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>Lista de compras</h1>
        </div>
        <InventoryCopyButton texto={texto} />
      </div>
      <form action="/compras" className={styles.filters} method="get" role="search">
        <label>Buscar<input defaultValue={params.q} name="q" type="search" /></label>
        <button type="submit">Buscar</button>
      </form>
      {lista.length ? (
        <ul className={styles.lots}>
          {lista.map(({ producto, faltante }) => (
            <li className={styles.lot} key={producto.id}>
              <div className={styles.product}>
                <Link href={`/productos/${producto.id}`}>{producto.nombre}</Link>
                {producto.marca && <span>{producto.marca}</span>}
              </div>
              <span className={styles.meta}>Faltan {faltante} {faltante === 1 ? "caja" : "cajas"}</span>
              <span className={styles.meta}>
                {producto.precio === null ? "Sin precio" : `${formatearMoneda(producto.precio)} por caja`}
              </span>
              <strong className={styles.meta}>
                {producto.precio === null ? "—" : formatearMoneda(producto.precio * faltante)}
              </strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No hay productos por reponer</p>
      )}
      <p className={styles.total}>Total: {formatearMoneda(total)}</p>
    </main>
  );
}

function textoCompra(
  filas: Array<{ producto: ProductoResumen; faltante: number }>,
  moneda: (valor: number) => string,
) {
  if (!filas.length) return "Lista de compras vacía";
  const lineas = filas.map(({ producto, faltante }) => {
    const precio = producto.precio === null ? "Sin precio" : moneda(producto.precio * faltante);
    return `${producto.nombre}: ${faltante} ${faltante === 1 ? "caja" : "cajas"} · ${precio}`;
  });
  return [...lineas, `Total: ${moneda(filas.reduce((total, fila) => total + (fila.producto.precio ?? 0) * fila.faltante, 0))}`].join("\n");
}
