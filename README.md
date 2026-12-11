# Acre Fardas

Aplicação web interna de gerenciamento de pedidos e produção, construída com Next.js, React, TypeScript e Supabase. As rotas ficam em `src/app/`, componentes reutilizáveis em `src/components/` e módulos de negócio em `src/features/`. A interface ainda usa `localStorage` como persistência temporária.

Rotas preparadas: `/login`, `/painel`, `/acompanhamento`, `/administracao/usuarios`, `/atendimento/clientes`, `/atendimento/pedidos`, `/corte`, `/sublimacao` e `/confeccao`. Corte, Sublimação e Confecção estão como placeholders. A autenticação Supabase e o perfil compartilhado estão preparados pela migração inicial; os dados operacionais ainda usam `localStorage`.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm. Clone o repositório, instale as dependências e inicie o servidor:

```powershell
npm ci
npm run dev
```

Depois, acesse http://localhost:3000 no navegador.

O arquivo `.env.example` documenta as variáveis públicas usadas pelos clientes Supabase. Para configurar um ambiente Supabase, copie-o para `.env.local` e substitua os valores pelos do projeto; não versione credenciais. A interface atual ainda usa dados locais no navegador e não depende de uma conexão Supabase configurada.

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

Os registros continuam salvos no `localStorage` do navegador; esta recriação não sincroniza dados entre dispositivos nem com o sistema original. A entrada de demonstração usa a conta `administrador@acre.test`; a tela de login não valida senha e não representa autenticação real.
