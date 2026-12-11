import { PageHeader } from "@/components/ui";
import { criarOrdemServico } from "@/features/pedidos/actions";
import { createClient } from "@/lib/supabase/server";

export default async function NovoPedidoPage() {
  const supabase = await createClient();
  const [clientes, tecidos, cores, golas, mangas, modelos, tamanhos, tiposEstampa] = await Promise.all([
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("tecidos").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("cores").select("id, nome, amostra").eq("ativo", true).order("nome"),
    supabase.from("golas").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("mangas").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("modelos").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("tamanhos").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("tipos_estampa").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="ATENDIMENTO"
        title="Nova ordem de serviço"
        subtitle="Informe as características exigidas para formalização."
      />
      <section className="panel">
        <form action={criarOrdemServico} className="form-grid">
          <label className="field">
            <span>Cliente</span>
            <select name="clienteId" required defaultValue="">
              <option value="" disabled>Selecione um cliente</option>
              {(clientes.data ?? []).map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>)}
            </select>
          </label>
          <label className="field"><span>Prazo de entrega</span><input name="prazoEntrega" type="date" required /></label>
          <label className="field"><span>Tipo de tecido</span><select name="tecidoId" required defaultValue=""><option value="" disabled>Selecione</option>{(tecidos.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Cor do tecido</span><select name="corId" required defaultValue=""><option value="" disabled>Selecione</option>{(cores.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Tipo de gola</span><select name="golaId" required defaultValue=""><option value="" disabled>Selecione</option>{(golas.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Tipo de manga</span><select name="mangaId" required defaultValue=""><option value="" disabled>Selecione</option>{(mangas.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Tipo de estampa</span><select name="tipoEstampaId" required defaultValue=""><option value="" disabled>Selecione</option>{(tiposEstampa.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Modelo</span><select name="modeloId" required defaultValue=""><option value="" disabled>Selecione</option>{(modelos.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Tamanho</span><select name="tamanhoId" required defaultValue=""><option value="" disabled>Selecione</option>{(tamanhos.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>
          <label className="field"><span>Quantidade</span><input name="quantidade" type="number" min="1" step="1" required /></label>
          <label className="field"><span>Observações</span><textarea name="observacoes" /></label>
          <label className="field"><span>Valor total (R$)</span><input name="valorTotal" type="number" min="0" step="0.01" /></label>
          <label className="field"><span>Forma de pagamento</span><select name="formaPagamento" defaultValue=""><option value="">Não informada</option><option value="pix">PIX</option><option value="dinheiro">Dinheiro</option><option value="cartao">Cartão</option></select></label>
          <label className="field"><span>Situação do pagamento</span><select name="situacaoPagamento" defaultValue="pendente"><option value="pendente">Pendente</option><option value="parcial">Parcial</option><option value="pago">Pago</option></select></label>
          <button className="button primary" type="submit">Criar OS</button>
        </form>
      </section>
    </>
  );
}
