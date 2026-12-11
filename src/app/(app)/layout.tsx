import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { PerfilProvider } from "@/components/permission-provider";
import { createClient } from "@/lib/supabase/server";

export default async function LayoutAplicacao({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, papel, ativo")
    .eq("id", user.id)
    .maybeSingle();

  if (!perfil?.ativo) redirect("/login?erro=inativo");

  const mapaPerfis: Record<string, string> = {
    administrador: "Administrador",
    atendente: "Atendente",
    cortador: "Cortador",
    sublimacao: "Operador de sublimação",
    confeccao: "Confecção",
  };

  return <PerfilProvider perfil={mapaPerfis[perfil.papel] ?? "Atendente"}>{children}</PerfilProvider>;
}
