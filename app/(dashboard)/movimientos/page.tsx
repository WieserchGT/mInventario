import Link from "next/link";
import type { Metadata } from "next";
import ProductToast from "@/components/ProductToast";
import { createClient } from "@/lib/supabase/server";
import { obtenerMovimientos } from "@/lib/productos/data";
import styles from "../inventory.module.css";

const fecha = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const metadata: Metadata = { title: "Movimientos" };

export default async function MovimientosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tipo?: string; pagina?: string; aviso?: string; fallo?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const pagina = Math.max(1, Number.parseInt(params.pagina ?? "1", 10) || 1);
  const porPagina = 20;
  const { movimientos, total } = await obtenerMovimientos(supabase, {
    consulta: params.q,
    tipo: params.tipo,
    pagina,
    porPagina,
  });
  const paginas = Math.max(1, Math.ceil(total / porPagina));

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>Movimientos</h1>
        </div>
      </div>
      <form action="/movimientos" className={styles.filters} method="get" role="search">
        <label>Buscar<input defaultValue={params.q} name="q" type="search" /></label>
        <label>
          Tipo
          <select defaultValue={params.tipo ?? ""} name="tipo">
            <option value="">Todos</option>
            <option value="entrada">Entradas</option>
            <option value="salida">Salidas</option>
            <option value="ajuste">Ajustes</option>
          </select>
        </label>
        <button type="submit">Filtrar</button>
      </form>
      {movimientos.length ? (
        <div aria-label="Historial de movimientos" className={styles.tableWrap} role="region" tabIndex={0}>
          <table className={styles.table}>
            <caption className="visually-hidden">Historial de movimientos</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Producto</th>
                <th scope="col">Lote</th>
                <th scope="col">Tipo</th>
                <th scope="col">Cantidad</th>
                <th scope="col">Nota</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((movimiento) => (
                <tr key={movimiento.id}>
                  <td>{fecha.format(new Date(movimiento.fecha))}</td>
                  <td>{movimiento.producto_nombre}</td>
                  <td>{movimiento.lote_fecha_caducidad ?? "Lote eliminado"}</td>
                  <td>{movimiento.tipo}</td>
                  <td>{movimiento.cantidad} {movimiento.cantidad === 1 ? "caja" : "cajas"}</td>
                  <td>{movimiento.nota || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>Aún no hay movimientos</p>
      )}
      {total > porPagina && (
        <nav aria-label="Paginación" className={styles.pagination}>
          {pagina > 1 ? <Link href={hrefPagina(params, pagina - 1)}>Anterior</Link> : <span aria-disabled="true">Anterior</span>}
          <span>{pagina} / {paginas}</span>
          {pagina < paginas ? <Link href={hrefPagina(params, pagina + 1)}>Siguiente</Link> : <span aria-disabled="true">Siguiente</span>}
        </nav>
      )}
    </main>
  );
}

function hrefPagina(params: { q?: string; tipo?: string }, pagina: number): string {
  const query = new URLSearchParams({ pagina: String(pagina) });
  if (params.q) query.set("q", params.q);
  if (params.tipo) query.set("tipo", params.tipo);
  return `/movimientos?${query.toString()}`;
}
