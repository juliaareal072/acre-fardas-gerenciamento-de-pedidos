"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validarItensParaFormalizacao } from "./domain";

export async function formalizarOrdemServico(osId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("formalizar_os", { p_os_id: osId });

  if (error) return { ok: false, mensagem: error.message };

  revalidatePath("/atendimento/pedidos");
  revalidatePath(`/atendimento/pedidos/${osId}`);
  return { ok: true, mensagem: "Ordem de serviço formalizada." };
}

export async function cancelarOrdemServico(osId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancelar_os", { p_os_id: osId });

  if (error) return { ok: false, mensagem: error.message };

  revalidatePath("/atendimento/pedidos");
  revalidatePath(`/atendimento/pedidos/${osId}`);
  return { ok: true, mensagem: "Pedido cancelado; o registro foi preservado." };
}

export async function criarOrdemServico(formData: FormData) {
  const supabase = await createClient();
  const clienteId = String(formData.get("clienteId") ?? "").trim();
  const prazoEntrega = String(formData.get("prazoEntrega") ?? "").trim();
  const observacoes = String(formData.get("observacoes") ?? "").trim();
  const valorTotalRaw = String(formData.get("valorTotal") ?? "").trim();
  const formaPagamento = String(formData.get("formaPagamento") ?? "").trim();
  const situacaoPagamento = String(formData.get("situacaoPagamento") ?? "pendente").trim();

  const itens = [{
    tecidoId: String(formData.get("tecidoId") ?? "").trim(),
    corId: String(formData.get("corId") ?? "").trim(),
    golaId: String(formData.get("golaId") ?? "").trim(),
    mangaId: String(formData.get("mangaId") ?? "").trim(),
    tipoEstampaId: String(formData.get("tipoEstampaId") ?? "").trim(),
    modeloId: String(formData.get("modeloId") ?? "").trim(),
    tamanhoId: String(formData.get("tamanhoId") ?? "").trim(),
    quantidade: Number(formData.get("quantidade") ?? 0),
  }];

  if (!clienteId || !prazoEntrega || !validarItensParaFormalizacao(itens)) {
    redirect("/atendimento/pedidos/novo?erro=campos");
  }

  const valorTotal = valorTotalRaw ? Number(valorTotalRaw) : null;
  if (valorTotal !== null && (!Number.isFinite(valorTotal) || valorTotal < 0)) {
    redirect("/atendimento/pedidos/novo?erro=valor");
  }

  const numero = `OS-${Date.now().toString().slice(-8)}`;
  const { data: os, error: erroOs } = await supabase
    .from("ordens_servico")
    .insert({
      numero,
      cliente_id: clienteId,
      situacao: "pedido",
      prazo_entrega: prazoEntrega,
      observacoes: observacoes || null,
      caracteristicas_gerais: {},
      valor_total: valorTotal,
      forma_pagamento: formaPagamento || null,
      situacao_pagamento: situacaoPagamento,
    })
    .select("id")
    .single();

  if (erroOs || !os) redirect("/atendimento/pedidos/novo?erro=banco");

  const item = itens[0];
  const { error: erroItem } = await supabase.from("itens_os").insert({
    os_id: os.id,
    tecido_id: item.tecidoId,
    cor_id: item.corId,
    gola_id: item.golaId,
    manga_id: item.mangaId,
    tipo_estampa_id: item.tipoEstampaId,
    modelo_id: item.modeloId,
    tamanho_id: item.tamanhoId,
    quantidade: item.quantidade,
  });

  if (erroItem) {
    await supabase.from("ordens_servico").delete().eq("id", os.id);
    redirect("/atendimento/pedidos/novo?erro=item");
  }

  revalidatePath("/atendimento/pedidos");
  redirect(`/atendimento/pedidos/${os.id}`);
}
