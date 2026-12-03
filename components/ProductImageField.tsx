"use client";

import { useEffect, useRef, useState } from "react";
import ProductImage from "@/components/ProductImage";
import styles from "./ProductImageField.module.css";

const TAMANO_MAXIMO = 8 * 1024 * 1024;
const TIPOS_PERMITIDOS = new Map([
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["png", "image/png"],
  ["webp", "image/webp"],
]);

type ImagenProcesada = {
  file: File;
  url: string;
};

export default function ProductImageField({
  onImageProcessed,
}: {
  onImageProcessed?: (file: File | null) => void;
}) {
  const [imagen, setImagen] = useState<ImagenProcesada | null>(null);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    },
    [],
  );

  async function seleccionarImagen(file?: File) {
    if (!file) return;

    setError("");
    setProcesando(true);

    try {
      const fileComprimido = await procesarImagen(file);
      const url = URL.createObjectURL(fileComprimido);

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = url;
      setImagen({ file: fileComprimido, url });
      onImageProcessed?.(fileComprimido);
    } catch (cause) {
      const mensaje =
        cause instanceof Error
          ? cause.message
          : "No se pudo procesar la imagen. Prueba con otro archivo.";
      setError(mensaje);
    } finally {
      setProcesando(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function quitarImagen() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setImagen(null);
    setError("");
    onImageProcessed?.(null);
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor="imagen-producto">
        Imagen del producto
      </label>
      <p className={styles.guide}>
        Ideal: foto cuadrada 1200 × 1200 px, fondo blanco o transparente, producto
        centrado con margen. Formatos JPG, PNG o WebP.
      </p>
      <label className={styles.fileButton} htmlFor="imagen-producto">
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 12v4h12v-4" />
        </svg>
        {procesando ? "Preparando imagen..." : "Elegir imagen"}
        <input
          accept="image/jpeg,image/png,image/webp"
          aria-describedby="ayuda-imagen"
          className={styles.input}
          id="imagen-producto"
          onChange={(event) => seleccionarImagen(event.currentTarget.files?.[0])}
          ref={inputRef}
          type="file"
        />
      </label>
      <p className={styles.help} id="ayuda-imagen">
        Máximo 8 MB de entrada y mínimo 600 × 600 px. Se ajustará a 1200 × 1200 px
        en WebP.
      </p>

      {error && (
        <p aria-live="polite" className={styles.error} role="alert">
          {error}
        </p>
      )}

      {imagen && (
        <div className={styles.preview}>
          <ProductImage alt="Vista previa del producto" src={imagen.url} />
          <div className={styles.previewDetails} aria-live="polite">
            <span>Vista previa optimizada</span>
            <strong>{(imagen.file.size / 1024).toFixed(1)} KB · WebP · 1200 × 1200 px</strong>
          </div>
          <button className={styles.remove} onClick={quitarImagen} type="button">
            Quitar imagen
          </button>
        </div>
      )}
    </div>
  );
}

async function procesarImagen(file: File): Promise<File> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const tipoEsperado = TIPOS_PERMITIDOS.get(extension);
  const tipoArchivo =
    file.type === "image/jpg" ? "image/jpeg" : file.type || tipoEsperado;

  if (!tipoEsperado || tipoArchivo !== tipoEsperado) {
    throw new Error("Formato no válido. Elige una imagen JPG, PNG o WebP.");
  }
  if (file.size > TAMANO_MAXIMO) {
    throw new Error("La imagen supera el máximo de 8 MB. Elige un archivo más ligero.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("No se pudo abrir la imagen. Verifica que el archivo no esté dañado.");
  }

  try {
    if (bitmap.width < 600 || bitmap.height < 600) {
      throw new Error(
        `La imagen mide ${bitmap.width} × ${bitmap.height} px. El mínimo requerido es 600 × 600 px.`,
      );
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1200;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("No se pudo preparar la imagen en este navegador.");
    }

    const escala = Math.min(1200 / bitmap.width, 1200 / bitmap.height);
    const ancho = bitmap.width * escala;
    const alto = bitmap.height * escala;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, (1200 - ancho) / 2, (1200 - alto) / 2, ancho, alto);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.85);
    });
    if (!blob || blob.type !== "image/webp") {
      throw new Error("Este navegador no pudo convertir la imagen a WebP.");
    }

    const nombre = file.name.replace(/\.[^.]+$/, "") || "producto";
    return new File([blob], `${nombre}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
