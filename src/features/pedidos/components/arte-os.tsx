"use client";

import { useActionState } from "react";
import { substituirArteOrdemServico } from "@/features/pedidos/actions";
import { formatosDeArtePermitidos, limiteArteEmMegabytes } from "@/lib/config";

export function ArteOS({ osId, url, podeSubstituir }: { osId: string; url: string | null; podeSubstituir: boolean }) {
  const action = substituirArteOrdemServico.bind(null, osId);
  const [estado, submit, pendente] = useActionState(action, null);
  return <section className="panel"><h2>Arte da OS</h2>{url ? <p><a className="button" href={url} target="_blank" rel="noreferrer">Visualizar arte</a></p> : <p>Nenhuma arte anexada.</p>}{podeSubstituir && <form action={submit} className="form-grid"><label className="field"><span>{url ? "Substituir arte" : "Anexar arte"}</span><input name="arte" type="file" required accept={formatosDeArtePermitidos.map((ext)=>`.${ext}`).join(",")} onChange={(e)=>{const f=e.currentTarget.files?.[0];e.currentTarget.setCustomValidity(f&&f.size>limiteArteEmMegabytes*1024*1024?`Limite de ${limiteArteEmMegabytes} MB`:"");}}/><small>PNG, JPG ou PDF · até {limiteArteEmMegabytes} MB</small></label><button className="button primary" disabled={pendente}>{pendente?"Enviando…":"Salvar arte"}</button>{estado&&!estado.ok&&<p role="alert">{estado.mensagem}</p>}</form>}</section>;
}
