"use client";

import { useMemo, useState } from "react";
import { formatarData } from "@/lib/formatadores";
import { Ficha } from "./ficha";
import {
  consultar, diasAtePrazo, distribuir, etapas, numeroOS, situacoes,
  type Distribuicao, type Etapa, type FiltroEtapa, type Grupo, type Ordem,
} from "./quadro";
import styles from "./quadro.module.css";

const colunas = Object.keys(etapas) as Etapa[];

function contorno(cores: Grupo["cores"]) {
  const amostras = cores.map(({ amostra }) => /^#[\da-f]{6}$/i.test(amostra) ? amostra : "#c9d3d0");
  if (amostras.length < 2) return amostras[0] ?? "#dce6e3";
  const largura = 100 / amostras.length;
  const faixas = amostras.map((cor, i) => `${cor} ${i * largura}% ${(i + 1) * largura}%`);
  return `linear-gradient(to right, ${faixas.join(", ")})`;
}

function Prazo({ os, hoje, finalizada }: { os: Ordem; hoje: string; finalizada: boolean }) {
  const dias = diasAtePrazo(os.prazo_entrega, hoje);
  if (dias === null || !os.prazo_entrega) return <span>Prazo não informado</span>;
  if (dias < 0 && !finalizada) {
    return (
      <span className={styles.atraso} title={formatarData(os.prazo_entrega)}>
        <span aria-hidden="true">⚠</span> Atrasada há {-dias} {dias === -1 ? "dia" : "dias"}
      </span>
    );
  }
  return <span>Prazo: {dias === 0 ? "hoje" : formatarData(os.prazo_entrega)}</span>;
}

type Props = { ordens: Ordem[]; inicial: FiltroEtapa; hoje: string };

export function Quadro({ ordens, inicial, hoje }: Props) {
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState(inicial);
  const [prazo, setPrazo] = useState("");
  const [ordem, setOrdem] = useState("recentes");
  const [selecionada, setSelecionada] = useState<Distribuicao | null>(null);
  const dados = useMemo(() => ordens.map(distribuir), [ordens]);
  const resultados = consultar(dados, { busca, etapa, prazo, ordem }, hoje);
  const finalizados = etapa === "finalizado";
  const semEtapa = resultados.filter((linha) => linha.incompleta && !linha.finalizada);
  const semDistribuicao = etapa && !finalizados && dados.some((linha) => !linha.finalizada && linha.incompleta);

  function cartao(linha: Distribuicao, grupo?: Grupo) {
    const { os, finalizada } = linha;
    const numero = numeroOS(os.numero);
    return (
      <article key={os.id} className={styles.cartao} style={grupo ? { background: contorno(grupo.cores) } : undefined}>
        <div>
          <strong>{numero}</strong>
          <strong>{os.clientes?.nome ?? "Cliente não informado"}</strong>
          {grupo ? (
            <>
              <span>{grupo.quantidade} {grupo.quantidade === 1 ? "peça" : "peças"}</span>
              <span>{grupo.cores.map((cor) => cor.nome).join(" · ") || "Cor não informada"}</span>
            </>
          ) : <span>{situacoes[os.situacao]}</span>}
          <Prazo os={os} hoje={hoje} finalizada={finalizada} />
          <button type="button" className={styles.botao} aria-label={`Consultar ${numero}`}
            onClick={() => setSelecionada(linha)}>Consultar</button>
        </div>
      </article>
    );
  }

  return (
    <>
      <div className={styles.filtros} role="search" aria-label="Filtrar ordens de serviço">
        <input type="search" placeholder="Buscar por OS, cliente ou descrição" aria-label="Buscar por OS, cliente ou descrição"
          value={busca} onChange={(event) => setBusca(event.target.value)} />
        <select aria-label="Etapa" value={etapa} onChange={(event) => setEtapa(event.target.value as FiltroEtapa)}>
          <option value="">Todas as etapas</option>
          {colunas.map((id) => <option key={id} value={id}>{etapas[id]}</option>)}
          <option value="finalizado">Finalizado</option>
        </select>
        <select aria-label="Prazo" value={prazo} onChange={(event) => setPrazo(event.target.value)}>
          <option value="">Qualquer prazo</option>
          <option value="hoje">Para hoje</option>
          <option value="atrasados">Atrasados</option>
          <option value="proximos">Próximas entregas</option>
        </select>
        <select aria-label="Ordenação" value={ordem} onChange={(event) => setOrdem(event.target.value)}>
          <option value="recentes">Mais recentes</option>
          <option value="prazo">Prazo mais próximo</option>
          <option value="cliente">Cliente (A–Z)</option>
        </select>
      </div>
      {semDistribuicao && (
        <p className={styles.nota}>O filtro por etapa considera apenas peças com andamento registrado.
          Selecione “Todas as etapas” para consultar as demais OS.</p>
      )}
      {!resultados.length ? (
        <div className={styles.aviso} role="status">
          <strong>Nenhuma OS encontrada</strong>
          <span>Os pedidos em aberto aparecem aqui.</span>
        </div>
      ) : finalizados ? (
        <section aria-label="Pedidos finalizados" className={styles.lista}>
          {resultados.map((linha) => cartao(linha))}
        </section>
      ) : (
        <>
          <div className={styles.faixa} role="region" aria-label="Etapas das ordens de serviço" tabIndex={0}>
            {colunas.map((id) => {
              const lista = resultados.filter(({ grupos }) => grupos.has(id));
              return (
                <section key={id} className={styles.coluna} aria-label={etapas[id]}>
                  <h2>{etapas[id]} <span>{lista.length}</span></h2>
                  {lista.length ? lista.map((linha) => cartao(linha, linha.grupos.get(id))) :
                    <p>Nenhuma OS nesta etapa</p>}
                </section>
              );
            })}
          </div>
          {!!semEtapa.length && (
            <section aria-label="OS com distribuição pendente">
              <p className={styles.nota}>Estas OS têm peças sem etapa confirmada. Consulte a ficha para ver os itens e a situação do pedido.</p>
              <div className={styles.lista}>{semEtapa.map((linha) => cartao(linha))}</div>
            </section>
          )}
        </>
      )}
      {selecionada && <Ficha linha={selecionada} aoFechar={() => setSelecionada(null)} />}
    </>
  );
}
