"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validarItensParaFormalizacao } from "./domain";
import { formatosDeArtePermitidos, limiteArteEmMegabytes } from "@/lib/config";

function extensaoArte(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mime = file.type.toLowerCase();
  const mimeValido = (ext === "png" && mime === "image/png") || (ext === "jpg" && ["image/jpeg", "image/jpg"].includes(mime)) || (ext === "pdf" && mime === "application/pdf");
  return formatosDeArtePermitidos.includes(ext as (typeof formatosDeArtePermitidos)[number]) && mimeValido && file.size <= limiteArteEmMegabytes * 1024 * 1024;
}

export async function substituirArteOrdemServico(osId: string, _estado: { ok: boolean; mensagem: string } | null, formData: FormData) {
  const supabase = await createClient();
  const file = formData.get("arte");
  if (!(file instanceof File) || file.size === 0) return { ok: false, mensagem: "Selecione um arquivo de arte." };
  if (!extensaoArte(file)) return { ok: false, mensagem: "Use PNG, JPG ou PDF de até 20 MB." };
  const { data: os, error: osError } = await supabase.from("ordens_servico").select("situacao,arte_path").eq("id", osId).single();
  if (osError || !os || os.situacao !== "pedido") return { ok: false, mensagem: "A arte só pode ser anexada ou substituída antes da formalização." };
  const path = `${osId}/${crypto.randomUUID()}.${file.name.split(".").pop()!.toLowerCase()}`;
  const { error: uploadError } = await supabase.storage.from("artes-os").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) return { ok: false, mensagem: uploadError.message };
  const { error } = await supabase.from("ordens_servico").update({ arte_path: path }).eq("id", osId).eq("situacao", "pedido");
  if (error) {
    await supabase.storage.from("artes-os").remove([path]);
    return { ok: false, mensagem: error.message };
  }
  if (os.arte_path) await supabase.storage.from("artes-os").remove([os.arte_path]);
  revalidatePath(`/atendimento/pedidos/${osId}`);
  return { ok: true, mensagem: "Arte anexada." };
}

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

export async function criarOrdemServico(_estado: { ok: boolean; mensagem: string } | null, formData: FormData) {
  const supabase = await createClient();
  const clienteId = String(formData.get("clienteId") ?? "").trim();
  const prazoEntrega = String(formData.get("prazoEntrega") ?? "").trim();
  const observacoes = String(formData.get("observacoes") ?? "").trim();
  const valorTotalRaw = String(formData.get("valorTotal") ?? "").trim();
  const formaPagamento = String(formData.get("formaPagamento") ?? "").trim();
  const situacaoPagamento = String(formData.get("situacaoPagamento") ?? "pendente").trim();

  const itensRaw = String(formData.get("itens") ?? "[]");
  const arte = formData.get("arte");
  if (arte instanceof File && arte.size > 0 && !extensaoArte(arte)) return { ok: false, mensagem: "Use PNG, JPG ou PDF de até 20 MB." };
  let itens: Array<{tecidoId:string;corId:string;golaId:string;mangaId:string;tipoEstampaId:string;modeloId:string;tamanhoId:string;quantidade:number}>;
  try { itens = JSON.parse(itensRaw); } catch { itens = []; }

  if (!clienteId || !prazoEntrega || !validarItensParaFormalizacao(itens)) {
    return { ok: false, mensagem: "Preencha cliente, prazo e todas as especificações e quantidades dos itens." };
  }

  const valorTotal = valorTotalRaw ? Number(valorTotalRaw) : null;
  if (valorTotal !== null && (!Number.isFinite(valorTotal) || valorTotal < 0)) {
    return { ok: false, mensagem: "Informe um valor total válido." };
  }

  let padrao: Record<string, string>;
  try {
    padrao = JSON.parse(String(formData.get("padrao") ?? "{}"));
    if (!padrao || typeof padrao !== "object" || Array.isArray(padrao)) throw new Error();
  } catch {
    return { ok: false, mensagem: "As especificações padrão são inválidas." };
  }

  const { data: osId, error } = await supabase.rpc("criar_os", {
    p_cliente_id: clienteId,
    p_prazo_entrega: prazoEntrega,
    p_observacoes: observacoes || null,
    p_caracteristicas_gerais: padrao,
    p_valor_total: valorTotal,
    p_forma_pagamento: formaPagamento || null,
    p_situacao_pagamento: situacaoPagamento,
    p_itens: itens,
    p_descricao: String(formData.get("descricao") ?? "").trim() || null,
    p_entrega: String(formData.get("entrega") ?? "envio"),
  });
  if (error || !osId) return { ok: false, mensagem: error?.message ?? "Não foi possível criar o pedido." };

  if (arte instanceof File && arte.size > 0) {
    const path = `${osId}/${crypto.randomUUID()}.${arte.name.split(".").pop()!.toLowerCase()}`;
    const { error: uploadError } = await supabase.storage.from("artes-os").upload(path, arte, { contentType: arte.type, upsert: false });
    if (uploadError) return { ok: false, mensagem: `OS criada, mas a arte não foi anexada: ${uploadError.message}` };
    const { error: pathError } = await supabase.from("ordens_servico").update({ arte_path: path }).eq("id", osId);
    if (pathError) return { ok: false, mensagem: `OS criada, mas não foi possível registrar o caminho da arte: ${pathError.message}` };
  }

  revalidatePath("/atendimento/pedidos");
  redirect(`/atendimento/pedidos/${osId}`);
}
