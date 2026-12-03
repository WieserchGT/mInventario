import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  EstadisticasInventario,
  LoteConProducto,
  LoteProducto,
  MovimientoInventario,
  ProductoDetalle,
  ProductoResumen,
} from "./types";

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
  const estadoCaducidadProducto = caducidadProxima ? estadoCaducidad(caducidadProxima) : null;
  const resumen = data as Omit<ProductoResumen, "stock_total" | "caducidad_proxima" | "estado_caducidad">;

  return {
    ...resumen,
    imagen_url: imagenUrl,
    lotes: filasLotes,
    stock_total: filasLotes.reduce((total, lote) => total + lote.cantidad, 0),
    caducidad_proxima: caducidadProxima,
    estado_caducidad: estadoCaducidadProducto,
  };
}

export async function obtenerConteoCaducidad(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from("lotes")
    .select("id", { count: "exact", head: true })
    .gt("cantidad", 0)
    .lte("fecha_caducidad", sumarDias(fechaActualISO(), 30));

  if (error) {
    console.error("No se pudo consultar el contador de caducidad.", error);
    throw new Error("No se pudo cargar el contador de caducidad.");
  }
  return count ?? 0;
}

export async function obtenerEstadisticas(
  supabase: SupabaseClient,
): Promise<EstadisticasInventario> {
  const productos = await obtenerProductos(supabase);
  const hoy = fechaActualISO();
  return productos.reduce<EstadisticasInventario>(
    (resumen, producto) => {
      resumen.cajas += producto.stock_total;
      if (producto.stock_total <= producto.stock_minimo) resumen.stockBajo++;
      if (producto.precio !== null) resumen.valor += producto.precio * producto.stock_total;
      if (producto.caducidad_proxima) {
        const dias = diasHasta(producto.caducidad_proxima, hoy);
        if (dias >= 0 && dias <= 30) resumen.caducan30++;
        if (dias >= 0 && dias <= 90) resumen.caducan90++;
      }
      return resumen;
    },
    { productos: productos.length, cajas: 0, caducan30: 0, caducan90: 0, stockBajo: 0, valor: 0 },
  );
}

export async function obtenerLotesCaducidad(
  supabase: SupabaseClient,
  consulta?: string,
): Promise<LoteConProducto[]> {
  const productos = await obtenerProductos(supabase, { consulta });
  if (!productos.length) return [];

  const { data, error } = await supabase
    .from("lotes")
    .select("id,producto_id,cantidad,unidades_por_caja,fecha_caducidad,fecha_compra,lugar_compra,creado_en")
    .in("producto_id", productos.map((producto) => producto.id))
    .gt("cantidad", 0)
    .lte("fecha_caducidad", sumarMeses(fechaActualISO(), 6))
    .order("fecha_caducidad", { ascending: true });

  if (error) {
    console.error("No se pudieron consultar los lotes por caducar.", error);
    throw new Error("No se pudieron cargar los lotes.");
  }

  const porProducto = new Map(productos.map((producto) => [producto.id, producto]));
  return ((data ?? []) as Array<LoteProducto & { producto_id: string }>).map((lote) => {
    const producto = porProducto.get(lote.producto_id);
    return {
      ...lote,
      producto_nombre: producto?.nombre ?? "",
      producto_marca: producto?.marca ?? null,
    };
  });
}

export async function obtenerMovimientos(
  supabase: SupabaseClient,
  filtros: { consulta?: string; tipo?: string; pagina: number; porPagina: number },
): Promise<{ movimientos: MovimientoInventario[]; total: number }> {
  const productos = await obtenerProductos(supabase, { consulta: filtros.consulta });
  if (!productos.length) return { movimientos: [], total: 0 };

  let consulta = supabase
    .from("movimientos")
    .select("id,lote_id,producto_id,tipo,cantidad,fecha,nota", { count: "exact" })
    .in("producto_id", productos.map((producto) => producto.id))
    .order("fecha", { ascending: false });

  if (["entrada", "salida", "ajuste"].includes(filtros.tipo ?? "")) {
    consulta = consulta.eq("tipo", filtros.tipo);
  }

  const desde = (filtros.pagina - 1) * filtros.porPagina;
  const { data, count, error } = await consulta.range(desde, desde + filtros.porPagina - 1);
  if (error) {
    console.error("No se pudo consultar el historial de movimientos.", error);
    throw new Error("No se pudo cargar el historial.");
  }

  const filas = (data ?? []) as Array<Omit<MovimientoInventario, "producto_nombre" | "lote_fecha_caducidad">>;
  const idsLotes = [...new Set(filas.map((fila) => fila.lote_id).filter((id): id is string => id !== null))];
  const porLote = new Map<string, string>();
  if (idsLotes.length) {
    const { data: lotes, error: errorLotes } = await supabase
      .from("lotes")
      .select("id,fecha_caducidad")
      .in("id", idsLotes);
    if (errorLotes) {
      console.error("No se pudieron consultar las caducidades del historial.", errorLotes);
      throw new Error("No se pudo cargar el historial.");
    }
    for (const lote of lotes ?? []) porLote.set(lote.id, lote.fecha_caducidad);
  }
  const porProducto = new Map(productos.map((producto) => [producto.id, producto.nombre]));

  return {
    movimientos: filas.map((fila) => ({
      ...fila,
      producto_nombre: porProducto.get(fila.producto_id) ?? "",
      lote_fecha_caducidad: fila.lote_id ? porLote.get(fila.lote_id) ?? null : null,
    })),
    total: count ?? 0,
  };
}

export function fechaActualISO(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
}

export function sumarDias(fecha: string, dias: number): string {
  const date = new Date(`${fecha}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + dias);
  return date.toISOString().slice(0, 10);
}

export function diasHasta(fecha: string, hoy = fechaActualISO()): number {
  return Math.floor(
    (new Date(`${fecha}T00:00:00Z`).getTime() - new Date(`${hoy}T00:00:00Z`).getTime()) /
      86_400_000,
  );
}

export function textoCaducidad(fecha: string): string {
  const dias = diasHasta(fecha);
  if (dias < 0) return "Vencido";
  if (dias === 0) return "Caduca hoy";
  if (dias === 1) return "Caduca mañana";
  if (dias <= 30) return `Caduca en ${dias} días`;
  const hoy = new Date(`${fechaActualISO()}T00:00:00Z`);
  const caduca = new Date(`${fecha}T00:00:00Z`);
  let meses =
    (caduca.getUTCFullYear() - hoy.getUTCFullYear()) * 12 +
    caduca.getUTCMonth() -
    hoy.getUTCMonth();
  if (caduca.getUTCDate() < hoy.getUTCDate()) meses--;
  return `Caduca en ${Math.max(1, meses)} ${meses === 1 ? "mes" : "meses"}`;
}

export function sumarMeses(fecha: string, meses: number): string {
  const original = new Date(`${fecha}T00:00:00Z`);
  const dia = original.getUTCDate();
  original.setUTCDate(1);
  original.setUTCMonth(original.getUTCMonth() + meses);
  const ultimoDia = new Date(Date.UTC(original.getUTCFullYear(), original.getUTCMonth() + 1, 0)).getUTCDate();
  original.setUTCDate(Math.min(dia, ultimoDia));
  return original.toISOString().slice(0, 10);
}

export function estadoCaducidad(fecha: string): NonNullable<ProductoResumen["estado_caducidad"]> {
  const dias = diasHasta(fecha);
  if (dias < 0) return "vencido";
  const hoy = fechaActualISO();
  if (fecha <= sumarMeses(hoy, 1)) return "naranja";
  if (fecha <= sumarMeses(hoy, 6)) return "amarillo";
  return "verde";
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
