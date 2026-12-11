create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  email text,
  documento text,
  endereco text,
  bairro text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.tecidos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ativo boolean not null default true
);

create table public.cores (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  amostra text not null,
  ativo boolean not null default true
);

create table public.golas (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ativo boolean not null default true
);

create table public.mangas (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ativo boolean not null default true
);

create table public.modelos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ativo boolean not null default true
);

create table public.tamanhos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ativo boolean not null default true
);

create table public.tipos_estampa (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  exige_sublimacao boolean not null default false,
  ativo boolean not null default true
);

create type situacao_ordem_servico as enum (
  'pedido',
  'formalizada',
  'em_producao',
  'producao_concluida',
  'entregue',
  'cancelada'
);

create type forma_pagamento as enum ('pix', 'dinheiro', 'cartao');
create type situacao_pagamento as enum ('pendente', 'parcial', 'pago');

create table public.ordens_servico (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  cliente_id uuid not null references public.clientes(id),
  situacao situacao_ordem_servico not null default 'pedido',
  prazo_entrega date,
  observacoes text,
  caracteristicas_gerais jsonb not null default '{}'::jsonb,
  valor_total numeric(12,2),
  forma_pagamento forma_pagamento,
  situacao_pagamento situacao_pagamento not null default 'pendente',
  arte_path text,
  versao integer not null default 1,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.itens_os (
  id uuid primary key default gen_random_uuid(),
  os_id uuid not null references public.ordens_servico(id) on delete cascade,
  tecido_id uuid not null references public.tecidos(id),
  cor_id uuid not null references public.cores(id),
  gola_id uuid not null references public.golas(id),
  manga_id uuid not null references public.mangas(id),
  tipo_estampa_id uuid not null references public.tipos_estampa(id),
  modelo_id uuid not null references public.modelos(id),
  tamanho_id uuid not null references public.tamanhos(id),
  quantidade integer not null check (quantidade >= 1)
);

create table public.historico_os (
  id bigint generated always as identity primary key,
  os_id uuid not null references public.ordens_servico(id),
  usuario_id uuid references public.perfis(id),
  acao text not null,
  dados jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

insert into public.tecidos (nome) values ('Malha'), ('Tactel'), ('Microfibra');
insert into public.cores (nome, amostra) values
  ('Azul', '#2563eb'),
  ('Branco', '#ffffff'),
  ('Preto', '#111827'),
  ('Verde', '#16a34a'),
  ('Vermelho', '#dc2626');
insert into public.golas (nome) values ('Redonda'), ('Polo'), ('Careca');
insert into public.mangas (nome) values ('Sem manga'), ('Curta'), ('Longa');
insert into public.modelos (nome) values ('Masculino'), ('Feminino'), ('Infantil'), ('Unissex');
insert into public.tamanhos (nome) values ('PP'), ('P'), ('M'), ('G'), ('GG'), ('XGG');
insert into public.tipos_estampa (nome, exige_sublimacao) values
  ('Silk', false),
  ('Sublimacao total', true),
  ('Bordado', false),
  ('Outra', false);

alter table public.clientes enable row level security;
alter table public.tecidos enable row level security;
alter table public.cores enable row level security;
alter table public.golas enable row level security;
alter table public.mangas enable row level security;
alter table public.modelos enable row level security;
alter table public.tamanhos enable row level security;
alter table public.tipos_estampa enable row level security;
alter table public.ordens_servico enable row level security;
alter table public.itens_os enable row level security;
alter table public.historico_os enable row level security;

create policy "ativos consultam clientes"
on public.clientes for select to authenticated
using (public.usuario_atual_e_ativo());

create policy "atendimento e administrador gerenciam clientes"
on public.clientes for all to authenticated
using (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
)
with check (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
);

create policy "ativos consultam catalogos"
on public.tecidos for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam cores"
on public.cores for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam golas"
on public.golas for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam mangas"
on public.mangas for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam modelos"
on public.modelos for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam tamanhos"
on public.tamanhos for select to authenticated
using (public.usuario_atual_e_ativo());
create policy "ativos consultam tipos estampa"
on public.tipos_estampa for select to authenticated
using (public.usuario_atual_e_ativo());

create policy "ativos consultam ordens"
on public.ordens_servico for select to authenticated
using (public.usuario_atual_e_ativo());

create policy "atendimento e administrador gerenciam ordens"
on public.ordens_servico for all to authenticated
using (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
)
with check (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
);

create policy "ativos consultam itens"
on public.itens_os for select to authenticated
using (public.usuario_atual_e_ativo());

create policy "atendimento e administrador gerenciam itens"
on public.itens_os for all to authenticated
using (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
)
with check (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
);

create policy "ativos consultam historico"
on public.historico_os for select to authenticated
using (public.usuario_atual_e_ativo());

create policy "atendimento e administrador registram historico"
on public.historico_os for insert to authenticated
with check (
  public.usuario_atual_e_administrador()
  or exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'atendente' and ativo
  )
);

insert into storage.buckets (id, name, public)
values ('artes-os', 'artes-os', false)
on conflict (id) do nothing;

create policy "usuarios ativos visualizam arte"
on storage.objects for select to authenticated
using (bucket_id = 'artes-os' and public.usuario_atual_e_ativo());

create policy "atendimento adiciona arte"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'artes-os'
  and (
    public.usuario_atual_e_administrador()
    or exists (
      select 1 from public.perfis
      where id = auth.uid() and papel = 'atendente' and ativo
    )
  )
);

create or replace function public.formalizar_os(p_os_id uuid)
returns public.ordens_servico
language plpgsql
security definer
set search_path = public
as $$
declare
  os_atual public.ordens_servico;
begin
  if not (
    public.usuario_atual_e_administrador()
    or exists (
      select 1 from public.perfis
      where id = auth.uid() and papel = 'atendente' and ativo
    )
  ) then
    raise exception 'Permissao insuficiente';
  end if;

  select *
  into os_atual
  from public.ordens_servico
  where id = p_os_id
  for update;

  if os_atual.id is null then
    raise exception 'Ordem de serviço não encontrada';
  end if;

  if os_atual.cliente_id is null then
    raise exception 'Cliente obrigatório';
  end if;

  if os_atual.prazo_entrega is null then
    raise exception 'Prazo de entrega obrigatório';
  end if;

  if not exists (
    select 1
    from public.itens_os
    where os_id = p_os_id
  ) then
    raise exception 'Informe ao menos um item';
  end if;

  if exists (
    select 1
    from public.itens_os
    where os_id = p_os_id
      and (
        quantidade < 1
        or quantidade is distinct from trunc(quantidade)
        or tecido_id is null
        or cor_id is null
        or gola_id is null
        or manga_id is null
        or tipo_estampa_id is null
        or modelo_id is null
        or tamanho_id is null
      )
  ) then
    raise exception 'Item incompleto ou quantidade inválida';
  end if;

  update public.ordens_servico
  set situacao = 'formalizada',
      atualizado_em = now(),
      versao = versao + 1
  where id = p_os_id
  returning * into os_atual;

  insert into public.historico_os (os_id, usuario_id, acao, dados)
  values (
    p_os_id,
    auth.uid(),
    'formalizada',
    jsonb_build_object('situacao', 'formalizada')
  );

  return os_atual;
end;
$$;

create or replace function public.cancelar_os(p_os_id uuid)
returns public.ordens_servico
language plpgsql
security definer
set search_path = public
as $$
declare
  os_atual public.ordens_servico;
begin
  if not public.usuario_atual_e_administrador() then
    raise exception 'Somente o administrador pode cancelar pedido';
  end if;

  select *
  into os_atual
  from public.ordens_servico
  where id = p_os_id
  for update;

  if os_atual.id is null then
    raise exception 'Ordem de serviço não encontrada';
  end if;

  update public.ordens_servico
  set situacao = 'cancelada',
      atualizado_em = now(),
      versao = versao + 1
  where id = p_os_id
  returning * into os_atual;

  insert into public.historico_os (os_id, usuario_id, acao, dados)
  values (
    p_os_id,
    auth.uid(),
    'cancelada',
    jsonb_build_object('situacao', 'cancelada')
  );

  return os_atual;
end;
$$;
