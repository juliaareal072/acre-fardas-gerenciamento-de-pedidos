# Acre Fardas

Aplicação migrada para Next.js, React e TypeScript. A tela principal fica em `src/app/page.tsx`, o layout em `src/app/layout.tsx` e os estilos em `src/app/globals.css`.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm. Clone o repositório, instale as dependências e inicie o servidor:

```powershell
npm ci
npm run dev
```

Depois, acesse http://localhost:3000 no navegador.

O arquivo `.env.example` documenta as variáveis públicas usadas pelos clientes Supabase. Para configurar um ambiente Supabase, copie-o para `.env.local` e substitua os valores pelos do projeto; não versione credenciais. A interface atual ainda usa dados locais no navegador e não depende de uma conexão Supabase configurada.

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
