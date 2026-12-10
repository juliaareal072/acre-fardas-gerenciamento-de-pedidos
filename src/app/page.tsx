"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type StageId = "corte" | "confeccao" | "personalizacao" | "conferencia" | "pronta" | "entregue";
type Stage = { id: StageId; label: string };
type User = { id: string; name: string; email: string; role: string; active: boolean };
type Client = { id: string; name: string; phone: string; address: string; district: string; created: string };
type Log = { at: string; code: string; stage: string; note: string; by: string };
type OrderItem = { format: string; size: string; quantity: number; fabric: string; color: string; collar: string; print: string };
type Order = { id: string; code: string; clientId: string; clientName: string; due: string; description: string; pieces: number; stage: StageId; total: number; paid: number; notes: string; created: string; logs: Log[]; items?: OrderItem[]; delivery?: string; payment?: string; art?: string };
type Database = { users: User[]; clients: Client[]; orders: Order[]; session: { name: string; role: string } | null };
type ModalState = { kind: "client"; record?: Client } | { kind: "user"; record?: User } | { kind: "order"; record?: Order } | { kind: "detail"; id: string } | null;

const STORAGE = "acre-fardas-local-v1";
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
const money = (n: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n || 0);
const today = () => new Date().toLocaleDateString("en-CA");
const fmtDate = (value: string) => value ? new Intl.DateTimeFormat("pt-BR").format(new Date(`${value}T12:00:00`)) : "—";
const stageLabel = (id: StageId) => stages.find((s) => s.id === id)?.label ?? "Entregue";
const emptyForm = { name: "", email: "", phone: "", address: "", district: "", role: "Atendente", clientId: "", due: "", description: "", pieces: "1", stage: "corte" as StageId, total: "", paid: "", notes: "" };

export default function Home() {
  const [db, setDb] = useState<Database>(defaultDb);
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState("dashboard");
  const [subroute, setSubroute] = useState("");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [deadlineFilter, setDeadlineFilter] = useState("");
  const [sort, setSort] = useState("recent");
  const [agendaFilter, setAgendaFilter] = useState("due");
  const [period, setPeriod] = useState("all");
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<Database>;
        if (Array.isArray(parsed.users)) setDb({ ...defaultDb, ...parsed });
      }
    } catch { /* Start with demonstration data if local data is unavailable. */ }
    const hash = window.location.hash.slice(1).split("/");
    if (hash[0]) setRoute(hash[0]);
    if (hash[1]) setSubroute(hash[1]);
    const onHash = () => { const parts = window.location.hash.slice(1).split("/"); setRoute(parts[0] || "dashboard"); setSubroute(parts[1] || ""); setSearch(""); };
    window.addEventListener("hashchange", onHash);
    setReady(true);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(STORAGE, JSON.stringify(db)); }, [db, ready]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 2500); return () => window.clearTimeout(timer); }, [toast]);
  const notify = (message: string) => setToast(message);
  const openOrders = useMemo(() => db.orders.filter((o) => o.stage !== "entregue"), [db.orders]);
  const selectedOrder = modal?.kind === "detail" ? db.orders.find((o) => o.id === modal.id) : undefined;
  const head = (eyebrow: string, title: string, subtitle: string, action?: React.ReactNode) => <div className="page-top"><div><p className="eyebrow">{eyebrow}</p><h1 className="page-title">{title}</h1><p className="page-subtitle">{subtitle}</p></div>{action && <div className="actions">{action}</div>}</div>;
  const button = (label: string, onClick: () => void, primary = false) => <button className={`button ${primary ? "primary" : ""}`} onClick={onClick}>{label}</button>;
  const detail = (id: string) => setModal({ kind: "detail", id });

  function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal || modal.kind === "detail") return;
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
    setModal(null);
  }

  if (!ready) return <main className="loading-note">Carregando Acre Fardas…</main>;
  if (!db.session) return <div className="login-page"><section className="login-card"><Brand /><h1>Entrar</h1><p className="login-note">Ambiente de avaliação com contas fictícias.</p><form onSubmit={(e) => { e.preventDefault(); const email = String(new FormData(e.currentTarget).get("email")); const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()); setDb((prev) => ({ ...prev, session: { name: user?.name ?? email.split("@")[0], role: user?.role ?? "Administrador" } })); }}><Field label="E-mail"><input name="email" type="email" required /></Field><Field label="Senha"><input name="password" type="password" required /></Field><button className="button primary" type="submit">Entrar</button></form></section></div>;

  let content: React.ReactNode;
  if (route === "quadro") {
    const query = search.toLocaleLowerCase("pt-BR");
    let items = openOrders.filter((o) => (!query || `${o.code} ${o.clientName} ${o.description}`.toLocaleLowerCase("pt-BR").includes(query)) && (!stageFilter || o.stage === stageFilter) && (!subroute || o.stage === subroute) && (!deadlineFilter || (deadlineFilter === "late" ? o.due < today() : o.due <= new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA"))));
    items = [...items].sort((a, b) => sort === "deadline" ? a.due.localeCompare(b.due) : b.created.localeCompare(a.created));
    const cols = subroute ? stages.filter((s) => s.id === subroute) : stages.slice(0, 4);
    content = <>{head("PRODUÇÃO", "Quadro de pedidos", "Acompanhe todas as OS em aberto e o andamento por etapa.", button("＋ Nova OS", () => db.clients.length ? setModal({ kind: "order" }) : notify("Cadastre um cliente antes de abrir uma OS"), true))}<div className="filter-row"><div className="search"><input placeholder="Buscar por OS, cliente ou descrição" value={search} onChange={(e) => setSearch(e.target.value)} /></div><select className="toolbar-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}><option value="">Todas as etapas</option>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select><select className="toolbar-select" value={deadlineFilter} onChange={(e) => setDeadlineFilter(e.target.value)}><option value="">Qualquer prazo</option><option value="late">Atrasados</option><option value="soon">Próximos 7 dias</option></select><select className="toolbar-select" value={sort} onChange={(e) => setSort(e.target.value)}><option value="recent">Mais recentes</option><option value="deadline">Menor prazo</option></select></div><div className="kanban">{cols.map((s) => { const list = items.filter((o) => o.stage === s.id); return <section className="kanban-col" key={s.id}><div className="kanban-head"><span>{s.label}</span><small>{list.length}</small></div>{list.length ? list.map((o) => <article key={o.id} className="order-card" onClick={() => detail(o.id)}><b>{o.code} · {o.clientName}</b><small>{o.description}<br />{o.pieces} peças · entrega {fmtDate(o.due)}</small></article>) : <div className="kanban-empty">{items.length ? "Nenhuma OS nesta etapa" : "Nenhuma OS encontrada"}</div>}</section>; })}</div></>;
  } else if (route === "clientes") {
    const q = search.toLocaleLowerCase("pt-BR"); const clients = db.clients.filter((c) => `${c.name} ${c.phone} ${c.address} ${c.district}`.toLocaleLowerCase("pt-BR").includes(q));
    content = <>{head("CADASTROS", "Clientes", "Um cadastro de cliente, vários pedidos vinculados.", button("＋ Novo cliente", () => setModal({ kind: "client" }), true))}<div className="filter-row"><div className="search"><input placeholder="Buscar cliente" value={search} onChange={(e) => setSearch(e.target.value)} /></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>NOME / RAZÃO SOCIAL</th><th>ENDEREÇO</th><th>BAIRRO</th><th>TELEFONE</th><th>PEDIDOS</th><th>CADASTRADO EM</th></tr></thead><tbody>{clients.length ? clients.map((c) => <tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.address || "—"}</td><td>{c.district || "—"}</td><td>{c.phone || "—"}</td><td>{db.orders.filter((o) => o.clientId === c.id).length}</td><td>{fmtDate(c.created)}</td></tr>) : <Empty colSpan={6} title={q ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"} />}</tbody></table></div></>;
  } else if (route === "usuarios") {
    const q = search.toLocaleLowerCase("pt-BR"); const users = db.users.filter((u) => `${u.name} ${u.email}`.toLocaleLowerCase("pt-BR").includes(q));
    content = <>{head("ADMINISTRAÇÃO", "Gerenciar usuários", "Cadastre funcionários e defina o perfil de acesso.", button("＋ Novo usuário", () => setModal({ kind: "user" }), true))}<div className="filter-row"><div className="search"><input placeholder="Buscar por nome ou e-mail" value={search} onChange={(e) => setSearch(e.target.value)} /></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>NOME</th><th>E-MAIL</th><th>PERFIL</th><th>SITUAÇÃO</th><th>AÇÕES</th></tr></thead><tbody>{users.map((u) => <tr key={u.id}><td><strong>{u.name}</strong></td><td>{u.email}</td><td>{u.role}</td><td><span className={`badge ${u.active ? "" : "neutral"}`}>{u.active ? "Ativo" : "Inativo"}</span></td><td><div className="row-actions"><button className="tool-button" onClick={() => setModal({ kind: "user", record: u })}>Editar</button><button className="tool-button red" onClick={() => { setDb((prev) => ({ ...prev, users: prev.users.map((x) => x.id === u.id ? { ...x, active: !x.active } : x) })); notify(u.active ? "Usuário desativado" : "Usuário ativado"); }}>{u.active ? "Desativar" : "Ativar"}</button></div></td></tr>)}</tbody></table></div></>;
  } else if (route === "apontamentos") {
    const logs = db.orders.flatMap((o) => o.logs).sort((a, b) => b.at.localeCompare(a.at));
    content = <>{head("PRODUÇÃO", "Apontamentos", "Histórico das movimentações registradas nas ordens de serviço.", <a className="button" href="#quadro">Ver pedidos</a>)}<div className="table-wrap"><table className="data-table"><thead><tr><th>DATA</th><th>ORDEM DE SERVIÇO</th><th>ETAPA</th><th>APONTAMENTO</th><th>RESPONSÁVEL</th></tr></thead><tbody>{logs.map((l, i) => <tr key={`${l.code}-${i}`}><td>{fmtDate(l.at)}</td><td>{l.code}</td><td>{l.stage}</td><td>{l.note}</td><td>{l.by}</td></tr>)}{!logs.length && <Empty colSpan={5} title="Nenhum apontamento registrado" />}</tbody></table></div></>;
  } else if (route === "dados") {
    content = <>{head("ÁREA DE TRABALHO", "Dados compartilhados", "Os registros são armazenados localmente neste navegador.")}<section className="panel"><div className="panel-head"><div><h2>Base de dados local</h2><p className="panel-note">Nesta recriação, os registros ficam neste navegador.</p></div><span className="badge">Somente nesta cópia</span></div><div className="commercial-grid"><Stat label="Clientes" value={db.clients.length} /><Stat label="Ordens de serviço" value={db.orders.length} /><Stat label="Usuários" value={db.users.length} /><Stat label="Armazenamento" value="Local" /></div><p className="footnote">Os dados deste navegador não sincronizam com o sistema publicado.</p></section><section className="panel" style={{ marginTop: 16 }}><div className="panel-head"><div><h2>Exportar registros</h2><p className="panel-note">Baixe uma cópia dos dados cadastrados.</p></div><button className="button soft" onClick={() => { const url = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: "application/json" })); const a = document.createElement("a"); a.href = url; a.download = "acre-fardas-dados.json"; a.click(); URL.revokeObjectURL(url); }}>Baixar JSON</button></div></section></>;
  } else {
    const late = openOrders.filter((o) => o.due < today()); const next = openOrders.filter((o) => o.due >= today() && o.due <= new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA")); const readyOrders = openOrders.filter((o) => o.stage === "pronta");
    const endPeriod = period === "month" ? today().slice(0, 7) : today().slice(0, 4);
    const reportOrders = openOrders.filter((o) => period === "all" || (period === "month" ? o.created.slice(0, 7) === endPeriod : o.created.slice(0, 4) === endPeriod));
    const limit = new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA");
    const agenda = openOrders.filter((o) => agendaFilter === "late" ? o.due < today() : agendaFilter === "week" ? o.due >= today() && o.due <= limit : agendaFilter === "ready" ? o.stage === "pronta" : o.due <= limit).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
    content = <><section className="hero"><div><h1>Painel gerencial</h1><p>Acompanhe prazos, produção e recebimentos da Acre Fardas.</p></div><a className="shared" href="#dados"><i />Dados compartilhados</a></section><div className="stat-grid"><Stat label="OS em aberto" value={openOrders.length} note={`${openOrders.reduce((n, o) => n + o.pieces, 0)} peças nessas OS`} /><Stat label="OS atrasadas" value={late.length} note="Prazo vencido e OS ainda aberta" /><Stat label="Próximos 7 dias" value={next.length} note="Prazos de hoje até daqui a 7 dias" /><Stat label="Prontas para entrega" value={readyOrders.length} note="Aguardando envio ou retirada" accent /></div><div className="section-grid"><section className="panel"><div className="panel-head"><div><h2>Filas de produção</h2><p className="panel-note">Peças disponíveis para baixa por etapa.</p></div></div><ul className="queue-list">{stages.slice(0, 4).map((s) => { const list = openOrders.filter((o) => o.stage === s.id); return <li key={s.id}><a className="queue-name" href={`#quadro/${s.id}`}><span className="queue-dot" />{s.label}</a><a className="queue-count" href={`#quadro/${s.id}`}>{list.reduce((n, o) => n + o.pieces, 0)} peças · {list.length} OS</a></li>; })}</ul><p className="footnote">Uma OS pode aparecer em mais de uma fila. A conferência é liberada quando a OS inteira está pronta.</p></section><section className="panel"><div className="panel-head"><div><h2>Agenda de entregas</h2><p className="panel-note">Abra uma OS para ver a ficha do pedido.</p></div><select className="toolbar-select" value={agendaFilter} onChange={(e) => setAgendaFilter(e.target.value)}><option value="due">Atrasados e próximos</option><option value="late">Atrasados</option><option value="week">Próximos 7 dias</option><option value="ready">Prontas para entrega</option></select></div>{agenda.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>OS / CLIENTE</th><th>PRAZO</th><th>ETAPA</th></tr></thead><tbody>{agenda.map((o) => <tr key={o.id}><td><button className="tool-button" onClick={() => detail(o.id)}>{o.code} · {o.clientName}</button></td><td>{fmtDate(o.due)}</td><td><span className="badge">{stageLabel(o.stage)}</span></td></tr>)}</tbody></table></div> : <div className="empty-state"><strong>Nenhuma OS neste filtro</strong></div>}</section></div><section className="panel"><div className="panel-head"><div><h2>Pedidos e recebimentos</h2><p className="panel-note">Período pela data do pedido.</p></div><label>Pedidos de &nbsp;<select className="toolbar-select" value={period} onChange={(e) => setPeriod(e.target.value)}><option value="all">Todo o histórico</option><option value="month">Este mês</option><option value="year">Este ano</option></select></label></div><div className="commercial-grid"><Stat label="Pedidos registrados" value={reportOrders.length} note={`${reportOrders.reduce((n, o) => n + o.pieces, 0)} peças · ${new Set(reportOrders.map((o) => o.clientId)).size} clientes`} /><Stat label="Valor dos pedidos" value={money(reportOrders.reduce((n, o) => n + o.total, 0))} note="Total das OS do período" /><Stat label="Valor recebido" value={money(reportOrders.reduce((n, o) => n + o.paid, 0))} note="Informado nas fichas" /><Stat label="Saldo a receber" value={money(reportOrders.reduce((n, o) => n + o.total - o.paid, 0))} note="Valor dos pedidos menos o recebido" /></div><div className="dashboard-link"><a className="link" href="#apontamentos">Apontamentos</a></div></section></>;
  }

  const detailOrder = (stage?: StageId) => {
    if (!selectedOrder) return;
    setDb((prev) => ({ ...prev, orders: prev.orders.map((o) => o.id !== selectedOrder.id || !stage || o.stage === stage ? o : { ...o, stage, logs: [...o.logs, { at: today(), code: o.code, stage: stageLabel(stage), note: stage === "entregue" ? "Pedido marcado como entregue" : `Etapa atualizada para ${stageLabel(stage)}`, by: prev.session?.name ?? "Administrador" }] }) }));
    setModal(null); notify("Etapa da OS atualizada");
  };
  const labelMap: Record<string, string> = { dashboard: "Painel gerencial", quadro: "Quadro de pedidos", clientes: "Clientes", usuarios: "Gerenciar usuários", apontamentos: "Apontamentos", dados: "Dados compartilhados" };

  return <><header className="topbar"><button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">☰</button><Brand /><div className="crumb"><span>Área de trabalho</span><span>›</span><strong>{labelMap[route] ?? "Quadro de pedidos"}</strong></div><div className="top-spacer" /><div className="userbox"><div className="avatar">AF</div><div><div className="user-name">{db.session.name}</div><div className="user-role">{db.session.role}</div></div></div><button className="text-button" onClick={() => setDb((prev) => ({ ...prev, session: null }))}>Sair</button></header><div className={`layout ${mobileMenu ? "mobile-open" : ""}`}><aside className="sidebar"><div className="side-label">FLUXO DE PEDIDOS</div><Nav href="#dashboard" active={route === "dashboard"}>▦ Painel gerencial</Nav><Nav href="#quadro" active={route === "quadro"}>▤ Quadro de pedidos</Nav><div className="nav-separator" /><Nav href="#clientes" active={route === "clientes"}>♧ Clientes</Nav><Nav href="#usuarios" active={route === "usuarios"}>♙ Gerenciar usuários</Nav><div className="sidebar-bottom"><small>Acre Fardas · Painel de produção<br /><span className="status-dot">● Dados locais no navegador</span></small></div></aside><main className="main">{content}</main></div><div id="toast" className={toast ? "show" : ""} role="status">{toast}</div>
    {modal && modal.kind !== "detail" && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}><section className="modal" role="dialog" aria-modal="true"><header className="modal-head"><div><div className="modal-brand">ACRE FARDAS</div><h2>{modal.kind === "client" ? modal.record ? "Editar cliente" : "Novo cliente" : modal.kind === "user" ? modal.record ? "Editar usuário" : "Novo usuário" : modal.record ? "Editar ordem de serviço" : "Nova ordem de serviço"}</h2><p>Registre as informações para acompanhar o trabalho.</p></div><button className="icon-close" onClick={() => setModal(null)}>×</button></header><form onSubmit={saveRecord}><div className="modal-body">{modal.kind === "client" && <><Field label="Nome / razão social"><input name="name" required defaultValue={modal.record?.name} /></Field><Field label="Telefone"><input name="phone" defaultValue={modal.record?.phone} /></Field><Field label="Endereço"><input name="address" defaultValue={modal.record?.address} /></Field><Field label="Bairro"><input name="district" defaultValue={modal.record?.district} /></Field></>}{modal.kind === "user" && <><Field label="Nome"><input name="name" required defaultValue={modal.record?.name} /></Field><Field label="E-mail"><input name="email" type="email" required defaultValue={modal.record?.email} /></Field><Field label="Perfil de acesso"><select name="role" defaultValue={modal.record?.role ?? "Atendente"}>{["Administrador", "Atendente", "Confecção", "Cortador", "Operador de sublimação"].map((r) => <option key={r}>{r}</option>)}</select></Field></>}{modal.kind === "order" && <><Field label="Cliente"><select name="clientId" defaultValue={modal.record?.clientId ?? ""}><option value="">Selecione um cliente</option>{db.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Field label="Ou cadastrar novo cliente"><input name="newClient" placeholder="Nome do cliente" /></Field><Field label="Tipo de tecido"><input name="fabric" placeholder="Ex.: malha" /></Field><Field label="Cor do tecido"><input name="color" placeholder="Ex.: branco" /></Field><Field label="Tipo de gola"><input name="collar" placeholder="Ex.: redonda" /></Field><Field label="Tipo de estampa"><select name="print"><option value="silk">Silk</option><option value="sublimação total">Sublimação total</option><option value="bordado">Bordado</option><option value="outro">Outro</option></select></Field><Field label="Prazo de entrega"><input name="due" type="date" required defaultValue={modal.record?.due} /></Field><Field label="Descrição do pedido"><input name="description" required defaultValue={modal.record?.description} /></Field><div className="form-grid"><Field label="Formato"><select name="format"><option>Unissex</option><option>Masculino</option><option>Feminino</option><option>Infantil</option></select></Field><Field label="Tamanho"><select name="size"><option>P</option><option>M</option><option>G</option><option>GG</option></select></Field><Field label="Quantidade"><input name="quantity" type="number" min="1" required defaultValue={modal.record?.pieces ?? 1} /></Field><Field label="Modalidade de entrega"><select name="delivery"><option value="entrega">Entrega</option><option value="retirada">Retirada</option></select></Field><Field label="Etapa atual"><select name="stage" defaultValue={modal.record?.stage ?? "corte"}>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field><Field label="Valor total (R$)"><input name="total" type="number" min="0" step="0.01" defaultValue={modal.record?.total} /></Field><Field label="Valor recebido (R$)"><input name="paid" type="number" min="0" step="0.01" defaultValue={modal.record?.paid} /></Field><Field label="Forma de pagamento"><select name="payment"><option value="pix">Pix</option><option value="dinheiro">Dinheiro</option><option value="cartão">Cartão</option></select></Field><Field label="Arte do pedido"><input name="art" type="file" accept="image/*" /></Field></div><Field label="Observações"><textarea name="notes" defaultValue={modal.record?.notes} /></Field></>}{modal.kind === "order" && !db.clients.length && <div className="badge warning">Cadastre um cliente antes de abrir uma OS.</div>}</div><footer className="modal-foot"><button type="button" className="button" onClick={() => setModal(null)}>Cancelar</button><button className="button primary" type="submit">Salvar</button></footer></form></section></div>}
    {selectedOrder && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}><section className="modal" role="dialog" aria-modal="true"><header className="modal-head"><div><div className="modal-brand">ORDEM DE SERVIÇO · {selectedOrder.code}</div><h2>{selectedOrder.clientName}</h2><p>{selectedOrder.description}</p></div><button className="icon-close" onClick={() => setModal(null)}>×</button></header><div className="modal-body"><div className="commercial-grid"><Stat label="Prazo" value={fmtDate(selectedOrder.due)} /><Stat label="Produção" value={`${selectedOrder.pieces} peças`} /><Stat label="Valor do pedido" value={money(selectedOrder.total)} /><Stat label="Recebido" value={money(selectedOrder.paid)} /></div><Field label="Etapa de produção"><select id="detail-stage" defaultValue={selectedOrder.stage}>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}<option value="entregue">Entregue</option></select></Field>{selectedOrder.notes && <p className="footnote">{selectedOrder.notes}</p>}<div className="section-label">HISTÓRICO</div>{selectedOrder.logs.slice().reverse().map((l, i) => <p className="footnote" key={i}>{fmtDate(l.at)} · {l.stage} — {l.note} · {l.by}</p>)}</div><footer className="modal-foot"><button className="button danger" onClick={() => { if (confirm("Excluir esta ordem de serviço?")) { setDb((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== selectedOrder.id) })); setModal(null); notify("OS excluída"); } }}>Excluir OS</button><span style={{ flex: 1 }} /><button className="button" onClick={() => setModal(null)}>Fechar</button><button className="button primary" onClick={() => detailOrder((document.getElementById("detail-stage") as HTMLSelectElement).value as StageId)}>Atualizar etapa</button></footer></section></div>}
  </>;
}

function Brand() { return <div className="brand"><div className="brand-mark"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m16 4 11 6-11 6L5 10l11-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="m5 15 11 6 11-6M5 20l11 6 11-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div><div className="brand-name">Acre Fardas</div><div className="brand-sub">GESTÃO DE MALHARIA</div></div></div>; }
function Nav({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) { return <a className={`nav-link ${active ? "active" : ""}`} href={href}><span>{children}</span></a>; }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div className="field"><label>{label}</label>{children}</div>; }
function Stat({ label, value, note, accent = false }: { label: string; value: React.ReactNode; note?: string; accent?: boolean }) { return <article className={`stat-card ${accent ? "accent" : ""}`}><div className="stat-label">{label}</div><div className="stat-value">{value}</div>{note && <div className="stat-foot">{note}</div>}</article>; }
function Empty({ colSpan, title }: { colSpan: number; title: string }) { return <tr><td className="table-empty" colSpan={colSpan}><strong>{title}</strong></td></tr>; }
