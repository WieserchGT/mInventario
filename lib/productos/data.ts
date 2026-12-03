import type { SupabaseClient } from "@supabase/supabase-js";
import type { LoteProducto, ProductoDetalle, ProductoResumen } from "./types";

type FiltrosProducto = {
  consulta?: string;
  categoria?: string;
};

export async function obtenerProductos(
  supabase: SupabaseClient,
  filtros: FiltrosProducto = {},
): Promise<ProductoResumen[]> {
  const { data, error } = await supabase
    .from("productos_resumen")
    .select(
      "id,user_id,nombre,marca,categoria,presentacion,contenido,imagen_path,precio,stock_minimo,notas,creado_en,stock_total,caducidad_proxima,estado_caducidad",
    )
    .order("nombre", { ascending: true });

  if (error) {
    console.error("Error al consultar el inventario de productos.", error);
    throw new Error("No se pudo cargar el inventario. Inténtalo de nuevo.");
  }

  const productos = (data ?? []) as ProductoResumen[];
  const consulta = filtros.consulta?.trim().toLocaleLowerCase("es-MX");

  return productos
    .filter((producto) => !filtros.categoria || producto.categoria === filtros.categoria)
    .filter(
      (producto) =>
        !consulta ||
        producto.nombre.toLocaleLowerCase("es-MX").includes(consulta) ||
        producto.marca?.toLocaleLowerCase("es-MX").includes(consulta),
    )
    .map((producto) => ({ ...producto, imagen_url: null }));
}

export async function firmarImagenes(
  supabase: SupabaseClient,
  productos: ProductoResumen[],
): Promise<ProductoResumen[]> {
  return Promise.all(
    productos.map(async (producto) => ({
      ...producto,
      imagen_url: await obtenerUrlFirmada(supabase, producto.imagen_path),
    })),
  );
}

export async function obtenerProducto(
  supabase: SupabaseClient,
  id: string,
): Promise<ProductoDetalle | null> {
  const { data, error } = await supabase
    .from("productos")
    .select(
      "id,user_id,nombre,marca,categoria,presentacion,contenido,imagen_path,precio,stock_minimo,notas,creado_en",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error al cargar el producto solicitado.", error);
    throw new Error("No se pudo cargar el producto. Inténtalo de nuevo.");
  }
  if (!data) return null;

  const [{ data: lotes, error: errorLotes }, imagenUrl] = await Promise.all([
    supabase
      .from("lotes")
      .select("id,cantidad,unidades_por_caja,fecha_caducidad,fecha_compra,lugar_compra,creado_en")
      .eq("producto_id", id)
      .order("fecha_caducidad", { ascending: true }),
    obtenerUrlFirmada(supabase, data.imagen_path),
  ]);

  if (errorLotes) {
    console.error("Error al cargar los lotes del producto.", errorLotes);
    throw new Error("No se pudieron cargar los lotes del producto.");
  }

  const filasLotes = (lotes ?? []) as LoteProducto[];
  const caducidadProxima =
    filasLotes.find((lote) => lote.cantidad > 0)?.fecha_caducidad ?? null;
  const estadoCaducidad = calcularEstadoCaducidad(caducidadProxima);
  const resumen = data as Omit<ProductoResumen, "stock_total" | "caducidad_proxima" | "estado_caducidad">;

  return {
    ...resumen,
    imagen_url: imagenUrl,
    lotes: filasLotes,
    stock_total: filasLotes.reduce((total, lote) => total + lote.cantidad, 0),
    caducidad_proxima: caducidadProxima,
    estado_caducidad: estadoCaducidad,
  };
}

async function obtenerUrlFirmada(
  supabase: SupabaseClient,
  ruta: string | null,
): Promise<string | null> {
  if (!ruta) return null;

  const { data, error } = await supabase.storage
    .from("productos")
    .createSignedUrl(ruta, 60 * 60);
  if (error) {
    console.error("No se pudo firmar la URL de imagen del producto.", error);
    throw new Error("No se pudo cargar una imagen del inventario.");
  }
  return data.signedUrl;
}

function calcularEstadoCaducidad(fecha: string | null): ProductoResumen["estado_caducidad"] {
  if (!fecha) return null;
  const dias = Math.floor(
    (new Date(`${fecha}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) /
      (24 * 60 * 60 * 1000),
  );
  if (dias < 0) return "vencido";
  if (dias <= 30) return "naranja";
  if (dias <= 183) return "amarillo";
  return "verde";
}
