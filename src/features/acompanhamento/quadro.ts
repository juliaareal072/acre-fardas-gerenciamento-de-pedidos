export const etapas = {
  atendimento: "Atendimento",
  corte: "Corte",
  confeccao: "Confecção",
  personalizacao: "Personalização",
  conferencia: "Conferência",
  entrega: "Entrega",
};

export const situacoes = {
  pedido: "Pedido",
  formalizada: "Formalizada",
  em_producao: "Em produção",
  producao_concluida: "Produção concluída",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

export type Etapa = keyof typeof etapas;
export type FiltroEtapa = Etapa | "finalizado" | "";
type Cor = { nome: string; amostra: string };
type Andamento = {
  etapa: string;
  situacao: string;
  quantidade_autorizada: number;
  quantidade_concluida: number;
};

export type Item = {
  id: string;
  quantidade: number;
  cores: Cor | null;
  etapas_item?: Andamento[];
  tecidos: { nome: string } | null;
  golas: { nome: string } | null;
  mangas: { nome: string } | null;
  tipos_estampa: { nome: string } | null;
  modelos: { nome: string } | null;
  tamanhos: { nome: string } | null;
};

export type Ordem = {
  id: string;
  numero: string;
  clientes: { nome: string } | null;
  prazo_entrega: string | null;
  criado_em: string;
  situacao: keyof typeof situacoes;
  observacoes: string | null;
  descricao?: string | null;
  entrega?: string | null;
  valor_recebido?: number | null;
  itens_os: Item[];
  valor_total?: number | null;
  forma_pagamento?: string | null;
  situacao_pagamento?: string;
  temArte?: boolean;
  podeEditar?: boolean;
};

export function filtroDaRota(slug: string): FiltroEtapa {
  if (slug === "pronta") return "entrega";
  if (slug === "entregue" || slug === "finalizado") return "finalizado";
  return Object.hasOwn(etapas, slug) ? slug as Etapa : "";
}

export function hojeNoAcre(agora = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Rio_Branco" }).format(agora);
}

export function diasAtePrazo(prazo: string | null, hoje: string) {
  if (!prazo) return null;
  return (Date.parse(prazo) - Date.parse(hoje)) / 86_400_000;
}

export function numeroOS(numero: string) {
  return /^OS\b/i.test(numero) ? numero : `OS ${numero}`;
}

export type Grupo = { quantidade: number; cores: Cor[] };

// Somente saldos liberados exprimem peças na etapa. Um roteiro, sozinho,
// não informa posição; inconsistências não devem inflar os contadores.
export function distribuir(os: Ordem) {
  const grupos = new Map<Etapa, Grupo>();
  const finalizada = os.situacao === "entregue" || os.situacao === "cancelada";
  let incompleta = !os.itens_os.length;
  if (!finalizada) {
    for (const item of os.itens_os) {
      const saldos = new Map<Etapa, number>();
      let total = 0;
      let consistente = true;
      for (const registro of item.etapas_item ?? []) {
        if (!["liberado", "em_andamento"].includes(registro.situacao)) continue;
        const etapa = filtroDaRota(registro.etapa);
        const saldo = registro.quantidade_autorizada - registro.quantidade_concluida;
        if (!Number.isInteger(registro.quantidade_autorizada) || !Number.isInteger(registro.quantidade_concluida)
          || saldo < 0 || registro.quantidade_concluida < 0 || registro.quantidade_autorizada > item.quantidade) {
          consistente = false;
          break;
        }
        total += saldo;
        if (!saldo) continue;
        if (!etapa || etapa === "finalizado") {
          incompleta = true;
          continue;
        }
        if (saldos.has(etapa)) consistente = false;
        saldos.set(etapa, saldo);
      }
      if (total !== item.quantidade) incompleta = true;
      if (!consistente || total > item.quantidade) {
        incompleta = true;
        continue;
      }
      for (const [etapa, saldo] of saldos) {
        const grupo = grupos.get(etapa) ?? { quantidade: 0, cores: [] };
        grupo.quantidade += saldo;
        const cor = item.cores;
        if (cor && !grupo.cores.some((outra) => outra.nome === cor.nome)) grupo.cores.push(cor);
        grupos.set(etapa, grupo);
      }
    }
  }
  return { os, grupos, incompleta, finalizada };
}

export type Distribuicao = ReturnType<typeof distribuir>;
export type Filtros = { busca: string; etapa: FiltroEtapa; prazo: string; ordem: string };

export function consultar(dados: Distribuicao[], filtros: Filtros, hoje: string) {
  const busca = filtros.busca.trim().toLocaleLowerCase("pt-BR");
  return dados.filter(({ os, grupos, finalizada }) => {
    if (finalizada !== (filtros.etapa === "finalizado")) return false;
    if (filtros.etapa && filtros.etapa !== "finalizado" && !grupos.has(filtros.etapa)) return false;
    const texto = [numeroOS(os.numero), os.clientes?.nome, os.descricao, os.observacoes].join(" ");
    if (!texto.toLocaleLowerCase("pt-BR").includes(busca)) return false;
    const dias = diasAtePrazo(os.prazo_entrega, hoje);
    if (filtros.prazo === "hoje") return dias === 0;
    if (filtros.prazo === "atrasados") return !finalizada && dias !== null && dias < 0;
    if (filtros.prazo === "proximos") return dias !== null && dias >= 0 && dias <= 7;
    return true;
  }).sort(({ os: a }, { os: b }) => {
    if (filtros.ordem === "cliente") {
      return (a.clientes?.nome ?? "").localeCompare(b.clientes?.nome ?? "", "pt-BR");
    }
    if (filtros.ordem === "prazo") {
      return (a.prazo_entrega ?? "9999-12-31").localeCompare(b.prazo_entrega ?? "9999-12-31");
    }
    return Date.parse(b.criado_em) - Date.parse(a.criado_em);
  });
}
