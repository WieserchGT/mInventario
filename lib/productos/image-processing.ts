import sharp from "sharp";

const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 200 * 1024;
const EXTENSIONES_PERMITIDAS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif", "bmp"]);

export async function prepararImagenProducto(file: File): Promise<Buffer> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXTENSIONES_PERMITIDAS.has(extension)) {
    throw new Error("Formato no compatible. Elige JPG, PNG, WebP, GIF, AVIF o BMP.");
  }
  if (file.type === "image/heic" || extension === "heic" || extension === "heif") {
    throw new Error("No se admite HEIC. Elige una imagen JPG, PNG o WebP.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("La imagen supera el máximo de 8 MB.");
  }

  const entrada = Buffer.from(await file.arrayBuffer());
  const metadata = await leerMetadata(entrada);

  const orientacionIntercambiaLados = metadata.orientation
    ? [5, 6, 7, 8].includes(metadata.orientation)
    : false;
  const ancho = orientacionIntercambiaLados ? metadata.height : metadata.width;
  const alto = orientacionIntercambiaLados ? metadata.width : metadata.height;
  if (!ancho || !alto || ancho < 600 || alto < 600) {
    throw new Error(
      `La imagen mide ${ancho ?? 0} × ${alto ?? 0} px. El mínimo requerido es 600 × 600 px.`,
    );
  }

  const formato = metadata.format;
  const formatoValido =
    (["jpg", "jpeg"].includes(extension) && formato === "jpeg") ||
    (extension === "png" && formato === "png") ||
    (extension === "webp" && formato === "webp") ||
    (extension === "gif" && formato === "gif") ||
    (extension === "avif" && formato === "heif" && metadata.compression === "av1");
  if (!formatoValido) {
    throw new Error("El formato del archivo no coincide o no es compatible. Usa JPG, PNG o WebP.");
  }

  if (
    formato === "webp" &&
    file.type === "image/webp" &&
    file.size < MAX_OUTPUT_BYTES &&
    ancho === 1200 &&
    alto === 1200
  ) {
    return entrada;
  }

  for (let calidad = 85; calidad >= 20; calidad -= 5) {
    const salida = await sharp(entrada, { animated: false })
      .rotate()
      .resize(1200, 1200, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .webp({ quality: calidad })
      .toBuffer();
    if (salida.byteLength < MAX_OUTPUT_BYTES) return salida;
  }

  throw new Error("No se pudo comprimir la imagen por debajo de 200 KB.");
}

async function leerMetadata(entrada: Buffer) {
  try {
    return await sharp(entrada, { animated: false }).metadata();
  } catch (error) {
    console.error("Sharp no pudo leer la imagen proporcionada.", error);
    throw new Error("No se pudo leer la imagen. Prueba con JPG, PNG o WebP.");
  }
}
