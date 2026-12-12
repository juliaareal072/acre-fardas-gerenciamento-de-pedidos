import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { ModalNovoPedido } from "@/features/pedidos/components/modal-novo-pedido";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const situacoesAbertas = ["pedido", "formalizada", "em_producao", "producao_concluida"];
const rotulosSituacao: Record<string, string> = {
  pedido: "Pedido",
  formalizada: "Formalizada",
  em_producao: "Em produção",
  producao_concluida: "Produção concluída",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

function primeiroParametro(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

function dataHojeNoAcre() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Rio_Branco",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const parte = (tipo: string) => partes.find((item) => item.type === tipo)?.value ?? "";
  return `${parte("year")}-${parte("month")}-${parte("day")}`;
}

function diferencaEmDias(data: string, hoje: string) {
  return Math.round((Date.parse(`${data}T00:00:00Z`) - Date.parse(`${hoje}T00:00:00Z`)) / 86_400_000);
}

function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function parametrosHref(params: URLSearchParams, valores: Record<string, string>) {
  const proximo = new URLSearchParams(params);
  for (const [chave, valor] of Object.entries(valores)) {
    if (valor) proximo.set(chave, valor);
    else proximo.delete(chave);
  }
  const query = proximo.toString();
  return `/atendimento/pedidos${query ? `?${query}` : ""}`;
}

export default async function PedidosPage({ searchParams }: { searchParams: SearchParams }) {
  const parametros = await searchParams;
  const busca = (primeiroParametro(parametros.busca) ?? "").trim();
  const situacao = primeiroParametro(parametros.situacao) ?? "";
  const prazo = primeiroParametro(parametros.prazo) ?? "";
  const ordenacao = primeiroParametro(parametros.ordenacao) === "prazo" ? "prazo" : "recentes";
  const aba = primeiroParametro(parametros.aba) === "finalizados" ? "finalizados" : "abertos";
  const queryParams = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (typeof valor === "string") queryParams.set(chave, valor);
  }
  queryParams.delete("modal");

  const supabase = await createClient();
  const [clientes, tecidos, cores, golas, mangas, modelos, tamanhos, estampas] = await Promise.all([
    supabase.from("clientes").select("id,nome").order("nome"),
    supabase.from("tecidos").select("id,nome").eq("ativo", true).order("nome"),
    supabase.from("cores").select("id,nome,amostra").eq("ativo", true).order("nome"),
    supabase.from("golas").select("id,nome").eq("ativo", true).order("nome"),
    supabase.from("mangas").select("id,nome").eq("ativo", true).order("nome"),
    supabase.from("modelos").select("id,nome").eq("ativo", true).order("nome"),
    supabase.from("tamanhos").select("id,nome").eq("ativo", true).order("nome"),
    supabase.from("tipos_estampa").select("id,nome").eq("ativo", true).order("nome"),
  ]);
  const { data: pedidos, error } = await supabase
    .from("ordens_servico")
    .select("id, numero, situacao, prazo_entrega, observacoes, atualizado_em, clientes (nome), itens_os (quantidade)")
    .order("atualizado_em", { ascending: false });

  const hoje = dataHojeNoAcre();
  const textoBusca = busca.toLocaleLowerCase("pt-BR");
  const todosPedidos = (pedidos ?? []).map((pedido) => {
    const cliente = Array.isArray(pedido.clientes) ? pedido.clientes[0] : pedido.clientes;
    const itens = pedido.itens_os ?? [];
    return {
      ...pedido,
      clienteNome: cliente?.nome ?? "Cliente não informado",
      quantidadeTotal: itens.reduce((total, item) => total + item.quantidade, 0),
    };
  });

  const filtrados = todosPedidos.filter((pedido) => {
    const correspondeBusca = !textoBusca || [pedido.numero, pedido.clienteNome, pedido.observacoes ?? ""]
      .some((valor) => valor.toLocaleLowerCase("pt-BR").includes(textoBusca));
    const correspondeSituacao = !situacao || pedido.situacao === situacao;
    const dias = pedido.prazo_entrega ? diferencaEmDias(pedido.prazo_entrega, hoje) : null;
    const correspondePrazo = prazo === "atrasados"
      ? dias !== null && dias < 0
      : prazo === "proximos"
        ? dias !== null && dias >= 0 && dias <= 7
        : true;
    return correspondeBusca && correspondeSituacao && correspondePrazo;
  });

  const abertos = filtrados.filter((pedido) => situacoesAbertas.includes(pedido.situacao));
  const finalizados = filtrados.filter((pedido) => pedido.situacao === "entregue" || pedido.situacao === "cancelada");
  const pedidosAbertosTotal = todosPedidos.filter((pedido) => situacoesAbertas.includes(pedido.situacao));
  const quantidadePecasEmAndamento = pedidosAbertosTotal.reduce((total, pedido) => total + pedido.quantidadeTotal, 0);
  const listaVisivel = aba === "finalizados" ? finalizados : abertos;
  const pedidosAbertosOrdenados = ordenacao === "prazo"
    ? [...listaVisivel].sort((a, b) => (a.prazo_entrega ?? "9999-12-31").localeCompare(b.prazo_entrega ?? "9999-12-31"))
    : listaVisivel;

  const filtroStatus = situacao && Object.hasOwn(rotulosSituacao, situacao) ? situacao : "";
  const criarPedido = "/atendimento/pedidos?modal=nova";

  return (
    <>
      <PageHeader
        eyebrow="ATENDIMENTO"
        title="Pedidos em aberto"
        subtitle="Do primeiro atendimento à entrega, acompanhe cada pedido."
        action={<Link className="button primary" href={criarPedido}>＋ Criar pedido</Link>}
      />
      {primeiroParametro(parametros.modal) === "nova" && <ModalNovoPedido catalogos={{ clientes: clientes.data ?? [], tecidos: tecidos.data ?? [], cores: cores.data ?? [], golas: golas.data ?? [], mangas: mangas.data ?? [], modelos: modelos.data ?? [], tamanhos: tamanhos.data ?? [], estampas: estampas.data ?? [] }} />}

      <section className="orders-toolbar" aria-label="Filtros de pedidos">
        <nav className="orders-tabs" aria-label="Situação dos pedidos">
          <Link className={`orders-tab ${aba === "abertos" ? "active" : ""}`} href={parametrosHref(queryParams, { aba: "abertos" })}>
            Em aberto <span>{pedidosAbertosTotal.length}</span>
          </Link>
          <Link className={`orders-tab ${aba === "finalizados" ? "active" : ""}`} href={parametrosHref(queryParams, { aba: "finalizados" })}>Finalizados</Link>
        </nav>
        <p className="orders-summary"><strong>{pedidosAbertosTotal.length} pedidos</strong> · {quantidadePecasEmAndamento} peças em andamento</p>

        <form className="orders-filters" method="get">
          {aba === "finalizados" && <input type="hidden" name="aba" value="finalizados" />}
          <label className="orders-search"><span className="sr-only">Buscar por número, cliente ou observações</span><input name="busca" type="search" placeholder="Buscar pedido, cliente..." defaultValue={busca} /></label>
          <label><span className="sr-only">Filtrar por situação</span><select name="situacao" defaultValue={filtroStatus}><option value="">Todas as situações</option>{Object.entries(rotulosSituacao).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}</select></label>
          <label><span className="sr-only">Filtrar por prazo</span><select name="prazo" defaultValue={prazo}><option value="">Qualquer prazo</option><option value="atrasados">Atrasados</option><option value="proximos">Próximos 7 dias</option></select></label>
          <label><span className="sr-only">Ordenar pedidos</span><select name="ordenacao" defaultValue={ordenacao}><option value="recentes">Mais recentes</option><option value="prazo">Menor prazo</option></select></label>
          <button className="button" type="submit">Filtrar</button>
        </form>
      </section>

      {error ? (
        <section className="orders-empty"><h2>Não foi possível carregar os pedidos</h2><p>Tente novamente em instantes.</p></section>
      ) : pedidosAbertosOrdenados.length ? (
        <section className="orders-grid" aria-label={aba === "finalizados" ? "Pedidos finalizados" : "Pedidos em aberto"}>
          {pedidosAbertosOrdenados.map((pedido) => {
            const dias = pedido.prazo_entrega ? diferencaEmDias(pedido.prazo_entrega, hoje) : null;
            const prazoTexto = dias === null
              ? "Prazo não informado"
              : dias < 0
                ? `Atrasado há ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "dia" : "dias"}`
                : `${dias} ${dias === 1 ? "dia" : "dias"} restantes`;
            const titulo = `Pedido de ${pedido.clienteNome}`;

            return (
              <article className="order-card" key={pedido.id}>
                <div className="order-card-head">
                  <p className="order-reference">OS {pedido.numero} <span>·</span> {pedido.clienteNome}</p>
                  <span className={`order-status ${pedido.situacao === "cancelada" ? "cancelled" : ""}`}>{rotulosSituacao[pedido.situacao] ?? pedido.situacao}</span>
                </div>
                <h2>{titulo}</h2>
                <div className="order-card-info">
                  <div className="order-quantity"><span>QTD</span><strong>{pedido.quantidadeTotal}</strong></div>
                  <p className={dias !== null && dias < 0 ? "order-deadline overdue" : "order-deadline"}>
                    <strong>{prazoTexto}</strong>{pedido.prazo_entrega && <> · {formatarData(pedido.prazo_entrega)}</>}
                  </p>
                </div>
                <div className="order-card-actions">
                  <Link className="button" href={`/atendimento/pedidos/${pedido.id}?editar=1`}>Editar</Link>
                  <Link className="button primary" href={`/atendimento/pedidos/${pedido.id}`}>Consultar</Link>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="orders-empty">
          <div className="orders-empty-icon" aria-hidden="true">▤</div>
          <h2>{busca || situacao || prazo ? "Nenhum pedido encontrado" : aba === "finalizados" ? "Nenhum pedido finalizado ainda" : "Tudo em dia por aqui"}</h2>
          <p>{busca || situacao || prazo ? "Ajuste os filtros ou a busca para ver outros pedidos." : "Quando houver pedidos, eles aparecerão aqui para acompanhamento."}</p>
          <Link className="button primary" href={criarPedido}>＋ Criar pedido</Link>
        </section>
      )}
    </>
  );
}
