---
applyTo: "src/lib/supabase/**,src/app/api/**,src/app/**/actions/**,supabase/**"
---

# Supabase e segurança

- Requisitos relacionados: RF01–RF06, RF39–RF41, RF69–RF77; RNF05–RNF10 e RNF14; critérios CA01–CA02, CA11, CA18–CA22, CA27–CA32 e CA36.
- Habilite RLS em todas as tabelas e valide permissões também no servidor; não confie em filtros ou guards da interface.
- Use somente a chave pública `anon` no cliente. `service_role` nunca pode ser enviada ao browser.
- Senhas e sessões devem usar Supabase Auth; não implemente armazenamento de senha em texto simples.
- Alterações de produção devem ser transacionais e preservar histórico. Não registre segredos em migrações ou arquivos versionados.
