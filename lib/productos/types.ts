export type EstadoCaducidad = "verde" | "amarillo" | "naranja" | "vencido" | null;

export type ProductoResumen = {
  id: string;
  user_id: string;
  nombre: string;
  marca: string | null;
  categoria: string;
  presentacion: string;
  contenido: string | null;
  imagen_path: string | null;
  imagen_url: string | null;
  precio: number | null;
  stock_minimo: number;
  notas: string | null;
  creado_en: string;
  stock_total: number;
  caducidad_proxima: string | null;
  estado_caducidad: EstadoCaducidad;
};

export type LoteProducto = {
  id: string;
  cantidad: number;
  unidades_por_caja: number | null;
  fecha_caducidad: string;
  fecha_compra: string | null;
  lugar_compra: string | null;
  creado_en: string;
};

export type ProductoDetalle = ProductoResumen & {
  lotes: LoteProducto[];
};

export type LoteConProducto = LoteProducto & {
  producto_id: string;
  producto_nombre: string;
  producto_marca: string | null;
};

export type MovimientoInventario = {
  id: string;
  lote_id: string | null;
  producto_id: string;
  tipo: "entrada" | "salida" | "ajuste";
  cantidad: number;
  fecha: string;
  nota: string | null;
  producto_nombre: string;
  lote_fecha_caducidad: string | null;
};

export type EstadisticasInventario = {
  productos: number;
  cajas: number;
  caducan30: number;
  caducan90: number;
  stockBajo: number;
  valor: number;
};

export const CATEGORIAS_PRODUCTO = [
  "Gotas oftálmicas",
  "Pastillas",
  "Jarabe",
  "Pomada",
  "Otro",
] as const;
