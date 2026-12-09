# Acre Fardas

Aplicação migrada para Next.js, React e TypeScript. A tela principal fica em `src/app/page.tsx`, o layout em `src/app/layout.tsx` e os estilos em `src/app/globals.css`.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm.

```powershell
npm install
npm run dev
```

Depois, acesse http://localhost:3000 no navegador. Para gerar e executar a versão de produção:

```powershell
npm run build
npm start
```

Os registros continuam salvos no `localStorage` do navegador; esta recriação não sincroniza dados entre dispositivos nem com o sistema original. A entrada de demonstração usa a conta `administrador@acre.test`; a tela de login não valida senha e não representa autenticação real.
