export function formatarMoeda(valor: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor || 0);
}

export function formatarData(valor: string) {
  return valor ? new Intl.DateTimeFormat("pt-BR").format(new Date(`${valor}T12:00:00`)) : "—";
}
