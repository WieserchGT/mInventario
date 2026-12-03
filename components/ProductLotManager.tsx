import type { LoteProducto } from "@/lib/productos/types";
import {
  ajustarLote,
  eliminarLote,
  guardarLote,
} from "@/app/(dashboard)/productos/[id]/actions";
import { estadoCaducidad, textoCaducidad } from "@/lib/productos/data";
import styles from "./ProductLotManager.module.css";

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function ProductLotManager({
  productoId,
  lotes,
}: {
  productoId: string;
  lotes: LoteProducto[];
}) {
  const guardar = guardarLote.bind(null, productoId);

  return (
    <div className={styles.manager}>
      <form action={guardar} className={styles.form}>
        <h3>Añadir lote</h3>
        <CamposLote />
        <button className={styles.save} type="submit">Guardar lote</button>
      </form>

      {lotes.length === 0 ? (
        <p className={styles.empty}>Aún no hay lotes</p>
      ) : (
        <ul className={styles.list}>
          {lotes.map((lote) => (
            <li className={styles.item} key={lote.id}>
              <div className={styles.summary}>
                <strong>{lote.cantidad} {lote.cantidad === 1 ? "caja" : "cajas"}</strong>
                <span className={`${styles.expiry} ${styles[estadoCaducidad(lote.fecha_caducidad)]}`}>
                  {textoCaducidad(lote.fecha_caducidad)} · {fecha.format(new Date(`${lote.fecha_caducidad}T00:00:00Z`))}
                </span>
                {lote.unidades_por_caja && <span>{lote.unidades_por_caja} por caja</span>}
                {lote.lugar_compra && <span>{lote.lugar_compra}</span>}
              </div>
              <div className={styles.quickActions}>
                <form action={ajustarLote.bind(null, lote.id, -1, productoId, "detalle")}>
                  <button aria-label={`Quitar una caja de ${lote.id}`} disabled={lote.cantidad < 1} type="submit">−1</button>
                </form>
                <form action={ajustarLote.bind(null, lote.id, 1, productoId, "detalle")}>
                  <button aria-label={`Añadir una caja a ${lote.id}`} type="submit">+1</button>
                </form>
              </div>
              <details className={styles.edit}>
                <summary>Editar</summary>
                <form action={guardar} className={styles.editForm}>
                  <input name="lote_id" type="hidden" value={lote.id} />
                  <CamposLote lote={lote} />
                  <button className={styles.save} type="submit">Guardar</button>
                </form>
              </details>
              <form action={eliminarLote.bind(null, productoId, lote.id)}>
                <button className={styles.delete} type="submit">Eliminar</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CamposLote({ lote }: { lote?: LoteProducto }) {
  return (
    <div className={styles.fields}>
      <label>
        <span>Cajas</span>
        <input defaultValue={lote?.cantidad ?? ""} min="0" name="cantidad" required type="number" />
      </label>
      <label>
        <span>Unidades por caja</span>
        <input defaultValue={lote?.unidades_por_caja ?? ""} min="1" name="unidades_por_caja" type="number" />
      </label>
      <label>
        <span>Caducidad</span>
        <input defaultValue={lote?.fecha_caducidad ?? ""} name="fecha_caducidad" required type="date" />
      </label>
      <label>
        <span>Fecha de compra</span>
        <input defaultValue={lote?.fecha_compra ?? ""} name="fecha_compra" type="date" />
      </label>
      <label className={styles.full}>
        <span>Lugar de compra</span>
        <input defaultValue={lote?.lugar_compra ?? ""} maxLength={160} name="lugar_compra" />
      </label>
    </div>
  );
}
