import { PageHeader } from "@/components/ui";
import { salvarCliente } from "@/features/clientes/actions";
import { createClient } from "@/lib/supabase/server";

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data: clientes } = await supabase
    .from("clientes")
    .select("id, nome, telefone, email, documento, endereco, bairro, criado_em")
    .order("nome");

  return (
    <>
      <PageHeader
        eyebrow="CADASTROS"
        title="Clientes"
        subtitle="Um cadastro de cliente com vários pedidos vinculados."
      />
      <div className="section-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Novo cliente</h2>
              <p className="panel-note">Cadastre os dados usados nas ordens de serviço.</p>
            </div>
          </div>
          <form action={salvarCliente} className="form-grid">
            <input type="hidden" name="id" value="" />
            <label className="field"><span>Nome / razão social</span><input name="nome" required /></label>
            <label className="field"><span>Telefone</span><input name="telefone" /></label>
            <label className="field"><span>E-mail</span><input name="email" type="email" /></label>
            <label className="field"><span>Documento</span><input name="documento" /></label>
            <label className="field"><span>Endereço</span><input name="endereco" /></label>
            <label className="field"><span>Bairro</span><input name="bairro" /></label>
            <button className="button primary" type="submit">Cadastrar cliente</button>
          </form>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Clientes cadastrados</h2>
              <p className="panel-note">{clientes?.length ?? 0} registros</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>NOME</th><th>CONTATO</th><th>DOCUMENTO</th></tr></thead>
              <tbody>
                {(clientes ?? []).map((cliente) => (
                  <tr key={cliente.id}>
                    <td><strong>{cliente.nome}</strong></td>
                    <td>{cliente.telefone || cliente.email || "—"}</td>
                    <td>{cliente.documento || "—"}</td>
                  </tr>
                ))}
                {!clientes?.length && (
                  <tr><td colSpan={3}>Nenhum cliente cadastrado.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
