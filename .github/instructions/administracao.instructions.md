---
applyTo: "src/app/(app)/painel/**,src/app/(app)/administracao/**,src/features/painel/**,src/features/usuarios/**"
---

# Administração e usuários

- Requisitos: RF02–RF12; critérios CA02–CA03.
- A tela de Administração deve consultar pedidos em listas e filtros; respeite R02 (sem kanban/Trello).
- Limite informações comerciais a RF42–RF44; não implemente gestão financeira completa (L02).
- Cadastro, perfil e desativação de usuários devem validar autorização no servidor; esconder controles na UI não é controle de acesso (RF05, RNF05).
- Preserve status acompanhado por texto e não dependa somente de cor (RNF11).
