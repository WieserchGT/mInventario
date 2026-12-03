import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { ProductoResumen } from "@/lib/productos/types";
import styles from "./ProductGrid.module.css";

export default function ProductGrid({
  productos,
  filtroActivo = false,
}: {
  productos: ProductoResumen[];
  filtroActivo?: boolean;
}) {
  if (productos.length === 0) {
    return (
      <section className={styles.empty} aria-labelledby="inventario-vacio">
        <span aria-hidden="true" className={styles.emptyIcon}>
          <svg viewBox="0 0 32 32">
            <path d="m4 10 12-6 12 6v13l-12 6-12-6V10Z" />
            <path d="m4.5 10 11.5 6 11.5-6M16 16v13" />
          </svg>
        </span>
        <h2 id="inventario-vacio">
          {filtroActivo ? "No encontramos productos" : "Tu inventario está vacío"}
        </h2>
        <p>
          {filtroActivo
            ? "Prueba con otra búsqueda o categoría."
            : "Agrega tu primer medicamento para empezar a organizar tus existencias."}
        </p>
        {!filtroActivo && (
          <Link className={styles.addButton} href="/productos/nuevo">
            Añadir mi primer producto
          </Link>
        )}
      </section>
    );
  }

  return (
    <div className={styles.grid}>
      {productos.map((producto) => (
        <ProductCard key={producto.id} producto={producto} />
      ))}
    </div>
  );
}
