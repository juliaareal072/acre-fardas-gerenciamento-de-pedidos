import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { podeAcessarRota, rotaInicialPorPerfil } from "@/lib/permissoes";
import { supabaseEstaConfigurado } from "@/lib/config";

const mapaPerfis: Record<string, string> = {
  administrador: "Administrador",
  atendente: "Atendente",
  cortador: "Cortador",
  sublimacao: "Operador de sublimação",
  confeccao: "Confecção",
};

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });
  if (!supabaseEstaConfigurado()) return response;
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options: CookieOptions }[]) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const ehPublica = pathname === "/login";

  if (!user && !ehPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user) {
    const { data: perfil } = await supabase
      .from("perfis")
      .select("papel, ativo")
      .eq("id", user.id)
      .maybeSingle();

    if (!perfil?.ativo) {
      if (ehPublica) return response;
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("erro", "inativo");
      return NextResponse.redirect(url);
    }

    const rotaInicial = rotaInicialPorPerfil(perfil.papel);
    if (ehPublica) {
      const url = request.nextUrl.clone();
      url.pathname = rotaInicial;
      return NextResponse.redirect(url);
    }

    const perfilLocal = mapaPerfis[perfil.papel];
    if (!podeAcessarRota(perfilLocal, pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = rotaInicial;
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
