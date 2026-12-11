import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { PerfilProvider } from "@/components/permission-provider";
import { createClient } from "@/lib/supabase/server";
import { supabaseEstaConfigurado } from "@/lib/config";
import { Brand } from "@/components/ui";
import { AppShell } from "@/components/shell/app-shell";

export default async function LayoutAplicacao({ children }: { children: ReactNode }) {
  if (!supabaseEstaConfigurado()) {
    return (
      <main className="login-page">
        <section className="login-card">
          <Brand />
          <h1>Configuração necessária</h1>
          <p className="login-note" role="alert">
            O projeto não pode acessar o Supabase porque as variáveis públicas não foram configuradas.
          </p>
          <p className="login-note">
            Copie <code>.env.example</code> para <code>.env.local</code>, informe a URL e a chave <code>anon</code>
            e reinicie o servidor de desenvolvimento.
          </p>
        </section>
      </main>
    );
  }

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

  const papel = mapaPerfis[perfil.papel] ?? "Atendente";
  return <PerfilProvider perfil={papel}><AppShell nome={perfil.nome ?? user.email ?? "Usuário"} papel={papel}>{children}</AppShell></PerfilProvider>;
}
