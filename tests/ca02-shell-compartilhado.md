# CA02 / CA33 — Shell compartilhado e navegação por perfil

## Cobertura

- RF05
- RNF05
- RNF11
- RNF15

## Roteiro manual

1. Com uma sessão ativa, abra `/atendimento/pedidos`, `/atendimento/pedidos/novo`, `/atendimento/pedidos/:id` e `/atendimento/clientes`; confirme que todas exibem a mesma topbar e sidebar.
2. Confirme na topbar a marca, o breadcrumb `Área de trabalho › {tela atual}`, a data por extenso, o nome/perfil do registro em `perfis` e o botão `Sair`.
3. Para cada perfil, confirme que a sidebar exibe somente rotas permitidas e que cada item usa seu href real.
4. Confirme que a situação ativa tem rótulo textual e destaque visual, e que o rodapé exibe apenas `Acre Fardas · Painel de produção`.
5. Em largura móvel, abra o menu e confirme que os itens continuam acessíveis sem duplicar a topbar/sidebar.
