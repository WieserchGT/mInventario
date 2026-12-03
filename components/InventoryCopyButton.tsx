"use client";

import { useState } from "react";
import styles from "@/app/(dashboard)/inventory.module.css";

export default function InventoryCopyButton({ texto }: { texto: string }) {
  const [mensaje, setMensaje] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setMensaje("Copiado");
    } catch (error) {
      console.error("No se pudo copiar la lista de compras.", error);
      setMensaje("No se pudo copiar");
    }
  }

  return (
    <>
      <button className={styles.copyButton} onClick={copiar} type="button">Copiar lista</button>
      <span aria-live="polite" className={styles.copyStatus} role="status">{mensaje}</span>
    </>
  );
}
