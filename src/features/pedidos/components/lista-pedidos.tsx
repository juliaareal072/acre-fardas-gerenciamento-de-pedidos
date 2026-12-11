"use client";

import { PageHeader } from "@/components/ui";
import { formatarData } from "@/lib/formatadores";
import type { Order, Stage } from "@/lib/types";

type Props = {
  orders: Order[];
  stages: Stage[];
  search: string;
  onSearch: (value: string) => void;
  stageFilter: string;
  onStageFilter: (value: string) => void;
  deadlineFilter: string;
  onDeadlineFilter: (value: string) => void;
  sort: string;
  onSort: (value: string) => void;
  subroute: string;
  canCreateOrder: boolean;
  onNewOrder: () => void;
  onSelectOrder: (id: string) => void;
};

const today = () => new Date().toLocaleDateString("en-CA");

export function ListaPedidos(props: Props) {
  const query = props.search.toLocaleLowerCase("pt-BR");
  let orders = props.orders.filter((order) =>
    (!query || `${order.code} ${order.clientName} ${order.description}`.toLocaleLowerCase("pt-BR").includes(query))
    && (!props.stageFilter || order.stage === props.stageFilter)
    && (!props.subroute || order.stage === props.subroute)
    && (!props.deadlineFilter || (props.deadlineFilter === "late"
      ? order.due < today()
      : order.due <= new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA"))),
  );
  orders = [...orders].sort((a, b) => props.sort === "deadline" ? a.due.localeCompare(b.due) : b.created.localeCompare(a.created));
  const columns = props.subroute ? props.stages.filter((stage) => stage.id === props.subroute) : props.stages.slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow="PRODUÇÃO"
        title="Quadro de pedidos"
        subtitle="Acompanhe todas as OS em aberto e o andamento por etapa."
        action={props.canCreateOrder ? <button className="button primary" onClick={props.onNewOrder}>＋ Nova OS</button> : undefined}
      />
      <div className="filter-row">
        <div className="search">
          <input placeholder="Buscar por OS, cliente ou descrição" value={props.search} onChange={(event) => props.onSearch(event.target.value)} />
        </div>
        <select className="toolbar-select" value={props.stageFilter} onChange={(event) => props.onStageFilter(event.target.value)}>
          <option value="">Todas as etapas</option>
          {props.stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>
        <select className="toolbar-select" value={props.deadlineFilter} onChange={(event) => props.onDeadlineFilter(event.target.value)}>
          <option value="">Qualquer prazo</option>
          <option value="late">Atrasados</option>
          <option value="soon">Próximos 7 dias</option>
        </select>
        <select className="toolbar-select" value={props.sort} onChange={(event) => props.onSort(event.target.value)}>
          <option value="recent">Mais recentes</option>
          <option value="deadline">Menor prazo</option>
        </select>
      </div>
      <div className="kanban">
        {columns.map((stage) => {
          const list = orders.filter((order) => order.stage === stage.id);
          return (
            <section className="kanban-col" key={stage.id}>
              <div className="kanban-head"><span>{stage.label}</span><small>{list.length}</small></div>
              {list.length ? list.map((order) => (
                <article key={order.id} className="order-card" onClick={() => props.onSelectOrder(order.id)}>
                  <b>{order.code} · {order.clientName}</b>
                  <small>{order.description}<br />{order.pieces} peças · entrega {formatarData(order.due)}</small>
                </article>
              )) : <div className="kanban-empty">{orders.length ? "Nenhuma OS nesta etapa" : "Nenhuma OS encontrada"}</div>}
            </section>
          );
        })}
      </div>
    </>
  );
}
