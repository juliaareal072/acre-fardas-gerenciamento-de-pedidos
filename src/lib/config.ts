export const formatosDeArtePermitidos = ["png", "jpg", "pdf"] as const;
export const limiteArteEmMegabytes = 20;
export const producaoParcialHabilitada = false;

export function supabaseEstaConfigurado(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  return Boolean(
    url
    && key
    && url !== "https://your-project.supabase.co"
    && key !== "your-supabase-anon-key",
  );
}
