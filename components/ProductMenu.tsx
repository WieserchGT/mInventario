"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { duplicarProducto, eliminarProducto } from "@/app/(dashboard)/productos/actions";
import styles from "./ProductMenu.module.css";

export function ProductMenu({ productoId }: { productoId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pendiente, setPendiente] = useState(false);

  async function borrar() {
    setPendiente(true);
    await eliminarProducto(productoId);
  }

  return (
    <>
      <details className={styles.menu}>
        <summary aria-label="Acciones del producto" className={styles.trigger}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
          </svg>
        </summary>
        <div className={styles.items}>
          <Link href={`/productos/${productoId}/editar`}>Editar</Link>
          <form action={duplicarProducto.bind(null, productoId)}>
            <button type="submit">Duplicar</button>
          </form>
          <button
            className={styles.deleteAction}
            onClick={() => dialogRef.current?.showModal()}
            type="button"
          >
            Eliminar
          </button>
        </div>
      </details>

      <dialog className={styles.dialog} ref={dialogRef}>
        <form action={borrar}>
          <h2>¿Eliminar este producto?</h2>
          <p>Se eliminarán también sus lotes y su imagen. Esta acción no se puede deshacer.</p>
          <div className={styles.dialogActions}>
            <button
              className={styles.cancel}
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              Cancelar
            </button>
            <button className={styles.confirm} disabled={pendiente} type="submit">
              {pendiente ? "Eliminando…" : "Eliminar producto"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
