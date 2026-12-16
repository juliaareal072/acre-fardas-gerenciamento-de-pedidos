# CA34 — Documentação de instalação e execução

## Roteiro manual

1. Clone o repositório e entre na pasta do projeto.
2. Execute `npm ci` para instalar as dependências registradas no lockfile.
3. Execute `npm run lint`, `npm run typecheck` e `npm run build`; os três comandos devem terminar sem erros.
4. Execute `npm run dev` e acesse `http://localhost:3000`; a tela inicial deve carregar. Com o servidor ativo, repita o comando em outro terminal: ele deve indicar a porta ocupada sem iniciar na 3001.
5. Se o ambiente Supabase for configurado, copie `.env.example` para `.env.local`, preencha os valores do projeto e confirme que `.env.local` não será versionado.
6. Encerre o servidor de desenvolvimento com Ctrl+C. Execute `npm run build` e, em seguida, `npm start` para confirmar a inicialização em modo de produção.

## Resultado esperado

As instruções permitem instalar, configurar e executar o projeto na porta 3000. O login requer Supabase; parte do protótipo ainda usa `localStorage`.
