import { redirect } from "next/navigation";
import { getUserOrNull } from "@/lib/supabase/session";
import { createClient } from "@/lib/supabase/server";
import { obtenerProductos } from "@/lib/productos/data";

export async function GET() {
  const supabase = await createClient();
  if (!(await getUserOrNull(supabase))) {
    redirect("/login");
  }

  const [productos, lotesResponse] = await Promise.all([
    obtenerProductos(supabase),
    supabase
      .from("lotes")
      .select("producto_id,cantidad,unidades_por_caja,fecha_caducidad,fecha_compra,lugar_compra")
      .order("fecha_caducidad", { ascending: true }),
  ]);
  if (lotesResponse.error) {
    console.error("No se pudieron consultar los lotes para exportar.", lotesResponse.error);
    return Response.json({ error: "No se pudo exportar el inventario." }, { status: 500 });
  }

  const lotesPorProducto = new Map<string, typeof lotesResponse.data>();
  for (const lote of lotesResponse.data ?? []) {
    const grupo = lotesPorProducto.get(lote.producto_id) ?? [];
    grupo.push(lote);
    lotesPorProducto.set(lote.producto_id, grupo);
  }
  const encabezados = [
    "Producto", "Marca", "Categoría", "Presentación", "Contenido", "Cajas",
    "Unidades por caja", "Caducidad", "Fecha de compra", "Lugar de compra",
    "Stock total", "Stock mínimo", "Precio unitario MXN", "Notas",
  ];
  const filas = productos.flatMap((producto) => {
    const lotes = lotesPorProducto.get(producto.id) ?? [];
    const filasLotes = lotes.length ? lotes : [null];
    return filasLotes.map((lote) => [
      producto.nombre,
      producto.marca,
      producto.categoria,
      producto.presentacion,
      producto.contenido,
      lote?.cantidad,
      lote?.unidades_por_caja,
      lote?.fecha_caducidad,
      lote?.fecha_compra,
      lote?.lugar_compra,
      producto.stock_total,
      producto.stock_minimo,
      producto.precio,
      producto.notas,
    ]);
  });
  const csv = `\uFEFF${[encabezados, ...filas].map((fila) => fila.map(celdaCSV).join(",")).join("\r\n")}`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="arciniega-inventario.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}

function celdaCSV(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined) return "";
  let texto = String(valor);
  if (/^[=+\-@]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replaceAll('"', '""')}"`;
}
