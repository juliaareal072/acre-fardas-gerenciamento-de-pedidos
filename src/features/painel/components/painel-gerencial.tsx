"use client";

import Link from "next/link";
import { Stat } from "@/components/ui";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { Order, Stage, StageId } from "@/lib/types";

type Props = {
  orders: Order[];
  stages: Stage[];
  period: string;
  onPeriod: (value: string) => void;
  agendaFilter: string;
  onAgendaFilter: (value: string) => void;
  onSelectOrder: (id: string) => void;
};

const today = () => new Date().toLocaleDateString("en-CA");
const stageLabel = (stages: Stage[], id: StageId) => stages.find((stage) => stage.id === id)?.label ?? "Entregue";

export function PainelGerencial({ orders, stages, period, onPeriod, agendaFilter, onAgendaFilter, onSelectOrder }: Props) {
  const openOrders = orders.filter((order) => order.stage !== "entregue");
  const late = openOrders.filter((order) => order.due < today());
  const next = openOrders.filter((order) => order.due >= today() && order.due <= new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA"));
  const readyOrders = openOrders.filter((order) => order.stage === "pronta");
  const endPeriod = period === "month" ? today().slice(0, 7) : today().slice(0, 4);
  const reportOrders = openOrders.filter((order) =>
    period === "all" || (period === "month" ? order.created.slice(0, 7) === endPeriod : order.created.slice(0, 4) === endPeriod),
  );
  const limit = new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA");
  const agenda = openOrders
    .filter((order) => agendaFilter === "late"
      ? order.due < today()
      : agendaFilter === "week"
        ? order.due >= today() && order.due <= limit
        : agendaFilter === "ready"
          ? order.stage === "pronta"
          : order.due <= limit)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 5);

  return (
    <>
      <section className="hero">
        <div>
          <h1>Painel gerencial</h1>
          <p>Acompanhe prazos, produção e recebimentos da Acre Fardas.</p>
        </div>
      </section>
      <div className="stat-grid">
        <Stat label="OS em aberto" value={openOrders.length} note={`${openOrders.reduce((total, order) => total + order.pieces, 0)} peças nessas OS`} />
        <Stat label="OS atrasadas" value={late.length} note="Prazo vencido e OS ainda aberta" />
        <Stat label="Próximos 7 dias" value={next.length} note="Prazos de hoje até daqui a 7 dias" />
        <Stat label="Prontas para entrega" value={readyOrders.length} note="Aguardando envio ou retirada" accent />
      </div>
      <div className="section-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Filas de produção</h2>
              <p className="panel-note">Peças disponíveis para baixa por etapa.</p>
            </div>
          </div>
          <ul className="queue-list">
            {stages.slice(0, 4).map((stage) => {
              const stageOrders = openOrders.filter((order) => order.stage === stage.id);
              const href = `/acompanhamento/${stage.id}`;
              return (
                <li key={stage.id}>
                  <Link className="queue-name" href={href}><span className="queue-dot" />{stage.label}</Link>
                  <Link className="queue-count" href={href}>{stageOrders.reduce((total, order) => total + order.pieces, 0)} peças · {stageOrders.length} OS</Link>
                </li>
              );
            })}
          </ul>
          <p className="footnote">Uma OS pode aparecer em mais de uma fila. A conferência é liberada quando a OS inteira está pronta.</p>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Agenda de entregas</h2>
              <p className="panel-note">Abra uma OS para ver a ficha do pedido.</p>
            </div>
            <select className="toolbar-select" value={agendaFilter} onChange={(event) => onAgendaFilter(event.target.value)}>
              <option value="due">Atrasados e próximos</option>
              <option value="late">Atrasados</option>
              <option value="week">Próximos 7 dias</option>
              <option value="ready">Prontas para entrega</option>
            </select>
          </div>
          {agenda.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>OS / CLIENTE</th><th>PRAZO</th><th>ETAPA</th></tr></thead>
                <tbody>
                  {agenda.map((order) => (
                    <tr key={order.id}>
                      <td><button className="tool-button" onClick={() => onSelectOrder(order.id)}>{order.code} · {order.clientName}</button></td>
                      <td>{formatarData(order.due)}</td>
                      <td><span className="badge">{stageLabel(stages, order.stage)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty-state"><strong>Nenhuma OS neste filtro</strong></div>}
        </section>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Pedidos e recebimentos</h2>
            <p className="panel-note">Período pela data do pedido.</p>
          </div>
          <label>Pedidos de &nbsp;
            <select className="toolbar-select" value={period} onChange={(event) => onPeriod(event.target.value)}>
              <option value="all">Todo o histórico</option>
              <option value="month">Este mês</option>
              <option value="year">Este ano</option>
            </select>
          </label>
        </div>
        <div className="commercial-grid">
          <Stat label="Pedidos registrados" value={reportOrders.length} note={`${reportOrders.reduce((total, order) => total + order.pieces, 0)} peças · ${new Set(reportOrders.map((order) => order.clientId)).size} clientes`} />
          <Stat label="Valor dos pedidos" value={formatarMoeda(reportOrders.reduce((total, order) => total + order.total, 0))} note="Total das OS do período" />
          <Stat label="Valor recebido" value={formatarMoeda(reportOrders.reduce((total, order) => total + order.paid, 0))} note="Informado nas fichas" />
          <Stat label="Saldo a receber" value={formatarMoeda(reportOrders.reduce((total, order) => total + order.total - order.paid, 0))} note="Valor dos pedidos menos o recebido" />
        </div>
        <div className="dashboard-link"><Link className="link" href="/acompanhamento/apontamentos">Apontamentos</Link></div>
      </section>
    </>
  );
}
