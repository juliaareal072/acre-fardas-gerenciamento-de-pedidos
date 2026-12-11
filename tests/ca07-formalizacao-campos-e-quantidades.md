# CA07 — Formalização com campos obrigatórios e quantidades válidas

## Cobertura

- RF24
- RF38
- RN01
- RN05
- RN06

## Roteiro

1. Tentar formalizar sem cliente.
2. Tentar formalizar sem prazo.
3. Tentar formalizar sem itens.
4. Tentar formalizar um item sem tecido, cor, gola, manga, Tipo de estampa, modelo ou tamanho.
5. Testar quantidade `0`, `-1`, `1.5` e `texto`.
6. Repetir com quantidade inteira positiva.

## Resultado esperado

Os casos 1–5 são rejeitados. O caso 6 pode ser formalizado.
