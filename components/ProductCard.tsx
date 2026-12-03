import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import type { ProductoResumen } from "@/lib/productos/types";
import { ProductMenu } from "./ProductMenu";
import styles from "./ProductCard.module.css";

const etiquetasCaducidad = {
  verde: "Vigente",
  amarillo: "Próxima",
  naranja: "Urgente",
  vencido: "Vencido",
} as const;

const clasesCaducidad = {
  verde: styles.verde,
  amarillo: styles.amarillo,
  naranja: styles.naranja,
  vencido: styles.rojo,
} as const;

const moneda = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default function ProductCard({ producto }: { producto: ProductoResumen }) {
  const estado = producto.estado_caducidad;
  const fechaCaducidad = producto.caducidad_proxima
    ? fecha.format(new Date(`${producto.caducidad_proxima}T00:00:00`))
    : null;

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <Link
          aria-label={`Ver detalle de ${producto.nombre}`}
          className={styles.imageLink}
          href={`/productos/${producto.id}`}
        >
          <ProductImage
            alt={`Imagen de ${producto.nombre}`}
            className={styles.image}
            src={producto.imagen_url}
          />
        </Link>
        <ProductMenu productoId={producto.id} />
      </div>
      <div className={styles.content}>
        <span className={styles.category}>{producto.categoria}</span>
        <Link className={styles.name} href={`/productos/${producto.id}`}>
          {producto.nombre}
        </Link>
        <p className={styles.brand}>
          {producto.marca || "Sin marca"}
          <span> · </span>
          {producto.presentacion}
          {producto.contenido && <span> · {producto.contenido}</span>}
        </p>
        <div className={styles.stats}>
          {producto.precio !== null && (
            <span className={styles.price}>{moneda.format(producto.precio)}</span>
          )}
          <span className={styles.stock}>
            {producto.stock_total} {producto.stock_total === 1 ? "caja" : "cajas"}
          </span>
        </div>
        {estado && fechaCaducidad ? (
          <span className={`${styles.expiry} ${clasesCaducidad[estado]}`}>
            <span className={styles.dot} />
            {estado === "vencido" ? "Vencido" : `${etiquetasCaducidad[estado]} · ${fechaCaducidad}`}
          </span>
        ) : (
          <span className={styles.noExpiry}>Sin lote con existencias</span>
        )}
      </div>
    </article>
  );
}
