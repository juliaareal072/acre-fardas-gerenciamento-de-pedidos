# CA18 — Quadro de pedidos

Escopo: RF09–RF12, RF40, RF69, RF72, RN03–RN04, RN12–RN17, R02, RNF03, RNF05, RNF11 e RNF12.

## Verificação reproduzível

1. **CA34 / CA27:** com o ambiente do README, acesse `/acompanhamento` sem sessão e confirme o retorno ao login. Com perfil ativo, confira o quadro no menu, o ícone original e o caminho no topo. Em `/acompanhamento/apontamentos`, apenas Apontamentos deve estar ativo.
2. **CA03 / CA18:** compare as OS com a listagem real autorizada. Sem filtros, entregues e canceladas não participam das filas. Em “Finalizado”, aparecem identificadas pela situação. Sem etapa disponível, confira que a OS continua consultável sem quantidade inventada. Diferencie zero resultados, carregamento, falha de leitura e permissão negada.
3. **CA03 / CA33:** em dados isolados, verificar um item parcialmente distribuído entre duas etapas e outros itens com cores distintas. Conferir saldos, contadores e nomes das cores. Filtrar por Corte deve conservar as demais posições da OS. Combinar busca, prazo e ordenação. Conferir atraso no singular e plural, hoje, limite de sete dias e prazo ausente.
4. **CA25:** testar a 1366, 930 e 360 px. Rolar até Entrega sem rolagem horizontal na página. Em 930 px, busca acima de três seletores iguais; em 360 px, abrir e fechar o menu. Conferir a rota antiga `/acompanhamento/pronta`.
5. **CA11 / CA27:** com contas autorizadas de teste, verificar valores, acesso à arte e link de edição conforme perfil. Confirmar a ausência de campos comerciais no retorno do servidor a perfis operacionais. Testar download negado e permitido, inclusive direto, e verificar as políticas do banco independentemente da interface.
6. **CA18:** abrir a ficha pelo teclado; fechar com Esc, X e Cancelar. Conferir foco, filtros e rolagem. Após uma alteração confirmada por um usuário em ambiente de homologação, outro usuário autorizado deve ver a atualização ao recarregar, sem recadastro.

## Evidências de 16/12/2026

- Cinco testes de domínio passaram em `node --test tests/quadro-de-pedidos.test.mjs`. Em simulação isolada do servidor, foram verificados perfis, campos selecionados, erros, ausência da relação de etapas e autorização para download.
- Componentes em navegador isolado: estado vazio, seis colunas, filtros combinados, cores e quantidades, atraso, acesso à última coluna, menu móvel, destaque separado de Apontamentos, foco e fechamento da ficha. Larguras verificadas: 1366, 930 e 360 px. [Captura sem registros](../docs/quadro-de-pedidos-consulta.png).
- Em localhost:3000, sem sessão, rotas protegidas voltaram ao login; o PNG servido coincidiu com o original. Consultas de estrutura com limite zero verificaram os campos da ficha e a ausência da relação de etapas. Lint, verificação de tipos e build passaram.
- **Pendentes:** comparação direta com o protótipo autenticado, validação em duas contas reais, RLS pela API e download de um arquivo real. A distribuição por etapa não foi homologada com dados reais. Não foram inseridos registros de demonstração.
