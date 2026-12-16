# Acre Fardas

Aplicação web interna de gerenciamento de pedidos e produção, construída com Next.js, React, TypeScript e Supabase. As rotas ficam em `src/app/`, componentes reutilizáveis em `src/components/` e módulos de negócio em `src/features/`. A interface ainda usa `localStorage` como persistência temporária.

Rotas preparadas: `/login`, `/painel`, `/acompanhamento`, `/administracao/usuarios`, `/atendimento/clientes`, `/atendimento/pedidos`, `/corte`, `/sublimacao` e `/confeccao`. Corte, Sublimação e Confecção estão como placeholders. A autenticação Supabase e o perfil compartilhado estão preparados pela migração inicial; os dados operacionais ainda usam `localStorage`.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm. Clone o repositório, instale as dependências e inicie o servidor:

```powershell
npm ci
npm run dev
```

Depois, acesse http://localhost:3000 no navegador. O comando de desenvolvimento usa apenas a porta 3000. Se o projeto já estiver rodando, use a instância aberta. Para reiniciar, pressione Ctrl+C no terminal do servidor antes de executar `npm run dev` novamente.

O login requer Supabase Auth. Copie `.env.example` para `.env.local` e substitua os valores pelos do projeto; não versione credenciais. Os dados do protótipo ainda usam armazenamento local.

Se as variáveis não estiverem configuradas, o projeto abre uma tela informativa em vez de interromper a execução. Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, reinicie `npm run dev` e aplique as migrações em `supabase/migrations/`.

Para validar o código:

```powershell
npm run lint
npm run typecheck
npm run build
```

Para executar a versão de produção:

```powershell
npm start
```

Use uma conta do Supabase Auth com registro em `public.perfis`. Administradores ativos entram em `/painel` e os demais perfis ativos em `/acompanhamento`. Contas sem perfil ativo permanecem no login. Veja os roteiros [CA01](tests/ca01-sessao-com-credenciais.md) e [CA02](tests/ca02-permissoes-de-perfil.md).

## Quadro de pedidos

Abra [Quadro de pedidos](http://localhost:3000/acompanhamento) com uma conta ativa. A consulta usa a sessão do Supabase, sem dados locais de demonstração. As rotas por etapa continuam disponíveis, inclusive `/acompanhamento/pronta` (Entrega). Apontamentos permanece separado.

Sem a relação de andamento por item descrita na seção 11.2 da especificação, as OS abertas ficam disponíveis abaixo das colunas, sem estimativas por etapa. Não é necessário alterar o banco para consultá-las. Consulte as [decisões de integração](docs/DECISOES.md) e o [roteiro de validação](tests/ca18-quadro-de-pedidos.md).

Para executar os testes isolados do quadro com suporte nativo a TypeScript (Node.js 22.18+ ou 24+), use `node --test tests/quadro-de-pedidos.test.mjs`. Esses testes não gravam dados no Supabase.
