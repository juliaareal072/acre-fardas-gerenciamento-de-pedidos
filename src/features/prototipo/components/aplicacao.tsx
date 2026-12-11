"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Field, Nav, Stat, Brand } from "@/components/ui";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { Client, Database, ModalState, Order, OrderItem, Stage, StageId, User } from "@/lib/types";
import { ListaClientes } from "@/features/clientes/components/lista-clientes";
import { PainelGerencial } from "@/features/painel/components/painel-gerencial";
import { ListaPedidos } from "@/features/pedidos/components/lista-pedidos";
import { ListaApontamentos } from "@/features/producao/components/lista-apontamentos";
import { ListaUsuarios } from "@/features/usuarios/components/lista-usuarios";
import { persistirBanco } from "../actions/salvar-banco";
import { carregarBancoLocal } from "../queries/local-storage";
import { sair } from "@/app/(app)/actions/auth";

const stages: Stage[] = [
  { id: "corte", label: "Corte" }, { id: "confeccao", label: "Confecção" },
  { id: "personalizacao", label: "Personalização" }, { id: "conferencia", label: "Conferência" },
  { id: "pronta", label: "Pronta para entrega" },
];
const defaultDb: Database = {
  users: [
    { id: "u1", name: "Administrador", email: "administrador@acre.test", role: "Administrador", active: true },
    { id: "u2", name: "Atendente", email: "atendente@acre.test", role: "Atendente", active: true },
    { id: "u3", name: "Confecção", email: "confeccao@acre.test", role: "Confecção", active: true },
    { id: "u4", name: "Cortador", email: "cortador@acre.test", role: "Cortador", active: true },
    { id: "u5", name: "Sublimação", email: "sublimacao@acre.test", role: "Operador de sublimação", active: true },
  ], clients: [], orders: [], session: { name: "Administrador", role: "Administrador" },
};
const today = () => new Date().toLocaleDateString("en-CA");
const stageLabel = (id: StageId) => stages.find((s) => s.id === id)?.label ?? "Entregue";
const money = formatarMoeda;
const fmtDate = formatarData;
function routeFromPath(pathname: string) {
  if (pathname === "/login") return "login";
  if (pathname === "/painel") return "dashboard";
  if (pathname === "/administracao/usuarios") return "usuarios";
  if (pathname === "/atendimento/clientes") return "clientes";
  if (pathname.startsWith("/atendimento/pedidos")) return "quadro";
  if (pathname === "/acompanhamento/apontamentos") return "apontamentos";
  if (pathname.startsWith("/acompanhamento")) return "quadro";
  return "dashboard";
}

function subrouteFromPath(pathname: string) {
  const stage = pathname.match(/^\/acompanhamento\/(corte|confeccao|personalizacao|conferencia|pronta)$/);
  return stage?.[1] ?? "";
}

export default function Aplicacao() {
  const pathname = usePathname();
  const router = useRouter();
  const [db, setDb] = useState<Database>(defaultDb);
  const [ready, setReady] = useState(false);
  const route = routeFromPath(pathname);
  const subroute = subrouteFromPath(pathname);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [deadlineFilter, setDeadlineFilter] = useState("");
  const [sort, setSort] = useState("recent");
  const [agendaFilter, setAgendaFilter] = useState("due");
  const [period, setPeriod] = useState("all");
  const [modal, setModalState] = useState<ModalState>(null);
  const setModal = (value: ModalState) => {
    if (value?.kind === "order" && pathname === "/atendimento/pedidos") {
      router.push("/atendimento/pedidos/novo");
      return;
    }
    setModalState(value);
    if (value === null && pathname.startsWith("/atendimento/pedidos/")) {
      router.push("/atendimento/pedidos");
    }
  };
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    setDb(carregarBancoLocal(defaultDb));
    setReady(true);
  }, []);

  useEffect(() => { if (ready) persistirBanco(db); }, [db, ready]);
  useEffect(() => {
    if (!ready) return;
    setSearch("");
    if (pathname === "/atendimento/pedidos/novo") {
      setModalState({ kind: "order" });
      return;
    }
    const orderId = pathname.match(/^\/atendimento\/pedidos\/([^/]+)$/)?.[1];
    const order = orderId ? db.orders.find((item) => item.id === decodeURIComponent(orderId)) : undefined;
    if (order) setModalState({ kind: "detail", id: order.id });
  }, [db.orders, pathname, ready]);
  useEffect(() => {
    const navigateFromHash = () => {
      const [legacyRoute, filter] = window.location.hash.slice(1).split("/");
      const routes: Record<string, string> = {
        dashboard: "/painel",
        quadro: filter ? `/acompanhamento/${filter}` : "/atendimento/pedidos",
        clientes: "/atendimento/clientes",
        usuarios: "/administracao/usuarios",
        apontamentos: "/acompanhamento/apontamentos",
      };
      const destination = routes[legacyRoute];
      if (destination) router.push(destination);
      else if (legacyRoute === "dados") window.history.replaceState(null, "", pathname);
    };
    window.addEventListener("hashchange", navigateFromHash);
    return () => window.removeEventListener("hashchange", navigateFromHash);
  }, [pathname, router]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 2500); return () => window.clearTimeout(timer); }, [toast]);
  const notify = (message: string) => setToast(message);
  const selectedOrder = modal?.kind === "detail" ? db.orders.find((o) => o.id === modal.id) : undefined;
  const closeModal = () => setModal(null);
  const detail = (id: string) => router.push(`/atendimento/pedidos/${encodeURIComponent(id)}`);

  function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal || modal.kind === "detail") return;
    if (modal.kind === "order" && !modal.record && db.session?.role !== "Atendente") {
      notify("Somente o perfil Atendente pode cadastrar uma nova OS");
      return;
    }
    const form = new FormData(event.currentTarget);
    const id = modal.record?.id ?? crypto.randomUUID();
    if (modal.kind === "client") {
      const record: Client = { id, name: String(form.get("name")).trim(), phone: String(form.get("phone") || ""), address: String(form.get("address") || ""), district: String(form.get("district") || ""), created: modal.record?.created ?? today() };
      setDb((prev) => ({ ...prev, clients: modal.record ? prev.clients.map((c) => c.id === id ? record : c) : [record, ...prev.clients] }));
      notify(modal.record ? "Cliente atualizado" : "Cliente cadastrado");
    } else if (modal.kind === "user") {
      const record: User = { id, name: String(form.get("name")).trim(), email: String(form.get("email")).trim(), role: String(form.get("role")), active: modal.record?.active ?? true };
      setDb((prev) => ({ ...prev, users: modal.record ? prev.users.map((u) => u.id === id ? record : u) : [...prev.users, record] }));
      notify(modal.record ? "Usuário atualizado" : "Usuário cadastrado");
    } else {
      let client = db.clients.find((c) => c.id === String(form.get("clientId")));
      const newClient = String(form.get("newClient") || "").trim();
      if (!client && newClient) {
        client = { id: crypto.randomUUID(), name: newClient, phone: "", address: "", district: "", created: today() };
        setDb((prev) => ({ ...prev, clients: [client!, ...prev.clients] }));
      }
      if (!client) { notify("Cadastre um cliente antes de abrir uma OS"); return; }
      const stage = String(form.get("stage")) as StageId;
      const code = modal.record?.code ?? `OS-${String(Date.now()).slice(-6)}`;
      const quantity = Number(form.get("quantity") || form.get("pieces") || 1);
      const item: OrderItem = { format: String(form.get("format") || "Unissex"), size: String(form.get("size") || "M"), quantity, fabric: String(form.get("fabric") || ""), color: String(form.get("color") || ""), collar: String(form.get("collar") || ""), print: String(form.get("print") || "") };
      const record: Order = { id, code, clientId: client.id, clientName: client.name, due: String(form.get("due")), description: String(form.get("description")).trim(), pieces: quantity, stage, total: Number(form.get("total")), paid: Number(form.get("paid")), notes: String(form.get("notes") || ""), created: modal.record?.created ?? new Date().toISOString(), logs: modal.record?.logs ?? [{ at: today(), code, stage: stageLabel(stage), note: "Ordem de serviço criada", by: db.session?.name ?? "Administrador" }], items: [item], delivery: String(form.get("delivery") || "entrega"), payment: String(form.get("payment") || "pix"), art: String(form.get("art") || "") };
      setDb((prev) => ({ ...prev, orders: modal.record ? prev.orders.map((o) => o.id === id ? record : o) : [record, ...prev.orders] }));
      notify(modal.record ? "OS atualizada" : "OS cadastrada");
    }
    closeModal();
  }

  if (!ready) return <main className="loading-note">Carregando Acre Fardas…</main>;
  if (!db.session || pathname === "/login") return <div className="login-page"><section className="login-card"><Brand /><h1>Entrar</h1><p className="login-note">Ambiente de avaliação com contas fictícias.</p><form onSubmit={(e) => { e.preventDefault(); const email = String(new FormData(e.currentTarget).get("email")); const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()); setDb((prev) => ({ ...prev, session: { name: user?.name ?? email.split("@")[0], role: user?.role ?? "Administrador" } })); router.push("/painel"); }}><Field label="E-mail"><input name="email" type="email" required /></Field><Field label="Senha"><input name="password" type="password" required /></Field><button className="button primary" type="submit">Entrar</button></form></section></div>;

  let content: React.ReactNode;
  if (route === "quadro") {
    content = <ListaPedidos
      orders={db.orders.filter((order) => order.stage !== "entregue")}
      stages={stages}
      search={search}
      onSearch={setSearch}
      stageFilter={stageFilter}
      onStageFilter={setStageFilter}
      deadlineFilter={deadlineFilter}
      onDeadlineFilter={setDeadlineFilter}
      sort={sort}
      onSort={setSort}
      subroute={subroute}
      canCreateOrder={db.session.role === "Atendente"}
      onNewOrder={() => {
        if (db.session?.role !== "Atendente") return;
        if (db.clients.length) setModal({ kind: "order" });
        else notify("Cadastre um cliente antes de abrir uma OS");
      }}
      onSelectOrder={detail}
    />;
  } else if (route === "clientes") {
    content = <ListaClientes clients={db.clients} orders={db.orders} search={search} onSearch={setSearch} onNewClient={() => setModal({ kind: "client" })} />;
  } else if (route === "usuarios") {
    content = <ListaUsuarios
      users={db.users}
      search={search}
      onSearch={setSearch}
      onNewUser={() => setModal({ kind: "user" })}
      onEditUser={(user) => setModal({ kind: "user", record: user })}
      onToggleUser={(user) => {
        setDb((prev) => ({ ...prev, users: prev.users.map((item) => item.id === user.id ? { ...item, active: !item.active } : item) }));
        notify(user.active ? "Usuário desativado" : "Usuário ativado");
      }}
    />;
  } else if (route === "apontamentos") {
    content = <ListaApontamentos logs={db.orders.flatMap((order) => order.logs)} />;
  } else {
    content = <PainelGerencial
      orders={db.orders}
      stages={stages}
      period={period}
      onPeriod={setPeriod}
      agendaFilter={agendaFilter}
      onAgendaFilter={setAgendaFilter}
      onSelectOrder={detail}
    />;
  }
  const detailOrder = (stage?: StageId) => {
    if (!selectedOrder) return;
    setDb((prev) => ({ ...prev, orders: prev.orders.map((o) => o.id !== selectedOrder.id || !stage || o.stage === stage ? o : { ...o, stage, logs: [...o.logs, { at: today(), code: o.code, stage: stageLabel(stage), note: stage === "entregue" ? "Pedido marcado como entregue" : `Etapa atualizada para ${stageLabel(stage)}`, by: prev.session?.name ?? "Administrador" }] }) }));
    setModal(null); notify("Etapa da OS atualizada");
  };
  const labelMap: Record<string, string> = { dashboard: "Painel gerencial", quadro: "Quadro de pedidos", clientes: "Clientes", usuarios: "Gerenciar usuários", apontamentos: "Apontamentos", dados: "Dados compartilhados" };

  return <><header className="topbar"><button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">☰</button><Brand /><div className="crumb"><span>Área de trabalho</span><span>›</span><strong>{labelMap[route] ?? "Quadro de pedidos"}</strong></div><div className="top-spacer" /><div className="userbox"><div className="avatar">AF</div><div><div className="user-name">{db.session.name}</div>{db.session.role !== db.session.name && <div className="user-role">{db.session.role}</div>}</div></div><form action={sair}><button className="text-button" type="submit">Sair</button></form></header><div className={`layout ${mobileMenu ? "mobile-open" : ""}`}><aside className="sidebar"><div className="side-label">FLUXO DE PEDIDOS</div><Nav href="#dashboard" active={route === "dashboard"}>▦ Painel gerencial</Nav><Nav href="#quadro" active={route === "quadro"}>▤ Quadro de pedidos</Nav><div className="nav-separator" /><Nav href="#clientes" active={route === "clientes"}>♧ Clientes</Nav><Nav href="#usuarios" active={route === "usuarios"}>♙ Gerenciar usuários</Nav><Nav href="#apontamentos" active={route === "apontamentos"}>◷ Apontamentos</Nav><div className="sidebar-bottom"><small>Acre Fardas · Painel de produção<br /><span className="status-dot">● Dados locais no navegador</span></small></div></aside><main className="main">{content}</main></div><div id="toast" className={toast ? "show" : ""} role="status">{toast}</div>
    {modal && modal.kind !== "detail" && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}><section className="modal" role="dialog" aria-modal="true"><header className="modal-head"><div><div className="modal-brand">ACRE FARDAS</div><h2>{modal.kind === "client" ? modal.record ? "Editar cliente" : "Novo cliente" : modal.kind === "user" ? modal.record ? "Editar usuário" : "Novo usuário" : modal.record ? "Editar ordem de serviço" : "Nova ordem de serviço"}</h2><p>Registre as informações para acompanhar o trabalho.</p></div><button className="icon-close" onClick={() => setModal(null)}>×</button></header><form onSubmit={saveRecord}><div className="modal-body">{modal.kind === "client" && <><Field label="Nome / razão social"><input name="name" required defaultValue={modal.record?.name} /></Field><Field label="Telefone"><input name="phone" defaultValue={modal.record?.phone} /></Field><Field label="Endereço"><input name="address" defaultValue={modal.record?.address} /></Field><Field label="Bairro"><input name="district" defaultValue={modal.record?.district} /></Field></>}{modal.kind === "user" && <><Field label="Nome"><input name="name" required defaultValue={modal.record?.name} /></Field><Field label="E-mail"><input name="email" type="email" required defaultValue={modal.record?.email} /></Field><Field label="Perfil de acesso"><select name="role" defaultValue={modal.record?.role ?? "Atendente"}>{["Administrador", "Atendente", "Confecção", "Cortador", "Operador de sublimação"].map((r) => <option key={r}>{r}</option>)}</select></Field></>}{modal.kind === "order" && <><Field label="Cliente"><select name="clientId" defaultValue={modal.record?.clientId ?? ""}><option value="">Selecione um cliente</option>{db.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Field label="Ou cadastrar novo cliente"><input name="newClient" placeholder="Nome do cliente" /></Field><Field label="Tipo de tecido"><input name="fabric" placeholder="Ex.: malha" /></Field><Field label="Cor do tecido"><input name="color" placeholder="Ex.: branco" /></Field><Field label="Tipo de gola"><input name="collar" placeholder="Ex.: redonda" /></Field><Field label="Tipo de estampa"><select name="print"><option value="silk">Silk</option><option value="sublimação total">Sublimação total</option><option value="bordado">Bordado</option><option value="outro">Outro</option></select></Field><Field label="Prazo de entrega"><input name="due" type="date" required defaultValue={modal.record?.due} /></Field><Field label="Descrição do pedido"><input name="description" required defaultValue={modal.record?.description} /></Field><div className="form-grid"><Field label="Formato"><select name="format"><option>Unissex</option><option>Masculino</option><option>Feminino</option><option>Infantil</option></select></Field><Field label="Tamanho"><select name="size"><option>P</option><option>M</option><option>G</option><option>GG</option></select></Field><Field label="Quantidade"><input name="quantity" type="number" min="1" required defaultValue={modal.record?.pieces ?? 1} /></Field><Field label="Modalidade de entrega"><select name="delivery"><option value="entrega">Entrega</option><option value="retirada">Retirada</option></select></Field><Field label="Etapa atual"><select name="stage" defaultValue={modal.record?.stage ?? "corte"}>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field><Field label="Valor total (R$)"><input name="total" type="number" min="0" step="0.01" defaultValue={modal.record?.total} /></Field><Field label="Valor recebido (R$)"><input name="paid" type="number" min="0" step="0.01" defaultValue={modal.record?.paid} /></Field><Field label="Forma de pagamento"><select name="payment"><option value="pix">Pix</option><option value="dinheiro">Dinheiro</option><option value="cartão">Cartão</option></select></Field><Field label="Arte do pedido"><input name="art" type="file" accept="image/*" /></Field></div><Field label="Observações"><textarea name="notes" defaultValue={modal.record?.notes} /></Field></>}{modal.kind === "order" && !db.clients.length && <div className="badge warning">Cadastre um cliente antes de abrir uma OS.</div>}</div><footer className="modal-foot"><button type="button" className="button" onClick={() => setModal(null)}>Cancelar</button><button className="button primary" type="submit">Salvar</button></footer></form></section></div>}
    {selectedOrder && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}><section className="modal" role="dialog" aria-modal="true"><header className="modal-head"><div><div className="modal-brand">ORDEM DE SERVIÇO · {selectedOrder.code}</div><h2>{selectedOrder.clientName}</h2><p>{selectedOrder.description}</p></div><button className="icon-close" onClick={() => setModal(null)}>×</button></header><div className="modal-body"><div className="commercial-grid"><Stat label="Prazo" value={fmtDate(selectedOrder.due)} /><Stat label="Produção" value={`${selectedOrder.pieces} peças`} /><Stat label="Valor do pedido" value={money(selectedOrder.total)} /><Stat label="Recebido" value={money(selectedOrder.paid)} /></div><Field label="Etapa de produção"><select id="detail-stage" defaultValue={selectedOrder.stage}>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}<option value="entregue">Entregue</option></select></Field>{selectedOrder.notes && <p className="footnote">{selectedOrder.notes}</p>}<div className="section-label">HISTÓRICO</div>{selectedOrder.logs.slice().reverse().map((l, i) => <p className="footnote" key={i}>{fmtDate(l.at)} · {l.stage} — {l.note} · {l.by}</p>)}</div><footer className="modal-foot"><button className="button danger" onClick={() => { if (confirm("Excluir esta ordem de serviço?")) { setDb((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== selectedOrder.id) })); setModal(null); notify("OS excluída"); } }}>Excluir OS</button><span style={{ flex: 1 }} /><button className="button" onClick={() => setModal(null)}>Fechar</button><button className="button primary" onClick={() => detailOrder((document.getElementById("detail-stage") as HTMLSelectElement).value as StageId)}>Atualizar etapa</button></footer></section></div>}
  </>;
}
