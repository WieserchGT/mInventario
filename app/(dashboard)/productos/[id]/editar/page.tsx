import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import styles from "@/components/ProductEditor.module.css";
import { obtenerProducto } from "@/lib/productos/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Editar producto | Arciniega",
};

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, supabase] = await Promise.all([params, createClient()]);
  const producto = await obtenerProducto(supabase, id);
  if (!producto) notFound();

  return (
    <main className={styles.main}>
      <Link className={styles.back} href={`/productos/${producto.id}`}>← Volver al detalle</Link>
      <p className={styles.eyebrow}>INVENTARIO</p>
      <h1>Editar producto</h1>
      <ProductForm esEdicion producto={producto} />
    </main>
  );
}
