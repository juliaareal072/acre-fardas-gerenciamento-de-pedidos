# CA11 — Anexar e visualizar arte da OS

## Requisitos
RF39–RF41, R03–R04, PV09

## Roteiro
1. Na criação da OS, anexar PNG, JPG e PDF válidos (até 20 MB) e confirmar o caminho armazenado e a visualização assinada.
2. Tentar TXT e arquivo acima de 20 MB; cliente e servidor devem rejeitar.
3. Na OS ainda em situação `pedido`, substituir a arte e confirmar a nova visualização.
4. Em OS formalizada/em produção, confirmar que substituição não é oferecida nem aceita pela action.

## Resultado esperado
Arte é armazenada no bucket privado; somente o caminho fica em `arte_path`; visualização usa URL assinada e acesso autenticado.
