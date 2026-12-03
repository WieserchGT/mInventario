"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserOrNull } from "@/lib/supabase/session";

export async function guardarLote(productoId: string, formData: FormData): Promise<never> {
  const cantidad = Number(formData.get("cantidad"));
  const unidadesRaw = String(formData.get("unidades_por_caja") ?? "").trim();
  const unidades = unidadesRaw ? Number(unidadesRaw) : null;
  const fechaCaducidad = String(formData.get("fecha_caducidad") ?? "");
  const fechaCompraRaw = String(formData.get("fecha_compra") ?? "").trim();
  const fechaCompra = fechaCompraRaw || null;
  const loteId = String(formData.get("lote_id") ?? "").trim() || null;
  const lugarCompra = String(formData.get("lugar_compra") ?? "").trim() || null;

  if (!Number.isInteger(cantidad) || cantidad < 0) {
    redirect(`/productos/${productoId}?fallo=lote-cantidad`);
  }
  if (unidades !== null && (!Number.isInteger(unidades) || unidades < 1)) {
    redirect(`/productos/${productoId}?fallo=lote-unidades`);
  }
  if (!esFecha(fechaCaducidad) || (fechaCompra && !esFecha(fechaCompra))) {
    redirect(`/productos/${productoId}?fallo=lote-fecha`);
  }

  const supabase = await createClient();
  if (!(await getUserOrNull(supabase))) redirect("/login");

  const { error } = await supabase.rpc("guardar_lote", {
    p_producto_id: productoId,
    p_lote_id: loteId,
    p_cantidad: cantidad,
    p_unidades_por_caja: unidades,
    p_fecha_caducidad: fechaCaducidad,
    p_fecha_compra: fechaCompra,
    p_lugar_compra: lugarCompra,
  });

  if (error) {
    console.error("No se pudo guardar el lote.", error);
    redirect(`/productos/${productoId}?fallo=lote`);
  }

  actualizarVistas(productoId);
  redirect(`/productos/${productoId}?aviso=lote-guardado`);
}

export async function eliminarLote(
  productoId: string,
  loteId: string,
): Promise<never> {
  const supabase = await createClient();
  if (!(await getUserOrNull(supabase))) redirect("/login");

  const { error } = await supabase.rpc("eliminar_lote", { p_lote_id: loteId });
  if (error) {
    console.error("No se pudo eliminar el lote.", error);
    redirect(`/productos/${productoId}?fallo=lote-eliminar`);
  }

  actualizarVistas(productoId);
  redirect(`/productos/${productoId}?aviso=lote-eliminado`);
}

export async function ajustarLote(
  loteId: string,
  delta: -1 | 1,
  productoId: string,
  vista: "detalle" | "caducidad",
): Promise<never> {
  const supabase = await createClient();
  if (!(await getUserOrNull(supabase))) redirect("/login");

  const { error } = await supabase.rpc("ajustar_lote", {
    p_lote_id: loteId,
    p_delta: delta,
  });
  if (error) {
    console.error("No se pudo ajustar el lote.", error);
    const destino = vista === "caducidad" ? "/caducidad" : `/productos/${productoId}`;
    redirect(`${destino}?fallo=${delta < 0 ? "lote-vacio" : "lote-ajuste"}`);
  }

  actualizarVistas(productoId);
  redirect(
    vista === "caducidad"
      ? "/caducidad?aviso=lote-ajustado"
      : `/productos/${productoId}?aviso=lote-ajustado`,
  );
}

export async function consumirProducto(
  productoId: string,
): Promise<never> {
  const supabase = await createClient();
  if (!(await getUserOrNull(supabase))) redirect("/login");

  const { error } = await supabase.rpc("consumir_producto", {
    producto_id: productoId,
    cantidad: 1,
  });
  if (error) {
    console.error("No se pudo consumir el producto con FEFO.", error);
    redirect(`/productos/${productoId}?fallo=consumo`);
  }

  actualizarVistas(productoId);
  redirect(`/productos/${productoId}?aviso=producto-consumido`);
}

function actualizarVistas(productoId: string) {
  revalidatePath("/");
  revalidatePath("/productos");
  revalidatePath("/caducidad");
  revalidatePath("/compras");
  revalidatePath("/movimientos");
  revalidatePath(`/productos/${productoId}`);
}

function esFecha(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}
