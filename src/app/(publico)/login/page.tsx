import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { entrar } from "./actions";
import { Brand } from "@/components/ui";
import { supabaseEstaConfigurado } from "@/lib/config";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const params = await searchParams;

  if (!supabaseEstaConfigurado()) {
    return (
      <main className="login-page">
        <section className="login-card">
          <Brand />
          <h1>Configuração necessária</h1>
          <p className="login-note" role="alert">
            Configure o projeto Supabase em <code>.env.local</code> antes de entrar no sistema.
          </p>
          <p className="login-note">
            Copie <code>.env.example</code>, preencha <code>NEXT_PUBLIC_SUPABASE_URL</code> e
            <code> NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e reinicie o servidor.
          </p>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/painel");
  const mensagensErro: Record<string, string> = {
    campos: "Preencha o e-mail e a senha.",
    credenciais: "E-mail ou senha inválidos.",
    inativo: "Este usuário está desativado.",
    supabase: "O endereço do projeto Supabase não foi encontrado. Confira a Project URL e a chave pública do mesmo projeto no arquivo .env.local e reinicie o servidor.",
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <Brand />
        <h1>Entrar</h1>
        <p className="login-note">Use suas credenciais individuais da Acre Fardas.</p>
        {params.erro && <p className="login-note" role="alert">{mensagensErro[params.erro] ?? "Não foi possível entrar."}</p>}
        <form action={entrar}>
          <label className="field">
            <span>E-mail</span>
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label className="field">
            <span>Senha</span>
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button className="button primary" type="submit">Entrar</button>
        </form>
      </section>
    </main>
  );
}
