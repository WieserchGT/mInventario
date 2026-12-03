import type { Metadata } from "next";
import Link from "next/link";
import ProductForm from "@/components/ProductForm";
import styles from "@/components/ProductEditor.module.css";

export const metadata: Metadata = {
  title: "Añadir producto | Arciniega",
};

export default function NuevoProductoPage() {
  return (
    <main className={styles.main}>
      <Link className={styles.back} href="/productos">← Volver a productos</Link>
      <p className={styles.eyebrow}>INVENTARIO</p>
      <h1>Añadir producto</h1>
      <ProductForm />
    </main>
  );
}
