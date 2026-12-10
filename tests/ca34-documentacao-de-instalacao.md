# CA34 — Documentação de instalação e execução

## Roteiro manual

1. Clone o repositório e entre na pasta do projeto.
2. Execute `npm ci` para instalar as dependências registradas no lockfile.
3. Execute `npm run lint`, `npm run typecheck` e `npm run build`; os três comandos devem terminar sem erros.
4. Execute `npm run dev` e acesse `http://localhost:3000`; a tela inicial deve carregar.
5. Se o ambiente Supabase for configurado, copie `.env.example` para `.env.local`, preencha os valores do projeto e confirme que `.env.local` não será versionado.
6. Execute `npm run build` novamente depois do teste de desenvolvimento e, em seguida, `npm start` para confirmar a inicialização em modo de produção. O servidor de desenvolvimento pode substituir os artefatos em `.next`.

## Resultado esperado

As instruções permitem instalar, configurar e executar o projeto sem depender de conhecimento externo ao repositório. A interface atual usa `localStorage`; configurar Supabase não altera esse comportamento.
