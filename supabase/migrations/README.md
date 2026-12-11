# Migrações Supabase

As migrações SQL são aplicadas pelo Supabase CLI ou pelo painel SQL do projeto.

A primeira migração cria perfis vinculados ao `auth.users`, perfis provisórios por papel e RLS básica para consulta própria e gestão administrativa.

Não adicione a chave `service_role` a arquivos versionados nem ao cliente Next.js.

A migração de Atendimento cria clientes, catálogos normalizados, ordens de serviço, itens, histórico e bucket privado de artes. Os itens são vinculados à OS e podem ter características individuais.
