"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function persistirCliente(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const documento = String(formData.get("documento") ?? "").trim();
  const endereco = String(formData.get("endereco") ?? "").trim();
  const bairro = String(formData.get("bairro") ?? "").trim();

  if (!nome) return;

  const dados = {
    nome,
    telefone: telefone || null,
    email: email || null,
    documento: documento || null,
    endereco: endereco || null,
    bairro: bairro || null,
  };

  const query = id
    ? await supabase.from("clientes").update({ ...dados, atualizado_em: new Date().toISOString() }).eq("id", id).select("id").single()
    : await supabase.from("clientes").insert(dados).select("id").single();

  const { data, error } = query;
  if (error) return;

  revalidatePath("/atendimento/clientes");
  return { id: data.id };
}

export async function salvarCliente(formData: FormData): Promise<void> {
  await persistirCliente(formData);
}

export async function criarClienteInline(formData: FormData) {
  return persistirCliente(formData);
}
