# CA01 — Sessão com credenciais válidas e inválidas

## Cobertura

- RF01
- RF06
- RNF05

## Roteiro manual

1. Abra `/login` sem sessão.
2. Informe um e-mail e uma senha inválidos e confirme que não ocorre redirecionamento.
3. Informe credenciais válidas de um administrador ativo e confirme o redirecionamento para `/painel`; para um atendente ativo, confirme `/acompanhamento`.
4. Selecione Sair e confirme o redirecionamento para `/login`.
5. Tente abrir diretamente `/painel` após sair e confirme o redirecionamento para `/login`.
6. Para uma tentativa inválida, confirme que o terminal do servidor registra o código e o status retornados pelo Supabase, sem registrar e-mail, senha ou chave.
7. Com a Project URL inválida, confirme que a tela solicita a correção da configuração Supabase, em vez de indicar credenciais inválidas.

8. Com credenciais válidas de um perfil ausente ou inativo, confirme retorno ao login com mensagem clara e sem loop de redirecionamento.

## Resultado

A execução será registrada na homologação. Não marque como implementado sem executar este roteiro com um usuário real do Supabase.

