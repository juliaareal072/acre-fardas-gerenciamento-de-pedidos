# CA09 — Soma de itens: RF34

## Caso de teste

Itens com quantidades 20, 15 e 10.

## Resultado esperado

O total calculado é 45 peças.

## Implementação

A função `calcularTotalPecas` em `src/features/pedidos/domain.ts` soma os itens sem permitir valores negativos ou não inteiros no cálculo de entrada.
