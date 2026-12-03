import Link from "next/link";
import type { Metadata } from "next";
import ProductToast from "@/components/ProductToast";
import { ajustarLote } from "@/app/(dashboard)/productos/[id]/actions";
import { fechaActualISO, obtenerLotesCaducidad, sumarMeses, textoCaducidad, estadoCaducidad } from "@/lib/productos/data";
import { createClient } from "@/lib/supabase/server";
import type { LoteConProducto } from "@/lib/productos/types";
import styles from "../inventory.module.css";

type Params = { q?: string; aviso?: string; fallo?: string };

export const metadata: Metadata = { title: "Por caducar" };

const gruposCaducidad = [
  { titulo: "Vencidos", coincide: (fecha: string, hoy: string) => fecha < hoy },
  { titulo: "Este mes", coincide: (fecha: string, hoy: string) => fecha >= hoy && fecha <= sumarMeses(hoy, 1) },
  { titulo: "En 3 meses", coincide: (fecha: string, hoy: string) => fecha > sumarMeses(hoy, 1) && fecha <= sumarMeses(hoy, 3) },
  { titulo: "En 6 meses", coincide: (fecha: string, hoy: string) => fecha > sumarMeses(hoy, 3) && fecha <= sumarMeses(hoy, 6) },
];
const fecha = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function CaducidadPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const lotes = await obtenerLotesCaducidad(supabase, params.q);
  const hoy = fechaActualISO();

  return (
    <main className={styles.main}>
      <ProductToast aviso={params.aviso} fallo={params.fallo} />
      <div className={styles.heading}>
        <div>
          <p className="inventory-label">Inventario</p>
          <h1>Por caducar</h1>
        </div>
      </div>
      <form action="/caducidad" className={styles.filters} method="get" role="search">
        <label>Buscar<input defaultValue={params.q} name="q" type="search" /></label>
        <button type="submit">Buscar</button>
      </form>
      <div className={styles.groups}>
        {gruposCaducidad.map((grupo) => {
          const filas = lotes.filter((lote) => grupo.coincide(lote.fecha_caducidad, hoy));
          if (!filas.length) return null;
          return (
            <section className={styles.group} key={grupo.titulo}>
              <h2>{grupo.titulo}</h2>
              <ul className={styles.lots}>
                {filas.map((lote) => (
                  <FilaLote key={lote.id} lote={lote} />
                ))}
              </ul>
            </section>
          );
        })}
        {lotes.length === 0 && <p className={styles.empty}>Aún no hay lotes por caducar</p>}
      </div>
    </main>
  );
}

function FilaLote({ lote }: { lote: LoteConProducto }) {
  const estado = estadoCaducidad(lote.fecha_caducidad);
  return (
    <li className={styles.lot}>
      <div className={styles.product}>
        <Link href={`/productos/${lote.producto_id}`}>{lote.producto_nombre}</Link>
        {lote.producto_marca && <span>{lote.producto_marca}</span>}
      </div>
      <span className={`${styles.badge} ${styles[estado]}`}>
        {textoCaducidad(lote.fecha_caducidad)} · {fecha.format(new Date(`${lote.fecha_caducidad}T00:00:00Z`))}
      </span>
      <span className={styles.meta}>{lote.cantidad} {lote.cantidad === 1 ? "caja" : "cajas"}</span>
      <div className={styles.actions}>
        <form action={ajustarLote.bind(null, lote.id, -1, lote.producto_id, "caducidad")}>
          <button aria-label={`Quitar una caja a ${lote.producto_nombre}`} disabled={lote.cantidad < 1} type="submit">−1</button>
        </form>
        <form action={ajustarLote.bind(null, lote.id, 1, lote.producto_id, "caducidad")}>
          <button aria-label={`Añadir una caja a ${lote.producto_nombre}`} type="submit">+1</button>
        </form>
      </div>
    </li>
  );
}
