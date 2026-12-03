"use client";

import { useEffect, useRef, useState, type ClipboardEvent } from "react";
import ProductImage from "@/components/ProductImage";
import styles from "./ProductImageField.module.css";

const TAMANO_MAXIMO = 8 * 1024 * 1024;
const TAMANO_FINAL_MAXIMO = 200 * 1024;
const TIPOS_PERMITIDOS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
  "bmp",
]);

type ImagenProcesada = {
  file: File;
  url: string;
  originalSize: number;
  conversionServidor: boolean;
};

export default function ProductImageField({
  initialImageUrl = null,
  hasExistingImage = false,
}: {
  initialImageUrl?: string | null;
  hasExistingImage?: boolean;
}) {
  const [imagen, setImagen] = useState<ImagenProcesada | null>(null);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [eliminarImagenActual, setEliminarImagenActual] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  async function seleccionarImagen(file?: File) {
    if (!file) return;

    setError("");
    setProcesando(true);
    try {
      const resultado = await procesarImagen(file);
      const url = URL.createObjectURL(resultado.file);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = url;

      const input = inputRef.current;
      if (input) {
        const transfer = new DataTransfer();
        transfer.items.add(resultado.file);
        input.files = transfer.files;
      }

      setEliminarImagenActual(false);
      setImagen({ ...resultado, url, originalSize: file.size });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo procesar la imagen. Prueba con otro archivo.",
      );
      if (inputRef.current) inputRef.current.value = "";
    } finally {
      setProcesando(false);
    }
  }

  function alPegar(event: ClipboardEvent<HTMLDivElement>) {
    const imagenPegada = Array.from(event.clipboardData.items)
      .find((item) => item.type.startsWith("image/"))
      ?.getAsFile();
    if (!imagenPegada) return;
    event.preventDefault();
    void seleccionarImagen(imagenPegada);
  }

  function quitarSeleccion() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (inputRef.current) inputRef.current.value = "";
    setImagen(null);
    setError("");
  }

  function quitarImagenExistente() {
    setEliminarImagenActual(true);
  }

  return (
    <div className={styles.field} onPaste={alPegar} tabIndex={0}>
      <label className={styles.label} htmlFor="imagen-producto">
        Imagen del producto
      </label>
      <p className={styles.guide}>
        Ideal: foto cuadrada 1200 × 1200 px, fondo blanco o transparente, producto
        centrado con margen. Formatos JPG, PNG, WebP, GIF, AVIF o BMP. Se convierte
        sola a WebP.
      </p>
      <label className={styles.fileButton} htmlFor="imagen-producto">
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 12v4h12v-4" />
        </svg>
        {procesando ? "Preparando imagen..." : "Elegir imagen o tomar foto"}
        <input
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp"
          aria-describedby="ayuda-imagen"
          className={styles.input}
          id="imagen-producto"
          name="imagen"
          onChange={(event) => seleccionarImagen(event.currentTarget.files?.[0])}
          ref={inputRef}
          type="file"
          capture="environment"
        />
      </label>
      <p className={styles.help} id="ayuda-imagen">
        Máximo 8 MB de entrada y mínimo 600 × 600 px. También puedes enfocar este
        campo y pegar una imagen con Ctrl+V o ⌘V.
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
            {imagen.conversionServidor ? (
              <>
                <span>El navegador no pudo generar WebP; se convertirá al guardar.</span>
                <strong>{formatearPeso(imagen.originalSize)} · conversión en servidor</strong>
              </>
            ) : (
              <>
                <span>De {formatearPeso(imagen.originalSize)} a {formatearPeso(imagen.file.size)}</span>
                <strong>WebP · 1200 × 1200 px</strong>
              </>
            )}
          </div>
          <button className={styles.remove} onClick={quitarSeleccion} type="button">
            Quitar selección
          </button>
        </div>
      )}

      {!imagen && initialImageUrl && !eliminarImagenActual && (
        <div className={styles.preview}>
          <ProductImage alt="Imagen actual del producto" src={initialImageUrl} />
          <button className={styles.remove} onClick={quitarImagenExistente} type="button">
            Quitar imagen actual
          </button>
        </div>
      )}

      {!imagen && hasExistingImage && !initialImageUrl && !eliminarImagenActual && (
        <button className={styles.remove} onClick={quitarImagenExistente} type="button">
          Quitar imagen actual
        </button>
      )}

      {eliminarImagenActual && (
        <p className={styles.help}>La imagen actual se eliminará al guardar.</p>
      )}
      <input
        name="eliminar_imagen"
        type="hidden"
        value={eliminarImagenActual ? "true" : "false"}
      />
    </div>
  );
}

async function procesarImagen(
  file: File,
): Promise<{ file: File; conversionServidor: boolean }> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!TIPOS_PERMITIDOS.has(extension)) {
    if (["heic", "heif"].includes(extension) || file.type.includes("heic")) {
      throw new Error("No se admite HEIC. Elige una imagen JPG, PNG o WebP.");
    }
    throw new Error("Formato no válido. Elige JPG, PNG, WebP, GIF, AVIF o BMP.");
  }
  if (file.size > TAMANO_MAXIMO) {
    throw new Error("La imagen supera el máximo de 8 MB. Elige un archivo más ligero.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      "No se pudo leer la imagen. Si es HEIC, expórtala como JPG, PNG o WebP e inténtalo de nuevo.",
    );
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
      throw new Error("No se pudo preparar la imagen en este navegador. Prueba con JPG, PNG o WebP.");
    }

    const escala = Math.min(1200 / bitmap.width, 1200 / bitmap.height);
    const ancho = bitmap.width * escala;
    const alto = bitmap.height * escala;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, (1200 - ancho) / 2, (1200 - alto) / 2, ancho, alto);

    for (let calidad = 0.85; calidad >= 0.2; calidad -= 0.05) {
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/webp", calidad);
      });
      if (!blob || blob.type !== "image/webp") {
        const respaldo = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/png");
        });
        if (!respaldo || respaldo.type !== "image/png") {
          throw new Error(
            "Este navegador no pudo preparar la imagen. Elige un archivo JPG, PNG o WebP.",
          );
        }
        return {
          file: new File([respaldo], "producto.png", { type: "image/png" }),
          conversionServidor: true,
        };
      }
      if (blob.size < TAMANO_FINAL_MAXIMO) {
        return {
          file: new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "producto"}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
          }),
          conversionServidor: false,
        };
      }
    }

    return { file, conversionServidor: true };
  } finally {
    bitmap.close();
  }
}

function formatearPeso(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}
