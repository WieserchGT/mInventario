"use client";

import { useState } from "react";
import styles from "./ProductToast.module.css";

const mensajes: Record<string, { texto: string; tipo: "success" | "error" }> = {
  "producto-creado": { texto: "Producto guardado correctamente.", tipo: "success" },
  "producto-actualizado": { texto: "Cambios guardados correctamente.", tipo: "success" },
  "producto-eliminado": { texto: "Producto eliminado correctamente.", tipo: "success" },
  "producto-duplicado": { texto: "Producto duplicado sin lotes ni existencias.", tipo: "success" },
  "lote-guardado": { texto: "Lote guardado.", tipo: "success" },
  "lote-eliminado": { texto: "Lote eliminado.", tipo: "success" },
  "lote-ajustado": { texto: "Stock actualizado.", tipo: "success" },
  "producto-consumido": { texto: "Stock actualizado.", tipo: "success" },
  "lote-cantidad": { texto: "Indica una cantidad válida.", tipo: "error" },
  "lote-unidades": { texto: "Indica unidades válidas.", tipo: "error" },
  "lote-fecha": { texto: "Revisa las fechas.", tipo: "error" },
  lote: {
    texto: "No se pudo guardar el lote. Comprueba que la migración de lotes esté aplicada en este proyecto de Supabase; si ya está aplicada, revisa los registros del servidor.",
    tipo: "error",
  },
  "lote-eliminar": { texto: "No se pudo eliminar el lote.", tipo: "error" },
  "lote-vacio": { texto: "El lote no tiene existencias.", tipo: "error" },
  "lote-ajuste": { texto: "No se pudo ajustar el lote.", tipo: "error" },
  consumo: { texto: "No hay existencias suficientes.", tipo: "error" },
  eliminar: { texto: "No se pudo eliminar el producto.", tipo: "error" },
  imagen: { texto: "No se pudo borrar su imagen; el producto se conservó.", tipo: "error" },
  duplicar: { texto: "No se pudo duplicar el producto.", tipo: "error" },
};

export default function ProductToast({ aviso, fallo }: { aviso?: string; fallo?: string }) {
  const [visible, setVisible] = useState(true);
  const mensaje = fallo ? mensajes[fallo] : aviso ? mensajes[aviso] : undefined;
  if (!mensaje || !visible) return null;

  return (
    <div
      aria-live={mensaje.tipo === "error" ? "assertive" : "polite"}
      className={`${styles.toast} ${mensaje.tipo === "error" ? styles.error : styles.success}`}
      role={mensaje.tipo === "error" ? "alert" : "status"}
    >
      <span>{mensaje.texto}</span>
      <button aria-label="Cerrar notificación" onClick={() => setVisible(false)} type="button">
        Cerrar
      </button>
    </div>
  );
}
