---
applyTo: "src/app/(app)/acompanhamento/**,src/app/(app)/sublimacao/**,src/app/(app)/confeccao/**,src/features/sublimacao/**,src/features/confeccao/**,src/features/producao/**"
---

# Produção, Sublimação e Confecção

- Requisitos: RF58–RF77; critérios CA16–CA22; regras RN12–RN15 e RN17.
- Registre situação e quantidade por item e etapa. Não confunda a conclusão de uma etapa com a conclusão do pedido (RF70–RF72, RN13).
- A liberação entre etapas deve seguir roteiro configurável por Tipo de estampa (PV04). Controle parcial depende da configuração indicada em PV05.
- Valide no servidor que quantidades concluídas não ultrapassem as autorizadas (RF77, RN14); não permita duplicidade ou perda silenciosa (RNF09).
- Identifique OS e item em cada tela (PV13). Não adicione etapa de conferência separada sem validação (PV14).
