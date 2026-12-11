# CA05 / CA09 — Lista de pedidos e total de peças

## Cobertura

- RF16, RF17, RF18, RF19, RF22
- RF34
- CA05, CA09
- RN04, RNF11

## Roteiro manual

1. Com pedidos Supabase de situações `pedido`, `formalizada`, `em_producao`, `producao_concluida`, `entregue` e `cancelada`, confirme que as quatro primeiras aparecem em **Em aberto** e as duas últimas em **Finalizados**.
2. Confirme que OS, cliente e prazo exibidos correspondem aos dados persistidos e que uma situação cancelada é identificada pelo texto **Cancelada**.
3. Crie uma OS com itens nas quantidades 20, 15 e 10. Confirme o total 45 peças no resumo/cards, calculado dos itens relacionados sem campo digitado.
4. Busque por número de OS, nome do cliente e trecho de observações; confirme os resultados correspondentes.
5. Teste cada filtro de situação, prazo atrasado, próximos 7 dias e as duas ordenações.
6. Abra **Consultar** e confirme a navegação para `/atendimento/pedidos/[id]`. Abra **Editar** e confirme a mesma rota com `?editar=1`; a tela de edição deve aplicar RF20/RN11/PV07.
7. Sem resultados, confirme mensagem amigável e ação **Criar pedido**.

## Nota sobre o modelo

A tabela `ordens_servico` atualmente não possui coluna `descricao`. Até existir essa informação no modelo, o título do card usa `Pedido de {cliente}`; observações permanecem independentes e são usadas no filtro de busca.
