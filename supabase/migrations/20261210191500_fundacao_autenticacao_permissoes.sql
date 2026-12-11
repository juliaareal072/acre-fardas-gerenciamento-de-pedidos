create type papel_usuario as enum (
  'administrador',
  'atendente',
  'cortador',
  'sublimacao',
  'confeccao'
);

create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  papel papel_usuario not null default 'atendente',
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create or replace function public.usuario_atual_e_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and papel = 'administrador'
      and ativo
  );
$$;

create or replace function public.usuario_atual_e_ativo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and ativo
  );
$$;

create or replace function public.criar_perfil_de_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfis (id, nome, papel, ativo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    'atendente',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger ao_criar_usuario
after insert on auth.users
for each row execute function public.criar_perfil_de_usuario();

alter table public.perfis enable row level security;

create policy "usuarios podem consultar o proprio perfil"
on public.perfis
for select
to authenticated
using (id = auth.uid() or public.usuario_atual_e_administrador());

create policy "administradores podem atualizar perfis"
on public.perfis
for update
to authenticated
using (public.usuario_atual_e_administrador())
with check (public.usuario_atual_e_administrador());
