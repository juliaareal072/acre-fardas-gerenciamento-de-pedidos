import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { perfisPorPapel, podeAcessarRota } from "@/lib/permissoes";
import { supabaseEstaConfigurado } from "@/lib/config";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const ehLogin = pathname === "/login";
  // Permite trocar de conta mesmo quando a sessão anterior perdeu o acesso.
  if (!supabaseEstaConfigurado() || (ehLogin && request.method === "POST")) {
    return NextResponse.next();
  }

  const cookiesPendentes: { name: string; value: string; options: CookieOptions }[] = [];
  function responder(destino?: string) {
    const response = destino
      ? NextResponse.redirect(new URL(destino, request.url))
      : NextResponse.next({ request: { headers: request.headers } });
    for (const { name, value, options } of cookiesPendentes) {
      response.cookies.set(name, value, options);
    }
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: typeof cookiesPendentes) => {
          for (const cookie of cookiesToSet) {
            request.cookies.set(cookie.name, cookie.value);
            cookiesPendentes.push(cookie);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return ehLogin ? responder() : responder("/login");

  const { data: perfil, error } = await supabase
    .from("perfis")
    .select("papel, ativo")
    .eq("id", user.id)
    .maybeSingle();

  const papel = perfil?.ativo ? perfisPorPapel[perfil.papel] : undefined;
  if (error || !papel) {
    if (ehLogin && searchParams.has("erro")) return responder();
    return responder(error ? "/login?erro=perfil" : "/login?erro=inativo");
  }

  if (ehLogin || pathname === "/" || !podeAcessarRota(papel, pathname)) {
    return responder(papel === "Administrador" ? "/painel" : "/acompanhamento");
  }

  return responder();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
