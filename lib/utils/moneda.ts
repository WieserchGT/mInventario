const formatoMoneda = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function formatearMoneda(valor: number): string {
  return formatoMoneda.format(valor);
}
