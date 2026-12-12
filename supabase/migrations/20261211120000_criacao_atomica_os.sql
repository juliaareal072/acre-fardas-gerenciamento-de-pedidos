create or replace function public.criar_os(
  p_cliente_id uuid,
  p_prazo_entrega date,
  p_observacoes text,
  p_caracteristicas_gerais jsonb,
  p_valor_total numeric,
  p_forma_pagamento public.forma_pagamento,
  p_situacao_pagamento public.situacao_pagamento,
  p_itens jsonb,
  p_descricao text default null,
  p_entrega text default 'envio'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_os_id uuid;
  v_numero text;
  v_item jsonb;
begin
  if not (public.usuario_atual_e_administrador() or exists (
    select 1 from public.perfis where id = auth.uid() and papel = 'atendente' and ativo
  )) then raise exception 'Permissão insuficiente'; end if;
  if p_cliente_id is null or p_prazo_entrega is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) < 1 then
    raise exception 'Cliente, prazo e ao menos um item são obrigatórios';
  end if;
  if exists (select 1 from jsonb_array_elements(p_itens) i where
    nullif(i->>'tecidoId','') is null or nullif(i->>'corId','') is null or nullif(i->>'golaId','') is null or
    nullif(i->>'mangaId','') is null or nullif(i->>'tipoEstampaId','') is null or nullif(i->>'modeloId','') is null or
    nullif(i->>'tamanhoId','') is null or coalesce((i->>'quantidade')::integer,0) < 1 or (i->>'quantidade') !~ '^[0-9]+$'
  ) then raise exception 'Item incompleto ou quantidade inválida'; end if;
  v_numero := 'OS-' || to_char(clock_timestamp(), 'YYMMDDHH24MISSMS');
  insert into public.ordens_servico(numero, cliente_id, prazo_entrega, observacoes, descricao,
    caracteristicas_gerais, valor_total, forma_pagamento, situacao_pagamento, entrega, valor_recebido)
  values (v_numero, p_cliente_id, p_prazo_entrega, p_observacoes, p_descricao,
    coalesce(p_caracteristicas_gerais, '{}'::jsonb), p_valor_total, p_forma_pagamento,
    coalesce(p_situacao_pagamento, 'pendente'), coalesce(p_entrega, 'envio')::public.tipo_entrega, 0)
  returning id into v_os_id;
  for v_item in select value from jsonb_array_elements(p_itens) loop
    insert into public.itens_os(os_id, tecido_id, cor_id, gola_id, manga_id, tipo_estampa_id, modelo_id, tamanho_id, quantidade)
    values (v_os_id, (v_item->>'tecidoId')::uuid, (v_item->>'corId')::uuid, (v_item->>'golaId')::uuid,
      (v_item->>'mangaId')::uuid, (v_item->>'tipoEstampaId')::uuid, (v_item->>'modeloId')::uuid,
      (v_item->>'tamanhoId')::uuid, (v_item->>'quantidade')::integer);
  end loop;
  insert into public.historico_os(os_id, usuario_id, acao, dados)
  values(v_os_id, auth.uid(), 'criada', jsonb_build_object('itens', jsonb_array_length(p_itens)));
  return v_os_id;
end;
$$;
revoke all on function public.criar_os(uuid,date,text,jsonb,numeric,public.forma_pagamento,public.situacao_pagamento,jsonb,text,text) from public;
grant execute on function public.criar_os(uuid,date,text,jsonb,numeric,public.forma_pagamento,public.situacao_pagamento,jsonb,text,text) to authenticated;
