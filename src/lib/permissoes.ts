export type Perfil = "Administrador" | "Atendente" | "Cortador" | "Operador de sublimação" | "Confecção";

export const perfisPorPapel: Record<string, Perfil> = {
  administrador: "Administrador",
  atendente: "Atendente",
  cortador: "Cortador",
  sublimacao: "Operador de sublimação",
  confeccao: "Confecção",
};

export function acessoAoQuadro(papel: string, ativo: boolean) {
  if (!ativo || !Object.hasOwn(perfisPorPapel, papel)) return null;
  const perfil = perfisPorPapel[papel];
  if (!podeAcessarRota(perfil, "/acompanhamento")) return null;
  const comercial = podeAcessarRota(perfil, "/atendimento/pedidos");
  return {
    comercial,
    arte: comercial || perfil === "Operador de sublimação",
    administrador: perfil === "Administrador",
  };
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
