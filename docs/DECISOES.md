# Decisões e lacunas do protótipo

Este arquivo registra divergências conhecidas para tratamento nas fases funcionais. A migração de rotas preserva o comportamento legado temporariamente; ela não valida nem implementa os requisitos abaixo. A fonte normativa é `docs/SPEC.md`.

| Divergência observada | Requisitos relacionados | Tratamento previsto |
|---|---|---|
| As etapas do protótipo incluem personalização, conferência e pronta; o SPEC define corte, sublimação e confecção com situação por item. | RF70, RF71, PV04, PV14 | Fase de Produção: definir etapas por item e roteiro configurável. Não criar conferência separada sem validação. |
| O quadro em colunas lembra um kanban, vedado por R02; o SPEC prevê consulta filtrável por situação, setor e prazo. | R02, RF09–RF11 | Fase de Administração/Produção: substituir por consulta em lista e filtros. |
| A OS do protótipo grava um item e uma única etapa para todo o pedido. | RF25, RN03, RF70 | Fase de Atendimento: permitir vários itens e acompanhar etapa por item. |
| Tecido, cor, gola e estampa não seguem catálogos; o formulário também não possui manga. | PR05, RF26–RF32, R06 | Fase de Atendimento: usar catálogos padronizados, incluir manga e manter o rótulo “Tipo de estampa”. |
| A descrição livre da peça é obrigatória no protótipo. | R05, RF19, PV01 | Fase de Atendimento: tornar observações opcionais e validar somente os campos definidos para formalização. |
| A ficha permite excluir uma OS permanentemente. | RF23, RN17, PV07 | Fase de Atendimento: substituir exclusão por cancelamento autorizado, preservando histórico. |
| A arte guarda apenas o valor textual do campo de arquivo; não há envio nem visualização de arquivo. | RF39–RF41, R04, PV09 | Fase de Atendimento: implementar anexo real na ficha da OS, respeitando configuração e autorização. |
| O painel apresenta valores recebidos e saldo a receber, extrapolando o acompanhamento comercial previsto. | L02, RF42–RF44 | Fase de Administração: limitar a interface ao valor acordado, forma e situação de pagamento. |
| O login é fictício, os dados são locais e não há sessão compartilhada entre setores. | RF01, RF05, RNF05, RNF06, RNF08, PR08 | Fase de Estrutura Fundamental: implementar autenticação, autorização no servidor e persistência compartilhada. |
| A tela “Dados compartilhados” descreve armazenamento apenas local e não pertence ao mapa de telas. | PR08, RNF05, RNF08 | Removida do mapa durante a segmentação; persistência compartilhada é tratada na Estrutura Fundamental. |
| Cadastro de novas OS é restrito ao perfil Atendente, conforme o ator do Fluxo 01; isso substitui, para esta operação, a sugestão provisória de PV02 que atribuía tudo ao Administrador. | RF05, RF16, RF22, CA05, PV02 | No protótipo local, ocultar “Nova OS” para outros perfis e validar o papel ao abrir/salvar. Autorização real ainda depende de autenticação e checagem no servidor/RLS (RNF05). |
| A migração inicial usa perfis Supabase separados da interface local. | RF01, RF05, RF06, RNF05, RNF06 | Login real com Supabase Auth, perfil ativo no banco e controle de rota no servidor. A matriz provisória segue PV02; o protótipo local permanece isolado até a migração do Atendimento. |
| O Atendimento migra clientes, catálogos, OS e itens para tabelas compartilhadas. | RF13–RF44, PV01, PV08, PV09 | Formalização exige cliente, prazo e itens completos; pagamento não bloqueia formalização; números positivos inteiros; cancelamento preserva o registro e exige Administrador. Arte usa bucket privado `artes-os`, com formatos e limite previstos em PV09 ainda sujeitos à homologação. |
| Campos de entrega e descrição geral não aprovados para o formulário de criação. | RF42–RF44, L02 | Esses campos existem apenas no protótipo/schema atual e aguardam validação; não são exibidos no modal nem ampliados nesta tarefa. |
