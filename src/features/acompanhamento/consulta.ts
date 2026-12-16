import "server-only";
import { acessoAoQuadro } from "@/lib/permissoes";
import { createClient } from "@/lib/supabase/server";
import type { Ordem } from "./quadro";

type Banco = Awaited<ReturnType<typeof createClient>>;
type Acesso = NonNullable<ReturnType<typeof acessoAoQuadro>>;
type Registro = Ordem & { arte_path?: string | null };

export async function verificarAcesso(banco: Banco) {
  const { data: { user }, error } = await banco.auth.getUser();
  if (!user) return { falha: error && (error.status ?? 0) >= 500 ? "consulta" : "acesso" } as const;
  const perfil = await banco.from("perfis").select("papel, ativo").eq("id", user.id).maybeSingle();
  if (perfil.error) return { falha: erroDeConsulta(perfil.error.code) };
  const acesso = perfil.data && acessoAoQuadro(perfil.data.papel, perfil.data.ativo);
  return acesso ? { acesso } : { falha: "acesso" as const };
}

function erroDeConsulta(codigo: string) {
  return codigo === "42501" || codigo === "PGRST301" ? "acesso" : "consulta";
}

function campos(acesso: Acesso, comEtapas: boolean, fichaCompleta: boolean) {
  const camposOS = ["id", "numero", "clientes(nome)", "situacao", "prazo_entrega", "criado_em", "observacoes"];
  if (fichaCompleta) camposOS.push("descricao", "entrega");
  if (acesso.comercial) {
    camposOS.push("valor_total", "forma_pagamento", "situacao_pagamento");
    if (fichaCompleta) camposOS.push("valor_recebido");
  }
  if (acesso.arte) camposOS.push("arte_path");
  const etapas = comEtapas ? ", etapas_item(etapa, situacao, quantidade_autorizada, quantidade_concluida)" : "";
  camposOS.push(`itens_os(id, quantidade, cores(nome, amostra), tecidos(nome), golas(nome),
    mangas(nome), tipos_estampa(nome), modelos(nome), tamanhos(nome)${etapas})`);
  return camposOS.join(",");
}

export async function consultarQuadro() {
  const banco = await createClient();
  const { acesso, falha } = await verificarAcesso(banco);
  if (!acesso) return { falha };

  // As migrações iniciais não possuem a relação de etapas nem os campos
  // complementares da ficha. Nunca confundir negação de acesso com ausência.
  let comEtapas = true;
  let fichaCompleta = true;
  const ordens: Ordem[] = [];
  const limite = 500;
  let ultimoId: string | undefined;
  while (true) {
    const consulta = banco.from("ordens_servico")
      .select(campos(acesso, comEtapas, fichaCompleta))
      .order("id").limit(limite);
    if (ultimoId) consulta.gt("id", ultimoId);
    const { data, error } = await consulta.overrideTypes<Registro[], { merge: false }>();
    if (error) {
      if (comEtapas && error.code === "PGRST200" && error.message.includes("etapas_item")) {
        comEtapas = false;
        continue;
      }
      if (fichaCompleta && error.code === "42703" && /descricao|entrega|valor_recebido/.test(error.message)) {
        fichaCompleta = false;
        continue;
      }
      return { falha: erroDeConsulta(error.code) };
    }
    for (const { arte_path, ...ordem } of data) {
      const aberta = ordem.situacao !== "entregue" && ordem.situacao !== "cancelada";
      const podeEditar = aberta && (acesso.administrador || (acesso.comercial && ordem.situacao === "pedido"));
      ordens.push({ ...ordem, podeEditar, temArte: acesso.arte ? Boolean(arte_path) : undefined });
    }
    if (data.length < limite) break;
    ultimoId = data[data.length - 1].id;
  }
  return { ordens };
}
