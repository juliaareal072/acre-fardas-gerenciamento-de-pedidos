import { useEffect, useRef } from "react";
import Link from "next/link";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { calcularTotalPecas } from "@/features/pedidos/domain";
import { etapas, filtroDaRota, numeroOS, situacoes, type Distribuicao, type Item } from "./quadro";
import styles from "./quadro.module.css";

const rotulos: Record<string, string> = {
  pix: "PIX", dinheiro: "Dinheiro", cartao: "Cartão", pendente: "Pendente", pago: "Pago",
  parcial: "Parcial", entrega: "Entrega", retirada: "Retirada", sublimacao: "Sublimação",
  bloqueado: "Bloqueado", liberado: "Liberado", em_andamento: "Em andamento", concluido: "Concluído",
};

function rotulo(valor?: string | null) {
  return valor ? rotulos[valor] ?? valor : "Não informado";
}

function Especificacoes({ item }: { item: Item }) {
  return (
    <div className={styles.especificacoes}>
      <span>{item.tecidos?.nome ?? "Tecido não informado"} · {item.cores && (
        <i aria-hidden="true" style={{ backgroundColor: item.cores.amostra }} />
      )} {item.cores?.nome ?? "Cor não informada"}</span>
      <span>Gola: {item.golas?.nome ?? "—"} · Manga: {item.mangas?.nome ?? "—"}</span>
      <span>Tipo de estampa: {item.tipos_estampa?.nome ?? "—"}</span>
      {item.etapas_item?.map((registro) => {
        const etapa = filtroDaRota(registro.etapa);
        const nome = etapa && etapa !== "finalizado" ? etapas[etapa] : rotulo(registro.etapa);
        return (
          <span key={registro.etapa}>{nome}: {rotulo(registro.situacao)} · {registro.quantidade_concluida} de {registro.quantidade_autorizada}</span>
        );
      })}
    </div>
  );
}

export function Ficha({ linha, aoFechar }: { linha: Distribuicao; aoFechar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const { os, grupos, incompleta, finalizada } = linha;
  const total = calcularTotalPecas(os.itens_os);
  const saldo = os.valor_total != null && os.valor_recebido != null ? os.valor_total - os.valor_recebido : null;
  useEffect(() => {
    const elemento = dialogo.current!;
    elemento.showModal();
    return () => elemento.close();
  }, []);

  return (
    <dialog ref={dialogo} className={styles.ficha} aria-labelledby="titulo-os"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.currentTarget.close();
        }
      }}
      onClose={(event) => { if (!event.currentTarget.open) aoFechar(); }}>
      <header>
        <h2 id="titulo-os">{numeroOS(os.numero)} · {os.clientes?.nome ?? "Cliente não informado"}</h2>
        <button type="button" aria-label="Fechar ficha" onClick={() => dialogo.current?.close()}>×</button>
      </header>
      <div className={styles.corpo}>
        {os.descricao && <p>{os.descricao}</p>}
        <dl>
          <div><dt>Prazo</dt><dd>{os.prazo_entrega ? formatarData(os.prazo_entrega) : "Não informado"}</dd></div>
          <div><dt>Entrega</dt><dd>{rotulo(os.entrega)}</dd></div>
          <div><dt>Situação</dt><dd>{situacoes[os.situacao]}</dd></div>
          {"valor_total" in os && (
            <>
              <div><dt>Valor total</dt><dd>{os.valor_total != null ? formatarMoeda(os.valor_total) : "Não informado"}</dd></div>
              <div><dt>Saldo</dt><dd>{saldo !== null ? formatarMoeda(saldo) : "Não informado"}</dd></div>
              <div><dt>Pagamento</dt><dd>{rotulo(os.situacao_pagamento)}{os.forma_pagamento && ` · ${rotulo(os.forma_pagamento)}`}</dd></div>
            </>
          )}
        </dl>
        <h3>Andamento</h3>
        {finalizada ? <p>{situacoes[os.situacao]}</p> : (
          <>
            {Array.from(grupos, ([etapa, grupo]) => (
              <p key={etapa}>{etapas[etapa]} · {grupo.quantidade} {grupo.quantidade === 1 ? "peça" : "peças"}</p>
            ))}
            {incompleta && <p>Há peças sem etapa confirmada.</p>}
          </>
        )}
        <h3>Itens · {total} {total === 1 ? "peça" : "peças"}</h3>
        {os.itens_os.length ? (
          <table>
            <thead><tr><th>Formato</th><th>Tamanho</th><th>Quantidade</th><th>Especificações</th></tr></thead>
            <tbody>
              {os.itens_os.map((item, indice) => (
                <tr key={item.id}>
                  <td data-label="Formato">{item.modelos?.nome ?? "—"}</td>
                  <td data-label="Tamanho">{item.tamanhos?.nome ?? "—"}</td>
                  <td data-label="Quantidade">{item.quantidade}</td>
                  <td data-label={`Item ${indice + 1}`}><Especificacoes item={item} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>Nenhum item disponível.</p>}
        {os.observacoes && <><h3>Observações</h3><p>{os.observacoes}</p></>}
        {os.temArte !== undefined && (
          <>
            <h3>Arte</h3>
            {os.temArte ? <a className={styles.botao} href={`/acompanhamento/arte/${os.id}`} download>Baixar arte</a> :
              <p>Nenhuma arte anexada.</p>}
          </>
        )}
      </div>
      <footer>
        <button className={styles.botao} type="button" onClick={() => dialogo.current?.close()}>Cancelar</button>
        {os.podeEditar && (
          <Link className={styles.botao} href={`/atendimento/pedidos/${os.id}?editar=1`}>Editar ficha</Link>
        )}
      </footer>
    </dialog>
  );
}
