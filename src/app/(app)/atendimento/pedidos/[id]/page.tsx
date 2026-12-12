import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { cancelarOrdemServico, formalizarOrdemServico } from "@/features/pedidos/actions";
import { createClient } from "@/lib/supabase/server";
import { formatarMoeda } from "@/lib/formatadores";
import { ArteOS } from "@/features/pedidos/components/arte-os";

export default async function DetalhePedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: pedido } = await supabase
    .from("ordens_servico")
    .select(`
      id, numero, situacao, prazo_entrega, observacoes, valor_total,
      forma_pagamento, situacao_pagamento, arte_path, versao,
      clientes (nome, telefone, email),
      itens_os (
        quantidade,
        tecidos (nome),
        cores (nome, amostra),
        golas (nome),
        mangas (nome),
        tipos_estampa (nome),
        modelos (nome),
        tamanhos (nome)
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (!pedido) notFound();
  const { data: arteAssinada } = pedido.arte_path ? await supabase.storage.from("artes-os").createSignedUrl(pedido.arte_path, 300) : { data: null };
  const cliente = Array.isArray(pedido.clientes) ? pedido.clientes[0] : pedido.clientes;
  const primeiroNome = <T,>(valor: T | T[] | null | undefined) => Array.isArray(valor) ? valor[0] : valor;

  async function formalizar() {
    "use server";
    await formalizarOrdemServico(id);
  }

  async function cancelar() {
    "use server";
    await cancelarOrdemServico(id);
  }

  return (
    <>
      <PageHeader
        eyebrow="ATENDIMENTO"
        title={pedido.numero}
        subtitle={cliente?.nome ?? "Cliente não informado"}
      />
      <div className="section-grid">
        <section className="panel">
          <div className="panel-head"><h2>Informações da OS</h2></div>
          <div className="commercial-grid">
            <div><strong>Valor total</strong><p>{pedido.valor_total === null ? "Não informado" : formatarMoeda(Number(pedido.valor_total))}</p></div>
            <div><strong>Prazo</strong><p>{pedido.prazo_entrega ?? "Não informado"}</p></div>
            <div><strong>Situação</strong><p>{pedido.situacao}</p></div>
            <div><strong>Pagamento</strong><p>{pedido.situacao_pagamento}</p></div>
            <div><strong>Forma</strong><p>{pedido.forma_pagamento ?? "Não informada"}</p></div>
          </div>
          {pedido.observacoes && <p className="footnote">{pedido.observacoes}</p>}
          <div className="panel-actions">
            {pedido.situacao === "pedido" && (
              <form action={formalizar}>
                <button className="button primary" type="submit">Formalizar OS</button>
              </form>
            )}
            {pedido.situacao !== "cancelada" && (
              <form action={cancelar}>
                <button className="button danger" type="submit">Cancelar pedido</button>
              </form>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Itens</h2></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>QUANTIDADE</th><th>ESPECIFICAÇÕES</th><th>COR</th></tr></thead>
              <tbody>
                {pedido.itens_os.map((item, index) => (
                  (() => {
                    const tecido = primeiroNome(item.tecidos);
                    const cor = primeiroNome(item.cores);
                    const gola = primeiroNome(item.golas);
                    const manga = primeiroNome(item.mangas);
                    const tipoEstampa = primeiroNome(item.tipos_estampa);
                    const modelo = primeiroNome(item.modelos);
                    const tamanho = primeiroNome(item.tamanhos);
                    return (
                      <tr key={index}>
                        <td><strong>{item.quantidade}</strong></td>
                        <td>{tecido?.nome} · {gola?.nome} · {manga?.nome} · {tipoEstampa?.nome} · {modelo?.nome} · {tamanho?.nome}</td>
                        <td>{cor?.nome}</td>
                      </tr>
                    );
                  })()
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <ArteOS osId={pedido.id} url={arteAssinada?.signedUrl ?? null} podeSubstituir={pedido.situacao === "pedido"} />
    </>
  );
}
