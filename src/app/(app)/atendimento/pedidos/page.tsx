import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export default async function PedidosPage() {
  const supabase = await createClient();
  const { data: pedidos } = await supabase
    .from("ordens_servico")
    .select("id, numero, situacao, prazo_entrega, atualizado_em, clientes (nome)")
    .neq("situacao", "cancelada")
    .order("atualizado_em", { ascending: false });

  return (
    <>
      <PageHeader
        eyebrow="ATENDIMENTO"
        title="Ordens de serviço"
        subtitle="Consulte pedidos e formalize novas OS."
        action={<Link className="button primary" href="/atendimento/pedidos/novo">＋ Nova OS</Link>}
      />
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>OS</th><th>CLIENTE</th><th>PRAZO</th><th>SITUAÇÃO</th></tr></thead>
          <tbody>
            {(pedidos ?? []).map((pedido) => (
              (() => {
                const cliente = Array.isArray(pedido.clientes) ? pedido.clientes[0] : pedido.clientes;
                return (
                  <tr key={pedido.id}>
                    <td><Link className="link" href={`/atendimento/pedidos/${pedido.id}`}>{pedido.numero}</Link></td>
                    <td>{cliente?.nome ?? "—"}</td>
                    <td>{pedido.prazo_entrega ? new Date(`${pedido.prazo_entrega}T12:00:00`).toLocaleDateString("pt-BR") : "—"}</td>
                    <td>{pedido.situacao}</td>
                  </tr>
                );
              })()
            ))}
            {!pedidos?.length && (
              <tr><td colSpan={4}>Nenhuma ordem de serviço ativa.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
