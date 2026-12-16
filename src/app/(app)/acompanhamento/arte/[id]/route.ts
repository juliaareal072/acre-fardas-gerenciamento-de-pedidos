import { verificarAcesso } from "@/features/acompanhamento/consulta";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const banco = await createClient();
  const { acesso } = await verificarAcesso(banco);
  if (!acesso?.arte) return new Response("Acesso não autorizado.", { status: 403 });

  const { data: os, error } = await banco.from("ordens_servico")
    .select("arte_path").eq("id", id).maybeSingle();
  if (error || !os?.arte_path) return new Response("Arte indisponível.", { status: 404 });

  const { data, error: falha } = await banco.storage.from("artes-os").download(os.arte_path);
  if (falha) return new Response("Não foi possível baixar a arte.", { status: 502 });
  const nome = encodeURIComponent(os.arte_path.split("/").pop() || "arte");
  return new Response(data, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename*=UTF-8''${nome}`,
      "Content-Type": "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
