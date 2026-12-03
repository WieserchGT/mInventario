"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserOrNull } from "@/lib/supabase/session";
import { CATEGORIAS_PRODUCTO } from "@/lib/productos/types";
import { prepararImagenProducto } from "@/lib/productos/image-processing";

export type EstadoFormularioProducto = {
  error?: string;
};

type DatosProducto = {
  nombre: string;
  marca: string | null;
  categoria: string;
  presentacion: string;
  contenido: string | null;
  precio: number | null;
  stock_minimo: number;
  notas: string | null;
};

export async function guardarProducto(
  _estado: EstadoFormularioProducto,
  formData: FormData,
): Promise<EstadoFormularioProducto> {
  const datos = validarProducto(formData);
  if ("error" in datos) return { error: datos.error };

  const errorLote = validarLoteInicial(formData);
  if (errorLote) return { error: errorLote };

  const supabase = await createClient();
  const usuario = await getUserOrNull(supabase);
  if (!usuario) redirect("/login");

  const archivo = obtenerArchivo(formData.get("imagen"));
  let imagen: Buffer | null = null;
  if (archivo) {
    try {
      imagen = await prepararImagenProducto(archivo);
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "No se pudo procesar la imagen.",
      };
    }
  }

  const productoId = String(formData.get("producto_id") ?? "").trim();
  const eliminandoImagen = formData.get("eliminar_imagen") === "true";
  const productoExistente = productoId
    ? await obtenerRutaImagen(supabase, productoId)
    : { error: null, imagenPath: null };
  if (productoExistente.error) return { error: productoExistente.error };

  let imagenPathNueva: string | null = null;
  if (imagen) {
    imagenPathNueva = `${usuario.id}/${randomUUID()}.webp`;
    const { error } = await supabase.storage
      .from("productos")
      .upload(imagenPathNueva, imagen, { contentType: "image/webp", upsert: false });
    if (error) {
      console.error("No se pudo subir la imagen del producto.", error);
      return { error: "No se pudo guardar la imagen. Inténtalo de nuevo." };
    }
  }

  const imagenPath = imagenPathNueva ?? (eliminandoImagen ? null : productoExistente.imagenPath);

  if (productoId) {
    const { data: actualizado, error } = await supabase
      .from("productos")
      .update({ ...datos, imagen_path: imagenPath })
      .eq("id", productoId)
      .select("id")
      .maybeSingle();

    if (error || !actualizado) {
      await limpiarImagenSubida(supabase, imagenPathNueva);
      if (error) console.error("No se pudo actualizar el producto.", error);
      return { error: "No se pudo actualizar el producto. Revisa los datos e inténtalo otra vez." };
    }

    const errorLoteNuevo = await crearLoteInicial(supabase, formData, productoId);
    if (errorLoteNuevo) {
      return {
        error: `El producto se actualizó, pero no se pudo añadir el lote: ${errorLoteNuevo}`,
      };
    }

    if (
      productoExistente.imagenPath &&
      productoExistente.imagenPath !== imagenPath &&
      !(await eliminarImagen(supabase, productoExistente.imagenPath))
    ) {
      return {
        error: "El producto se guardó, pero no se pudo eliminar la imagen anterior del almacenamiento.",
      };
    }

    revalidatePath("/");
    revalidatePath("/productos");
    revalidatePath(`/productos/${productoId}`);
    redirect(`/productos/${productoId}?aviso=producto-actualizado`);
  }

  const { data: creado, error } = await supabase
    .from("productos")
    .insert({ ...datos, user_id: usuario.id, imagen_path: imagenPath })
    .select("id")
    .single();

  if (error) {
    await limpiarImagenSubida(supabase, imagenPathNueva);
    console.error("No se pudo crear el producto.", error);
    return { error: "No se pudo guardar el producto. Revisa los datos e inténtalo otra vez." };
  }

  const errorLoteNuevo = await crearLoteInicial(supabase, formData, creado.id);
  if (errorLoteNuevo) {
    const { error: borrarProductoError } = await supabase
      .from("productos")
      .delete()
      .eq("id", creado.id);
    if (borrarProductoError) {
      console.error("No se pudo revertir un producto tras fallar su lote inicial.", borrarProductoError);
    }
    await limpiarImagenSubida(supabase, imagenPathNueva);
    return { error: `No se pudo crear el lote inicial: ${errorLoteNuevo}` };
  }

  revalidatePath("/");
  revalidatePath("/productos");
  redirect("/productos?aviso=producto-creado");
}

export async function eliminarProducto(id: string): Promise<never> {
  const supabase = await createClient();
  const usuario = await getUserOrNull(supabase);
  if (!usuario) redirect("/login");

  const producto = await obtenerRutaImagen(supabase, id);
  if (producto.error) redirect(`/productos?fallo=eliminar`);

  if (producto.imagenPath && !(await eliminarImagen(supabase, producto.imagenPath))) {
    redirect(`/productos?fallo=imagen`);
  }

  const { error } = await supabase.from("productos").delete().eq("id", id);
  if (error) {
    console.error("No se pudo eliminar el producto.", error);
    redirect(`/productos?fallo=eliminar`);
  }

  revalidatePath("/");
  revalidatePath("/productos");
  redirect("/productos?aviso=producto-eliminado");
}

export async function duplicarProducto(id: string): Promise<never> {
  const supabase = await createClient();
  const usuario = await getUserOrNull(supabase);
  if (!usuario) redirect("/login");

  const { data: producto, error: errorProducto } = await supabase
    .from("productos")
    .select("nombre,marca,categoria,presentacion,contenido,imagen_path,precio,stock_minimo,notas")
    .eq("id", id)
    .maybeSingle();

  if (errorProducto || !producto) {
    if (errorProducto) console.error("No se pudo leer el producto para duplicarlo.", errorProducto);
    redirect("/productos?fallo=duplicar");
  }

  const copiaId = randomUUID();
  let imagenPath = producto.imagen_path;
  let rutaImagenCopiada: string | null = null;
  if (imagenPath) {
    rutaImagenCopiada = `${usuario.id}/${randomUUID()}.webp`;
    const { error } = await supabase.storage.from("productos").copy(imagenPath, rutaImagenCopiada);
    if (error) {
      console.error("No se pudo copiar la imagen al duplicar el producto.", error);
      redirect("/productos?fallo=duplicar");
    }
    imagenPath = rutaImagenCopiada;
  }

  const { error } = await supabase.from("productos").insert({
    id: copiaId,
    ...producto,
    nombre: `${producto.nombre} (copia)`,
    user_id: usuario.id,
    imagen_path: imagenPath,
  });

  if (error) {
    await limpiarImagenSubida(supabase, rutaImagenCopiada);
    console.error("No se pudo duplicar el producto.", error);
    redirect("/productos?fallo=duplicar");
  }

  revalidatePath("/");
  revalidatePath("/productos");
  redirect(`/productos/${copiaId}?aviso=producto-duplicado`);
}

function validarProducto(
  formData: FormData,
): DatosProducto | { error: string } {
  const nombre = texto(formData, "nombre");
  const categoria = texto(formData, "categoria");
  const marca = textoOpcional(formData, "marca");
  const presentacion = texto(formData, "presentacion") || "Sin especificar";
  const contenido = textoOpcional(formData, "contenido");
  const notas = textoOpcional(formData, "notas");
  const precioTexto = texto(formData, "precio");
  const stockTexto = texto(formData, "stock_minimo") || "1";
  const precio = precioTexto ? Number(precioTexto) : null;
  const stockMinimo = Number(stockTexto);

  if (!nombre || nombre.length > 120) {
    return { error: "El nombre es obligatorio y no debe exceder 120 caracteres." };
  }
  if (!CATEGORIAS_PRODUCTO.includes(categoria as (typeof CATEGORIAS_PRODUCTO)[number])) {
    return { error: "Selecciona una categoría válida." };
  }
  if (!Number.isInteger(stockMinimo) || stockMinimo < 0) {
    return { error: "El stock mínimo debe ser un número entero igual o mayor que cero." };
  }
  if (precio !== null && (!Number.isFinite(precio) || precio < 0 || precio > 9999999999.99)) {
    return { error: "El precio debe ser un importe válido en pesos mexicanos." };
  }

  return {
    nombre,
    marca,
    categoria,
    presentacion,
    contenido,
    precio,
    stock_minimo: stockMinimo,
    notas,
  };
}

function validarLoteInicial(formData: FormData): string | null {
  const cantidad = texto(formData, "cantidad_lote");
  if (!cantidad) return null;

  const cantidadNumero = Number(cantidad);
  if (!Number.isInteger(cantidadNumero) || cantidadNumero < 1) {
    return "La cantidad del lote debe ser un número entero mayor que cero.";
  }

  const caducidad = texto(formData, "fecha_caducidad");
  if (!esFechaValida(caducidad)) {
    return "Indica una fecha de caducidad válida para el lote inicial.";
  }
  return null;
}

async function crearLoteInicial(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData,
  productoId: string,
): Promise<string | null> {
  const cantidad = texto(formData, "cantidad_lote");
  if (!cantidad) return null;

  const { error } = await supabase.rpc("guardar_lote", {
    p_producto_id: productoId,
    p_lote_id: null,
    p_cantidad: Number(cantidad),
    p_unidades_por_caja: null,
    p_fecha_caducidad: texto(formData, "fecha_caducidad"),
    p_fecha_compra: null,
    p_lugar_compra: textoOpcional(formData, "lugar_compra"),
  });

  if (error) {
    console.error("No se pudo crear el lote inicial.", error);
    return "No se pudo guardar el lote. Comprueba que la migración de lotes esté aplicada en este proyecto de Supabase; si ya está aplicada, revisa los registros del servidor.";
  }
  return null;
}

async function obtenerRutaImagen(
  supabase: Awaited<ReturnType<typeof createClient>>,
  id: string,
): Promise<{ imagenPath: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from("productos")
    .select("imagen_path")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("No se pudo consultar la imagen asociada al producto.", error);
    return { imagenPath: null, error: "No se encontró el producto solicitado." };
  }
  return { imagenPath: data.imagen_path, error: null };
}

async function eliminarImagen(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string,
): Promise<boolean> {
  const { error } = await supabase.storage.from("productos").remove([path]);
  if (error) {
    console.error("No se pudo eliminar la imagen del almacenamiento.", error);
    return false;
  }
  return true;
}

async function limpiarImagenSubida(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string | null,
) {
  if (path && !(await eliminarImagen(supabase, path))) {
    console.error("Se requiere limpiar manualmente una imagen que quedó sin producto.", path);
  }
}

function obtenerArchivo(value: FormDataEntryValue | null): File | null {
  if (!value || typeof value === "string" || value.size === 0) return null;
  return value;
}

function texto(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function textoOpcional(formData: FormData, key: string): string | null {
  return texto(formData, key) || null;
}

function esFechaValida(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
