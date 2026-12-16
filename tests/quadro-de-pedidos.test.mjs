import assert from "node:assert/strict";
import test from "node:test";
import { acessoAoQuadro } from "../src/lib/permissoes.ts";
import {
  consultar, diasAtePrazo, distribuir, etapas, filtroDaRota, hojeNoAcre,
} from "../src/features/acompanhamento/quadro.ts";

// Entradas sintéticas isoladas do Supabase e dos componentes da aplicação.
const hoje = "2026-12-16";
const filtros = { busca: "", etapa: "", prazo: "", ordem: "recentes" };
function andamento(etapa, autorizada, concluida = 0, situacao = "liberado") {
  return { etapa, quantidade_autorizada: autorizada, quantidade_concluida: concluida, situacao };
}

function ordem(id, alteracoes = {}) {
  return {
    id, numero: id, situacao: "em_producao", criado_em: hoje, prazo_entrega: null,
    clientes: { nome: id }, itens_os: [], ...alteracoes,
  };
}

const azul = { nome: "Azul", amostra: "#0000ff" };
const verde = { nome: "Verde", amostra: "#00ff00" };
const dividida = ordem("1", {
  prazo_entrega: "2026-12-15", descricao: "Consulta",
  itens_os: [
    { id: "a", cores: azul, quantidade: 20, etapas_item: [
      andamento("corte", 20, 5, "em_andamento"), andamento("confeccao", 5),
    ] },
    { id: "b", cores: verde, quantidade: 15, etapas_item: [andamento("corte", 15)] },
    { id: "c", cores: azul, quantidade: 10, etapas_item: [andamento("corte", 10)] },
  ],
});

test("CA18 / CA33: uma OS por etapa, cores distintas e 45 peças sem duplicar", () => {
  const linha = distribuir(dividida);
  assert.equal(linha.incompleta, false);
  assert.equal(linha.grupos.size, 2);
  assert.deepEqual(linha.grupos.get("corte"), { quantidade: 40, cores: [azul, verde] });
  assert.deepEqual(linha.grupos.get("confeccao"), { quantidade: 5, cores: [azul] });
  const filtro = { ...filtros, etapa: "corte", busca: "CONSULTA", prazo: "atrasados" };
  const resultado = consultar([linha, distribuir(ordem("2"))], filtro, hoje);
  assert.deepEqual(resultado, [linha]);
  assert.equal(resultado[0].grupos.get("confeccao").quantidade, 5);
  assert.equal(consultar([linha], { ...filtro, prazo: "hoje" }, hoje).length, 0);
});

test("CA18: não inventar etapas para OS incompletas, bloqueadas ou com saldos incompatíveis", () => {
  for (const registros of [
    undefined, [], [andamento("corte", 3, 0, "bloqueado")],
    [andamento("corte", 3, 3, "concluido")], [andamento("sublimacao", 3)],
    [andamento("corte", 3), andamento("confeccao", 3)], [andamento("corte", 2, 3)],
  ]) {
    const linha = distribuir(ordem("1", { itens_os: [{ quantidade: 3, etapas_item: registros }] }));
    assert.equal(linha.incompleta, true);
    assert.equal(linha.grupos.size, 0);
    assert.deepEqual(consultar([linha], filtros, hoje), [linha]);
  }
});

test("CA03: prazos no Acre, data ausente, sete dias e ordenação", () => {
  assert.equal(hojeNoAcre(new Date("2026-12-17T04:59:59Z")), hoje);
  assert.equal(hojeNoAcre(new Date("2026-12-17T05:00:00Z")), "2026-12-17");
  assert.equal(diasAtePrazo(null, hoje), null);
  const dados = [ordem("Z"), ordem("A", { prazo_entrega: hoje }),
    ordem("C", { prazo_entrega: "2026-12-23" }),
    ordem("B", { prazo_entrega: "2026-12-24", criado_em: "2026-12-17" })].map(distribuir);
  const ids = (valor) => consultar(dados, { ...filtros, ...valor }, hoje).map(({ os }) => os.id);
  assert.deepEqual(ids({ prazo: "proximos" }), ["A", "C"]);
  assert.deepEqual(ids({ prazo: "hoje" }), ["A"]);
  assert.deepEqual(ids({ prazo: "atrasados" }), []);
  assert.deepEqual(ids({ ordem: "cliente" }), ["A", "B", "C", "Z"]);
  assert.deepEqual(ids({ ordem: "prazo" }), ["A", "C", "B", "Z"]);
  assert.equal(ids({})[0], "B");
  assert.deepEqual(ids({ busca: "OS Z" }), ["Z"]);
});

test("CA03 / CA18: seis colunas, links antigos e finalizados fora da demanda ativa", () => {
  assert.equal(Object.keys(etapas).length, 6);
  assert.equal(filtroDaRota("pronta"), "entrega");
  assert.equal(filtroDaRota("corte"), "corte");
  assert.equal(filtroDaRota("apontamentos"), "");
  const dados = ["entregue", "cancelada"].map(situacao => distribuir({ ...dividida, situacao }));
  assert.deepEqual(consultar(dados, filtros, hoje), []);
  assert.equal(consultar(dados, { ...filtros, etapa: "finalizado" }, hoje).length, 2);
  assert.ok(dados.every(linha => !linha.grupos.size));
});

test("CA11 / CA27: acesso comercial e à arte por perfil ativo", () => {
  for (const papel of ["administrador", "atendente", "sublimacao", "cortador", "confeccao"]) {
    assert.equal(acessoAoQuadro(papel, false), null);
    const acesso = acessoAoQuadro(papel, true);
    assert.equal(acesso.comercial, ["administrador", "atendente"].includes(papel));
    assert.equal(acesso.arte, ["administrador", "atendente", "sublimacao"].includes(papel));
  }
  assert.equal(acessoAoQuadro("desconhecido", true), null);
});
