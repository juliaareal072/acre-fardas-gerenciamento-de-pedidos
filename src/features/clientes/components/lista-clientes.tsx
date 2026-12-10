"use client";

import { Empty, PageHeader } from "@/components/ui";
import { formatarData } from "@/lib/formatadores";
import type { Client, Order } from "@/lib/types";

type Props = {
  clients: Client[];
  orders: Order[];
  search: string;
  onSearch: (value: string) => void;
  onNewClient: () => void;
};

export function ListaClientes({ clients, orders, search, onSearch, onNewClient }: Props) {
  const query = search.toLocaleLowerCase("pt-BR");
  const matchingClients = clients.filter((client) =>
    `${client.name} ${client.phone} ${client.address} ${client.district}`.toLocaleLowerCase("pt-BR").includes(query),
  );

  return (
    <>
      <PageHeader
        eyebrow="CADASTROS"
        title="Clientes"
        subtitle="Um cadastro de cliente, vários pedidos vinculados."
        action={<button className="button primary" onClick={onNewClient}>＋ Novo cliente</button>}
      />
      <div className="filter-row">
        <div className="search"><input placeholder="Buscar cliente" value={search} onChange={(event) => onSearch(event.target.value)} /></div>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>NOME / RAZÃO SOCIAL</th><th>ENDEREÇO</th><th>BAIRRO</th><th>TELEFONE</th><th>PEDIDOS</th><th>CADASTRADO EM</th></tr></thead>
          <tbody>
            {matchingClients.length ? matchingClients.map((client) => (
              <tr key={client.id}>
                <td><strong>{client.name}</strong></td>
                <td>{client.address || "—"}</td>
                <td>{client.district || "—"}</td>
                <td>{client.phone || "—"}</td>
                <td>{orders.filter((order) => order.clientId === client.id).length}</td>
                <td>{formatarData(client.created)}</td>
              </tr>
            )) : <Empty colSpan={6} title={query ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"} />}
          </tbody>
        </table>
      </div>
    </>
  );
}
