import { notFound } from "next/navigation";
import PaginaQuadro from "@/features/acompanhamento/pagina";
import { filtroDaRota } from "@/features/acompanhamento/quadro";

export default async function EtapaAcompanhamentoPage({ params }: { params: Promise<{ etapa: string }> }) {
  const etapa = filtroDaRota((await params).etapa);
  if (!etapa) notFound();
  return <PaginaQuadro etapa={etapa} />;
}
