# CA02 — Cadastro e restrição de perfis

## Cobertura

- RF02
- RF03
- RF04
- RF05
- RNF05

## Roteiro manual

1. Com perfil administrador, confirme que `/administracao/usuarios` está acessível.
2. Com perfil administrador, atualize um perfil na tabela `perfis` para cada papel provisório de PV02.
3. Confirme a reação no servidor ao tentar abrir:
   - atendimento: apenas clientes e pedidos;
   - corte: corte e acompanhamento;
   - sublimação: sublimação e acompanhamento;
   - confecção: confecção e acompanhamento.
4. Confirme que perfis comuns não acessam `/administracao/usuarios`.
5. Confirme que um usuário ativo e desativado é bloqueado pelas políticas e pelo servidor.

## Resultado

Acesso por perfil em implementação provisória conforme PV02. O cadastro administrativo real depende da fase seguinte de Administração.
