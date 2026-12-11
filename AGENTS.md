# AGENTS.md — Acre Fardas

Aplicação web interna de pedidos e produção para uma confecção de fardas. Stack: Next.js, React, Supabase (Postgres, Auth, Storage).

## Fontes da verdade
- `docs/SPEC.md` — especificação completa (requisitos, regras, critérios de aceite, pendências). Leia a seção 0 antes de começar.
- `docs/requirements.json` — mesma base em formato estruturado; campo `implementacao` rastreia o andamento.
- Em conflito, vale o SPEC. Seções marcadas [SUGESTÃO] são opcionais e substituíveis.

## Regras do projeto
- UI e mensagens em português brasileiro. Use o termo "Tipo de estampa".
- Sem loja virtual, financeiro completo, editor de artes, estoque, fornecedores, RH, controle de máquinas ou parceiros terceirizados (L01–L08).
- Sem quadro estilo Trello (R02), sem tela exclusiva de Design (R03), sem campo obrigatório de descrição livre das peças (R05), sem criação manual de lotes de corte (R07).
- Cor nunca é a única forma de informação: sempre amostra + nome, situação com texto (RNF11).
- Permissão checada no banco (RLS) e no servidor, nunca só na interface (RNF05). Nunca expor a chave `service_role` ao cliente.
- Itens marcados V ou ligados a PV: siga a decisão provisória do SPEC seção 10, isole a regra e registre em `docs/DECISOES.md`.

## Fluxo de trabalho
1. Trabalhe um módulo por vez, na ordem da seção 11.3 do SPEC. Faça mudanças pequenas e verificáveis.
2. Antes de codar, liste os IDs de requisitos (RF/RN/CA) que a tarefa cobre.
3. Para cada CA coberto, crie teste nomeado com o ID (ex.: `CA09 soma de itens = 45`).
4. Ao concluir, atualize `implementacao` dos requisitos em `docs/requirements.json`.
5. Cite os IDs na mensagem de commit.
6. Se o SPEC for ambíguo ou contraditório, pare e pergunte em vez de decidir sozinho.

## Definição de pronto
Requisito implementado + teste do CA correspondente passando + lint/typecheck sem erros + `requirements.json` atualizado + documentação de instalação atualizada (RNF12).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
