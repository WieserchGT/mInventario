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
        <h2 id="inventario-vacio">{filtroActivo ? "Sin resultados" : "Aún no hay productos"}</h2>
        {!filtroActivo && (
          <Link className={styles.addButton} href="/productos/nuevo">
            Añadir producto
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
