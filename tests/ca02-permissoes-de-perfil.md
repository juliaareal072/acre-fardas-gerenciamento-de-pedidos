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
   - atendimento: clientes, pedidos e acompanhamento;
   - corte: corte e acompanhamento;
   - sublimação: sublimação e acompanhamento;
   - confecção: confecção e acompanhamento.
4. Com cada perfil comum, abra `/painel` e `/administracao/usuarios`. Confirme que ambas terminam em `/acompanhamento`, sem loop ou conteúdo administrativo.
5. Desative o perfil de uma conta conectada e abra uma rota protegida. Confirme que `/login?erro=inativo` exibe uma mensagem estável ao recarregar. Repita com uma conta sem registro em `perfis`. Verifique também o bloqueio dos dados protegidos pelo RLS.
6. Na mesma janela, sem limpar cookies, entre com outra conta ativa. Confirme que a página inicial corresponde ao novo perfil.
7. Simule uma falha na consulta de perfil e confirme que `/login?erro=perfil` exibe uma mensagem de falha sem redirecionar repetidamente.

## Resultado

Acesso por perfil em implementação provisória conforme PV02. O cadastro administrativo real depende da fase seguinte de Administração.
