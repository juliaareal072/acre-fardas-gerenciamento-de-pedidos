export type Perfil = "Administrador" | "Atendente" | "Cortador" | "Operador de sublimação" | "Confecção";

export function rotaInicialPorPerfil(papel: string) {
  return papel === "administrador" ? "/painel" : "/acompanhamento";
}

const rotasPorPerfil: Record<Exclude<Perfil, "Administrador">, string[]> = {
  Atendente: ["/acompanhamento", "/atendimento/clientes", "/atendimento/pedidos"],
  Cortador: ["/acompanhamento", "/corte"],
  "Operador de sublimação": ["/acompanhamento", "/sublimacao"],
  Confecção: ["/acompanhamento", "/confeccao"],
};

export function podeAcessarRota(perfil: string, rota: string) {
  if (perfil === "Administrador") return true;
  return rotasPorPerfil[perfil as Exclude<Perfil, "Administrador">]?.some(
    (permitida) => rota === permitida || rota.startsWith(`${permitida}/`),
  ) ?? false;
}
