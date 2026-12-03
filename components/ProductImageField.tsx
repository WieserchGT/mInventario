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
  sourceUrl: string;
  originalSize: number;
  conversionServidor: boolean;
  sourceWidth: number;
  sourceHeight: number;
};

type Encuadre = {
  zoom: number;
  x: number;
  y: number;
};

const ENCUADRE_INICIAL: Encuadre = { zoom: 1, x: 50, y: 50 };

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
  const [encuadre, setEncuadre] = useState(ENCUADRE_INICIAL);
  const [recorteAplicado, setRecorteAplicado] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const sourceFileRef = useRef<File | null>(null);

  useEffect(
    () => () => {
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    },
    [],
  );

  async function seleccionarImagen(file?: File) {
    if (!file) return;

    setError("");
    setProcesando(true);
    try {
      const resultado = await procesarImagen(file, ENCUADRE_INICIAL);
      const sourceUrl = URL.createObjectURL(file);
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = sourceUrl;
      sourceFileRef.current = file;

      const input = inputRef.current;
      if (input) {
        const transfer = new DataTransfer();
        transfer.items.add(resultado.file);
        input.files = transfer.files;
      }

      setEliminarImagenActual(false);
      setEncuadre(ENCUADRE_INICIAL);
      setRecorteAplicado(true);
      setImagen({ ...resultado, sourceUrl, originalSize: file.size });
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
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = null;
    }
    sourceFileRef.current = null;
    if (inputRef.current) inputRef.current.value = "";
    setImagen(null);
    setError("");
    setEncuadre(ENCUADRE_INICIAL);
    setRecorteAplicado(true);
  }

  async function aplicarRecorte() {
    const sourceFile = sourceFileRef.current;
    if (!sourceFile || !imagen) return;

    setError("");
    setProcesando(true);
    try {
      const resultado = await procesarImagen(sourceFile, encuadre);

      const input = inputRef.current;
      if (input) {
        const transfer = new DataTransfer();
        transfer.items.add(resultado.file);
        input.files = transfer.files;
      }

      setImagen((actual) => (actual ? { ...actual, ...resultado } : actual));
      setRecorteAplicado(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo aplicar el recorte. Prueba con otra imagen.",
      );
    } finally {
      setProcesando(false);
    }
  }

  function quitarImagenExistente() {
    setEliminarImagenActual(true);
  }

  const ladoRecorte = imagen
    ? Math.min(imagen.sourceWidth, imagen.sourceHeight) / encuadre.zoom
    : 1;
  const escalaPrevia = imagen ? 100 / ladoRecorte : 100;

  return (
    <div className={styles.field} onPaste={alPegar} tabIndex={0}>
      <label className={styles.label} htmlFor="imagen-producto">
        Imagen del producto
      </label>
      <p className={styles.guide}>
        JPG, PNG, WebP, GIF, AVIF o BMP. Mínimo 600 × 600 px; máximo 8 MB.
      </p>
      <label className={styles.fileButton} htmlFor="imagen-producto">
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 12v4h12v-4" />
        </svg>
        {procesando ? "Preparando imagen..." : "Elegir de galería o tomar foto"}
        <input
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp"
          aria-describedby="ayuda-imagen"
          className={styles.input}
          id="imagen-producto"
          name="imagen"
          onChange={(event) => seleccionarImagen(event.currentTarget.files?.[0])}
          ref={inputRef}
          type="file"
          disabled={procesando}
        />
      </label>
      <p className={styles.help} id="ayuda-imagen">También puedes pegar una imagen.</p>

      {error && (
        <p aria-live="polite" className={styles.error} role="alert">
          {error}
        </p>
      )}

      {imagen && (
        <div className={styles.preview}>
          <div className={styles.cropPreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Vista previa del encuadre del producto"
              className={styles.cropImage}
              src={imagen.sourceUrl}
              style={{
                height: `${imagen.sourceHeight * escalaPrevia}%`,
                left: `-${((imagen.sourceWidth - ladoRecorte) / ladoRecorte) * encuadre.x}%`,
                top: `-${((imagen.sourceHeight - ladoRecorte) / ladoRecorte) * encuadre.y}%`,
                width: `${imagen.sourceWidth * escalaPrevia}%`,
              }}
            />
          </div>
          <label className={styles.cropControl}>
            <span>Acercamiento: {encuadre.zoom.toFixed(1)}×</span>
            <input
              disabled={procesando}
              max="3"
              min="1"
              onChange={(event) => {
                setEncuadre((actual) => ({
                  ...actual,
                  zoom: Number(event.currentTarget.value),
                }));
                setRecorteAplicado(false);
              }}
              step="0.1"
              type="range"
              value={encuadre.zoom}
            />
          </label>
          <label className={styles.cropControl}>
            <span>Posición horizontal: {encuadre.x}%</span>
            <input
              disabled={procesando}
              max="100"
              min="0"
              onChange={(event) => {
                setEncuadre((actual) => ({
                  ...actual,
                  x: Number(event.currentTarget.value),
                }));
                setRecorteAplicado(false);
              }}
              step="1"
              type="range"
              value={encuadre.x}
            />
          </label>
          <label className={styles.cropControl}>
            <span>Posición vertical: {encuadre.y}%</span>
            <input
              disabled={procesando}
              max="100"
              min="0"
              onChange={(event) => {
                setEncuadre((actual) => ({
                  ...actual,
                  y: Number(event.currentTarget.value),
                }));
                setRecorteAplicado(false);
              }}
              step="1"
              type="range"
              value={encuadre.y}
            />
          </label>
          <p aria-live="polite" className={styles.help}>
            {recorteAplicado
              ? "La vista previa muestra el recorte que se guardará."
              : "Ajusta la vista previa y aplica el recorte para guardar los cambios."}
          </p>
          <button
            className={styles.remove}
            disabled={recorteAplicado || procesando}
            onClick={aplicarRecorte}
            type="button"
          >
            {procesando ? "Aplicando recorte..." : "Aplicar recorte"}
          </button>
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
  encuadre: Encuadre,
): Promise<{
  file: File;
  conversionServidor: boolean;
  sourceWidth: number;
  sourceHeight: number;
}> {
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

    const sourceWidth = bitmap.width;
    const sourceHeight = bitmap.height;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1200;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("No se pudo preparar la imagen en este navegador. Prueba con JPG, PNG o WebP.");
    }

    const lado = Math.min(bitmap.width, bitmap.height) / encuadre.zoom;
    const origenX = ((bitmap.width - lado) * encuadre.x) / 100;
    const origenY = ((bitmap.height - lado) * encuadre.y) / 100;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, origenX, origenY, lado, lado, 0, 0, 1200, 1200);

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
          sourceWidth,
          sourceHeight,
        };
      }
      if (blob.size < TAMANO_FINAL_MAXIMO) {
        return {
          file: new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "producto"}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
          }),
          conversionServidor: false,
          sourceWidth,
          sourceHeight,
        };
      }
    }

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.2);
    });
    if (!blob || blob.type !== "image/webp") {
      throw new Error("No se pudo preparar la imagen en este navegador. Prueba con JPG, PNG o WebP.");
    }
    return {
      file: new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "producto"}.webp`, {
        type: "image/webp",
        lastModified: Date.now(),
      }),
      conversionServidor: true,
      sourceWidth,
      sourceHeight,
    };
  } finally {
    bitmap.close();
  }
}

function formatearPeso(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}
