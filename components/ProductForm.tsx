"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  guardarProducto,
  type EstadoFormularioProducto,
} from "@/app/(dashboard)/productos/actions";
import ProductImageField from "@/components/ProductImageField";
import { CATEGORIAS_PRODUCTO } from "@/lib/productos/types";
import styles from "./ProductForm.module.css";

export type ValoresFormularioProducto = {
  id?: string;
  nombre?: string;
  marca?: string | null;
  categoria?: string;
  presentacion?: string;
  contenido?: string | null;
  precio?: number | null;
  stock_minimo?: number;
  notas?: string | null;
  imagen_url?: string | null;
  imagen_path?: string | null;
};

const estadoInicial: EstadoFormularioProducto = {};

export default function ProductForm({
  producto,
  esEdicion = false,
}: {
  producto?: ValoresFormularioProducto;
  esEdicion?: boolean;
}) {
  const [estado, action, pendiente] = useActionState(guardarProducto, estadoInicial);

  return (
    <form action={action} className={styles.form}>
      {producto?.id && <input name="producto_id" type="hidden" value={producto.id} />}
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <h2>Información del producto</h2>
          <p>Los campos marcados con * son obligatorios.</p>
        </div>
        <div className={styles.fields}>
          <label className={`${styles.field} ${styles.full}`}>
            <span>Nombre *</span>
            <input
              autoComplete="off"
              defaultValue={producto?.nombre ?? ""}
              maxLength={120}
              name="nombre"
              placeholder="Ej. Lágrimas artificiales"
              required
            />
          </label>
          <label className={styles.field}>
            <span>Marca o laboratorio</span>
            <input
              defaultValue={producto?.marca ?? ""}
              maxLength={120}
              name="marca"
              placeholder="Ej. Laboratorios Sophia"
            />
          </label>
          <label className={styles.field}>
            <span>Categoría *</span>
            <select defaultValue={producto?.categoria ?? ""} name="categoria" required>
              <option disabled value="">Selecciona una categoría</option>
              {CATEGORIAS_PRODUCTO.map((categoria) => (
                <option key={categoria} value={categoria}>{categoria}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span>Presentación</span>
            <input
              defaultValue={producto?.presentacion ?? ""}
              maxLength={100}
              name="presentacion"
              placeholder="Frasco, caja, blíster..."
            />
          </label>
          <label className={styles.field}>
            <span>Contenido</span>
            <input
              defaultValue={producto?.contenido ?? ""}
              maxLength={100}
              name="contenido"
              placeholder="Ej. 10 ml"
            />
          </label>
          <label className={styles.field}>
            <span>Precio unitario (MXN)</span>
            <span className={styles.inputWithPrefix}>
              <span aria-hidden="true">$</span>
              <input
                defaultValue={producto?.precio ?? ""}
                min="0"
                name="precio"
                placeholder="0.00"
                step="0.01"
                type="number"
              />
            </span>
          </label>
          <label className={styles.field}>
            <span>Stock mínimo (cajas)</span>
            <input
              defaultValue={producto?.stock_minimo ?? 1}
              min="0"
              name="stock_minimo"
              step="1"
              type="number"
            />
          </label>
          <label className={`${styles.field} ${styles.full}`}>
            <span>Notas</span>
            <textarea
              defaultValue={producto?.notas ?? ""}
              maxLength={2000}
              name="notas"
              placeholder="Información útil sobre este medicamento"
              rows={4}
            />
          </label>
        </div>
      </section>

      {!esEdicion && (
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <h2>Lote inicial <span>(opcional)</span></h2>
            <p>Agrega existencias y su fecha de caducidad.</p>
          </div>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span>Cantidad de cajas</span>
              <input min="1" name="cantidad_lote" placeholder="Ej. 2" step="1" type="number" />
            </label>
            <label className={styles.field}>
              <span>Fecha de caducidad</span>
              <input name="fecha_caducidad" type="date" />
            </label>
            <label className={`${styles.field} ${styles.full}`}>
              <span>Lugar de compra</span>
              <input
                maxLength={160}
                name="lugar_compra"
                placeholder="Ej. Farmacia Guadalajara"
              />
            </label>
          </div>
        </section>
      )}

      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <h2>Fotografía</h2>
          <p>La imagen se optimiza en el navegador antes de guardarse.</p>
        </div>
        <ProductImageField
          hasExistingImage={Boolean(producto?.imagen_path)}
          initialImageUrl={producto?.imagen_url}
        />
      </section>

      {estado.error && (
        <p aria-live="assertive" className={styles.errorToast} role="alert">
          {estado.error}
        </p>
      )}
      <div className={styles.actions}>
        <Link className={styles.cancel} href={esEdicion && producto?.id ? `/productos/${producto.id}` : "/productos"}>
          Cancelar
        </Link>
        <button className={styles.submit} disabled={pendiente} type="submit">
          {pendiente
            ? "Guardando..."
            : esEdicion
              ? "Guardar cambios"
              : "Guardar producto"}
        </button>
      </div>
    </form>
  );
}
