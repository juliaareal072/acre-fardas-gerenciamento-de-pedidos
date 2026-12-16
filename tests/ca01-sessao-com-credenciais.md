# CA01 — Sessão com credenciais válidas e inválidas

## Cobertura

- RF01
- RF06
- RNF05

## Roteiro manual

1. Abra `http://localhost:3000/login` sem sessão. Confirme que todo o fluxo permanece na porta 3000.
2. Informe credenciais inválidas e confirme que o login exibe o erro sem conceder acesso.
3. Entre como administrador ativo e confirme a abertura de `/painel`. Repita com perfil comum ativo e confirme `/acompanhamento`. Em ambos os casos, abra `/` e `/login` com a sessão ativa e confirme o mesmo destino sem repetição de redirecionamentos.
4. Selecione Sair e confirme o redirecionamento para `/login`.
5. Tente abrir diretamente `/painel` após sair e confirme o redirecionamento para `/login`.
6. Para uma tentativa inválida, confirme que o terminal do servidor registra o código e o status retornados pelo Supabase, sem registrar e-mail, senha ou chave.
7. Com a Project URL inválida, confirme que a tela solicita a correção da configuração Supabase, em vez de indicar credenciais inválidas.

## Resultado

A execução será registrada na homologação. Não marque como implementado sem executar este roteiro com um usuário real do Supabase.
