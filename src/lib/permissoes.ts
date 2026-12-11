export type Perfil = "Administrador" | "Atendente" | "Cortador" | "Operador de sublimação" | "Confecção";

const rotasPorPerfil: Record<Exclude<Perfil, "Administrador">, string[]> = {
  Atendente: ["/acompanhamento", "/atendimento/clientes", "/atendimento/pedidos"],
  Cortador: ["/acompanhamento", "/corte"],
  "Operador de sublimação": ["/acompanhamento", "/sublimacao"],
  Confecção: ["/acompanhamento", "/confeccao"],
};

const rotasLegadas: Record<string, string> = {
  "#dashboard": "/painel",
  "#quadro": "/atendimento/pedidos",
  "#clientes": "/atendimento/clientes",
  "#usuarios": "/administracao/usuarios",
  "#apontamentos": "/acompanhamento/apontamentos",
};

export function rotaDeNavegacao(href: string) {
  const [chave, filtro] = href.split("#")[1]?.split("/") ?? [];
  if (chave === "quadro") return filtro ? `/acompanhamento/${filtro}` : "/acompanhamento";
  if (chave && rotasLegadas[`#${chave}`]) return rotasLegadas[`#${chave}`];
  return href;
}

export function podeAcessarRota(perfil: string, href: string) {
  const rota = rotaDeNavegacao(href);
  if (perfil === "Administrador") return true;
  return rotasPorPerfil[perfil as Exclude<Perfil, "Administrador">]?.some(
    (permitida) => rota === permitida || rota.startsWith(`${permitida}/`),
  ) ?? false;
}
