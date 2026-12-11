# Inicialização sem configuração Supabase

## Cobertura

- RNF12
- Segurança: não expor credenciais

## Roteiro

1. Sem `.env.local`, execute `npm run dev`.
2. Abra `/` ou `/login`.
3. Confirme que aparece uma tela informando a configuração necessária.
4. Confirme que não aparece erro de criação de cliente Supabase.
5. Copie `.env.example` para `.env.local`, configure a URL e a chave `anon` reais e reinicie o servidor.

## Resultado esperado

Sem configuração, o projeto abre com instrução clara. Com configuração, o fluxo normal de login passa a ser usado.
