import Link from "next/link";
import { Empty, PageHeader } from "@/components/ui";
import { formatarData } from "@/lib/formatadores";
import type { Log } from "@/lib/types";

export function ListaApontamentos({ logs }: { logs: Log[] }) {
  const sortedLogs = [...logs].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <PageHeader
        eyebrow="PRODUÇÃO"
        title="Apontamentos"
        subtitle="Histórico das movimentações registradas nas ordens de serviço."
        action={<Link className="button" href="/acompanhamento">Ver pedidos</Link>}
      />
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>DATA</th><th>ORDEM DE SERVIÇO</th><th>ETAPA</th><th>APONTAMENTO</th><th>RESPONSÁVEL</th></tr></thead>
          <tbody>
            {sortedLogs.map((log, index) => (
              <tr key={`${log.code}-${index}`}>
                <td>{formatarData(log.at)}</td><td>{log.code}</td><td>{log.stage}</td><td>{log.note}</td><td>{log.by}</td>
              </tr>
            ))}
            {!sortedLogs.length && <Empty colSpan={5} title="Nenhum apontamento registrado" />}
          </tbody>
        </table>
      </div>
    </>
  );
}
