# Implementar módulo do Acre Fardas

Implemente o módulo `${input:modulo}` seguindo `AGENTS.md`, `.github/copilot-instructions.md` e `docs/SPEC.md`.

1. Leia primeiro a seção 0 do SPEC, o escopo, restrições, pendências relacionadas e seção 11.3.
2. Liste os IDs RF/RN/RNF/CA cobertos antes de editar. Se houver ambiguidade normativa, pare e pergunte.
3. Faça uma mudança pequena no módulo e preserve as fronteiras entre features. Reutilize `components/ui` e `src/lib`.
4. Para cada CA coberto, crie ou atualize teste/roteiro nomeado com o ID e valide o critério completo.
5. Atualize `implementacao` dos requisitos em `docs/requirements.json` e registre decisões provisórias em `docs/DECISOES.md`.
6. Rode os comandos pertinentes, incluindo lint, typecheck e build; relate resultados e pendências reais.
7. Prepare commit no formato convencional já usado no branch e cite os IDs relevantes. Não inclua arquivos não relacionados.
