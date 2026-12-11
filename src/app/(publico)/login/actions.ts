"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function entrar(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) redirect("/login?erro=campos");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error("Falha ao autenticar no Supabase.", {
      code: error.code ?? "desconhecido",
      status: error.status,
    });
    if (error.status === 404) redirect("/login?erro=supabase");
    redirect("/login?erro=credenciais");
  }

  redirect("/painel");
}
