# ACRE FARDAS — Especificação para implementação por agent de IA

> Arquivo derivado de `Acre_Fardas_Documentacao_de_Requisitos.docx` (versão 1.0, 25/11/2026, status: proposta para validação).
> Conteúdo normativo (requisitos, regras, critérios) é fiel ao documento. Seções marcadas **[SUGESTÃO]** NÃO constam no documento original: são propostas técnicas para acelerar a implementação e podem ser alteradas.
> Idioma do produto: português brasileiro (RNF15).

## 0. Como usar este arquivo (leia primeiro)

1. Todo item tem ID estável (RF, RNF, RN, R, PR, PV, CA, E, L). Cite os IDs em commits, testes e PRs.
2. Prioridade: **P1** essencial, **P2** importante, **P3** melhoria complementar. Implemente P1 antes de P2.
3. Status no documento: **D** = definido nas decisões do projeto (homologação formal pendente); **V** = proposto, precisa de validação. Prioridade e status NÃO indicam situação da implementação.
4. Itens **V** e as pendências **PV** (seção 10): implemente seguindo a decisão provisória da seção 10, deixe a regra isolada e fácil de mudar (constante, tabela de configuração ou função única) e registre a suposição em `docs/DECISOES.md`. Não invente regras silenciosamente.
5. Respeite o escopo (seção 2) e as restrições (seção 8.1). Não construa nada listado como fora de escopo.
6. A situação de implementação de cada requisito é rastreada em `requirements.json` (campo `implementacao`: `nao_avaliado | implementado | parcial | nao_implementado | descartado`). Atualize ao concluir.
7. Cada critério de aceite (CA01–CA37) deve virar pelo menos um teste automatizado ou roteiro de teste manual, nomeado com o ID.

## 1. Contexto e objetivo

Aplicação web **interna** para digitalizar e centralizar pedidos e produção de uma confecção de fardas. Comunicação entre os setores **Atendimento, Design, Corte, Sublimação e Confecção**, reduzindo desperdícios (Lean Manufacturing).

Problemas a resolver:

| ID | Problema |
|---|---|
| P01 | Registro repetitivo das informações de um mesmo pedido em diferentes documentos físicos. |
| P02 | Movimentação desnecessária dos funcionários para distribuir e consultar informações entre os setores. |
| P03 | Retirada e armazenamento repetitivo de tecidos durante o processo de corte. |
| P04 | Dificuldade de acompanhar o andamento dos pedidos entre os setores. |
| P05 | Risco de erros e retrabalhos decorrentes da ausência ou interpretação incorreta das informações dos pedidos. |

Objetivos de negócio:

| ID | Objetivo |
|---|---|
| OBJ01 | Centralizar as informações dos pedidos em uma única plataforma digital. |
| OBJ02 | Reduzir o superprocessamento decorrente dos registros duplicados. |
| OBJ03 | Reduzir movimentações e transportes desnecessários entre os setores. |
| OBJ04 | Otimizar a organização das demandas de corte por meio do agrupamento de pedidos. |
| OBJ05 | Reduzir o risco de erros e retrabalhos durante a produção. |
| OBJ06 | Facilitar o acompanhamento dos pedidos e seus prazos. |

Indicadores de sucesso (IND01–IND06) são medidos **fora do sistema**, antes/depois da implantação; não há metas quantitativas definidas e não existem percentuais de redução comprovados. Só implemente captura de métricas se for pedido explicitamente.

## 2. Escopo

### 2.1 Dentro do escopo
| ID | Funcionalidade |
|---|---|
| E01 | Gerenciamento de usuários e permissões. |
| E02 | Cadastro e consulta de clientes. |
| E03 | Cadastro, edição e consulta de pedidos. |
| E04 | Gerenciamento de ordens de serviço. |
| E05 | Registro das especificações das peças. |
| E06 | Anexação e visualização das artes dos pedidos. |
| E07 | Registro de informações de pagamento. |
| E08 | Agrupamento das demandas de corte por cor do tecido. |
| E09 | Acompanhamento das etapas de produção. |
| E10 | Consulta de pedidos por setor, situação e prazo. |
| E11 | Painel administrativo de acompanhamento da operação. |
| E12 | Histórico de pedidos e atualizações da produção. |

### 2.2 Fora do escopo (NÃO implementar)

| ID | Limite | Justificativa |
|---|---|---|
| L01 | Loja virtual | Uso interno da empresa. |
| L02 | Gestão financeira completa | Foco nos pedidos e na produção. |
| L03 | Criação e edição de artes gráficas | Apenas armazenamento e disponibilização de arquivos. |
| L04 | Gestão de fornecedores | Não prioritária para os gargalos identificados. |
| L05 | Recursos humanos e folha de pagamento | Não relacionada ao objetivo principal. |
| L06 | Controle automatizado de máquinas | Foco no gerenciamento de informações. |
| L07 | Gestão completa de estoque | Agrupamento não implica compras ou inventário. |
| L08 | Gestão de parceiros terceirizados | Não integra o escopo atual. |

## 3. Atores e perfis

| ID | Perfil / descrição |
|---|---|
| A01 | Administrador — Gerenciar o sistema e acompanhar a operação. |
| A02 | Atendente — Registrar pedidos, clientes, pagamentos e arquivos de arte. |
| A03 | Cortador — Consultar demandas de corte e registrar andamento. |
| A04 | Operador de sublimação — Consultar demandas e registrar execução. |
| A05 | Funcionário da confecção — Consultar demandas e registrar execução. |

- O **designer** é parte interessada, mas **não há tela exclusiva de Design** e não há perfil próprio; a necessidade de acesso direto está pendente (PV11).
- Aprovação: a proprietária aprova escopo, regras de negócio e homologação final; funcionários aprovam usabilidade; desenvolvimento aprova viabilidade técnica.
- Telas por setor previstas: Administração (painel), Atendimento (clientes, pedidos/OS, itens, arte, pagamento), Corte, Sublimação, Confecção.

## 4. Requisitos funcionais

Colunas: Prior. (P1/P2/P3), Status (D/V), CA = critérios de aceite que o cobrem.

### 4.1 Autenticação e gerenciamento de usuários

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF01 | O sistema deve permitir autenticação por credenciais individuais. | P1 | V | CA01 |
| RF02 | O sistema deve permitir que o administrador cadastre usuários. | P1 | V | CA02 |
| RF03 | O sistema deve permitir que o administrador atribua perfis de acesso. | P1 | V | CA02 |
| RF04 | O sistema deve permitir que o administrador desative usuários. | P2 | V | CA02 |
| RF05 | O sistema deve restringir funcionalidades conforme o perfil de acesso. | P1 | D | CA02 |
| RF06 | O sistema deve permitir que o usuário encerre sua sessão. | P1 | V | CA01 |

### 4.2 Administração

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF07 | O sistema deve disponibilizar ao administrador uma visão geral dos pedidos cadastrados. | P1 | D | CA03 |
| RF08 | O sistema deve apresentar a quantidade de pedidos ativos e concluídos. | P2 | V | CA03 |
| RF09 | O sistema deve permitir consultar o andamento dos pedidos nos diferentes setores. | P1 | D | CA03 |
| RF10 | O sistema deve identificar visualmente pedidos que ultrapassaram o prazo sem conclusão. | P1 | V | CA03 |
| RF11 | O sistema deve permitir filtrar pedidos por situação, setor e prazo de entrega. | P2 | D | CA03 |
| RF12 | O sistema deve permitir ao administrador consultar detalhes das ordens de serviço. | P1 | D | CA03 |

### 4.3 Atendimento — Clientes e pedidos

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF13 | O sistema deve permitir cadastrar clientes com dados de identificação e contato. | P1 | D | CA04 |
| RF14 | O sistema deve permitir consultar clientes cadastrados. | P1 | D | CA04 |
| RF15 | O sistema deve permitir atualizar dados dos clientes. | P2 | V | CA04 |
| RF16 | O sistema deve permitir cadastrar pedidos associados a um cliente. | P1 | D | CA05 |
| RF17 | O sistema deve atribuir um identificador único a cada ordem de serviço. | P1 | D | CA05 |
| RF18 | O sistema deve permitir registrar a data de entrega acordada com o cliente. | P1 | D | CA05 |
| RF19 | O sistema deve permitir registrar observações relacionadas ao pedido. | P1 | D | CA05 |
| RF20 | O sistema deve permitir editar pedidos respeitando as regras de alteração da produção. | P1 | D | CA06 |
| RF21 | O sistema deve permitir consultar os pedidos anteriores de um cliente. | P2 | D | CA04 |
| RF22 | O sistema deve permitir formalizar a ordem de serviço após a confirmação do pedido. | P1 | D | CA05 |
| RF23 | O sistema deve permitir cancelar pedidos mediante autorização, preservando seu registro. | P2 | V | CA06 |
| RF24 | O sistema deve impedir a formalização de uma OS quando informações obrigatórias estiverem ausentes. | P1 | D | CA07 |

### 4.4 Atendimento — Especificações das peças

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF25 | O sistema deve permitir adicionar múltiplos itens a um mesmo pedido. | P1 | D | CA08 |
| RF26 | O sistema deve permitir selecionar o tipo de tecido. | P1 | D | CA08 |
| RF27 | O sistema deve permitir selecionar a cor do tecido. | P1 | D | CA08 |
| RF28 | O sistema deve permitir selecionar o tipo de gola. | P1 | D | CA08 |
| RF29 | O sistema deve permitir selecionar o tipo de manga. | P1 | D | CA08 |
| RF30 | O sistema deve permitir selecionar o tipo de estampa. | P1 | D | CA08 |
| RF31 | O sistema deve permitir selecionar o modelo da peça, como masculino, feminino ou infantil. | P1 | D | CA08 |
| RF32 | O sistema deve permitir selecionar o tamanho de cada item. | P1 | D | CA08 |
| RF33 | O sistema deve permitir informar a quantidade de peças de cada item. | P1 | D | CA08 |
| RF34 | O sistema deve calcular a quantidade total de peças do pedido a partir de seus itens. | P1 | D | CA09 |
| RF35 | O sistema deve disponibilizar campos de características gerais acima da relação de itens. | P1 | D | CA10 |
| RF36 | O sistema deve preencher os novos itens com os valores definidos nas características gerais. | P1 | D | CA10 |
| RF37 | O sistema deve permitir alterar individualmente as características herdadas por um item. | P1 | D | CA10 |
| RF38 | O sistema deve impedir o registro de quantidades inferiores a uma unidade ou não inteiras. | P1 | V | CA07 |

### 4.5 Atendimento — Arte e pagamentos

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF39 | O sistema deve permitir anexar o arquivo da arte à OS pela tela de Atendimento. | P1 | D | CA11 |
| RF40 | O sistema deve permitir que usuários autorizados visualizem a arte associada à OS. | P1 | D | CA11 |
| RF41 | O sistema deve permitir substituir o arquivo da arte, respeitando as regras de alteração do pedido. | P2 | V | CA11 |
| RF42 | O sistema deve permitir registrar o valor total acordado para o pedido. | P1 | V | CA12 |
| RF43 | O sistema deve permitir registrar a forma de pagamento, incluindo PIX, dinheiro e cartão. | P1 | D | CA12 |
| RF44 | O sistema deve permitir registrar a situação do pagamento. | P2 | V | CA12 |

### 4.6 Corte

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF45 | O sistema deve apresentar as demandas pendentes de corte. | P1 | D | CA13 |
| RF46 | O sistema deve agrupar os itens pendentes de corte por cor do tecido. | P1 | D | CA13 |
| RF47 | O sistema deve representar visualmente as cores dos tecidos por amostras acompanhadas dos nomes. | P1 | D | CA13 |
| RF48 | O sistema deve permitir selecionar uma cor para consultar os pedidos pendentes de corte que a utilizam. | P1 | D | CA13 |
| RF49 | O sistema deve apresentar a quantidade pendente de corte para cada agrupamento de cor. | P1 | D | CA13 |
| RF50 | O sistema deve identificar separadamente os diferentes tipos de tecido dentro de um agrupamento de cor. | P1 | D | CA14 |
| RF51 | O sistema deve apresentar as quantidades de peças por modelo e tamanho. | P1 | D | CA14 |
| RF52 | O sistema deve disponibilizar ao cortador especificações de tecido, gola, manga e observações relevantes. | P1 | D | CA14 |
| RF53 | O sistema deve identificar a ordem de serviço de origem de cada item agrupado. | P1 | D | CA14 |
| RF54 | O sistema deve apresentar o prazo de entrega dos pedidos agrupados. | P1 | D | CA14 |
| RF55 | O sistema deve permitir registrar a conclusão das demandas de corte. | P1 | D | CA15 |
| RF56 | O sistema deve permitir registrar quantidades parcialmente cortadas. | P2 | V | CA15 |
| RF57 | O sistema deve atualizar as quantidades pendentes após o registro de conclusão do corte. | P1 | V | CA15 |

### 4.7 Sublimação

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF58 | O sistema deve apresentar os itens liberados e pendentes de sublimação. | P1 | V | CA16 |
| RF59 | O sistema deve permitir consultar a arte associada à ordem de serviço. | P1 | D | CA16 |
| RF60 | O sistema deve apresentar as especificações e quantidades das peças destinadas à sublimação. | P1 | V | CA16 |
| RF61 | O sistema deve permitir registrar a conclusão da sublimação. | P1 | V | CA16 |
| RF62 | O sistema deve permitir registrar quantidades parcialmente sublimadas. | P2 | V | CA16 |

### 4.8 Confecção

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF63 | O sistema deve apresentar os itens liberados e pendentes de confecção. | P1 | D | CA17 |
| RF64 | O sistema deve apresentar a quantidade de peças por modelo e tamanho. | P1 | D | CA17 |
| RF65 | O sistema deve apresentar as especificações de tecido, gola e manga das peças. | P1 | D | CA17 |
| RF66 | O sistema deve apresentar as observações relevantes para a confecção. | P1 | D | CA17 |
| RF67 | O sistema deve permitir registrar a conclusão da confecção. | P1 | D | CA17 |
| RF68 | O sistema deve permitir registrar quantidades parcialmente confeccionadas. | P2 | V | CA17 |

### 4.9 Acompanhamento da produção

| ID | Requisito | Prior. | Status | CA |
|---|---|---|---|---|
| RF69 | O sistema deve disponibilizar as informações atualizadas de cada pedido aos setores autorizados. | P1 | D | CA18 |
| RF70 | O sistema deve registrar a situação das etapas produtivas de cada item. | P1 | V | CA19 |
| RF71 | O sistema deve disponibilizar os itens ao setor seguinte conforme as regras de liberação da produção. | P1 | V | CA19 |
| RF72 | O sistema deve permitir consultar as etapas concluídas e pendentes de cada pedido. | P1 | D | CA18 |
| RF73 | O sistema deve registrar usuário, data e horário das atualizações de produção. | P1 | V | CA20 |
| RF74 | O sistema deve preservar o histórico das alterações relevantes nas ordens de serviço. | P2 | V | CA20 |
| RF75 | O sistema deve permitir registrar a conclusão da produção após a execução das etapas obrigatórias. | P1 | V | CA21 |
| RF76 | O sistema deve permitir registrar a entrega do pedido ao cliente. | P2 | V | CA21 |
| RF77 | O sistema deve impedir registros de produção que ultrapassem a quantidade autorizada para a etapa. | P1 | V | CA22 |

## 5. Fluxos funcionais principais

### Fluxo 01 — Cadastro de ordem de serviço

Ator: Atendente. Entradas: cliente, especificações, quantidades, prazo, informações comerciais e observações.

1. Identificar ou cadastrar cliente.
2. Informar características gerais.
3. Adicionar itens.
4. O sistema preenche as características herdadas.
5. Ajustar itens individualmente.
6. O sistema calcula o total de peças.
7. Registrar demais informações.
8. Formalizar a OS após confirmação do cliente.
9. Disponibilizar a OS aos setores autorizados conforme as condições de liberação.

Alternativo: identificar campos ausentes ou inválidos e impedir a formalização até a correção. Saída: OS identificada e armazenada.

### Fluxo 02 — Agrupamento de demandas de corte

Ator: Cortador. Entradas: itens pendentes e liberados para corte.

1. Acessar a tela de Corte.
2. Visualizar as cores com demandas pendentes.
3. Selecionar uma cor.
4. Consultar os pedidos correspondentes.
5. Consultar quantidades, modelos, tamanhos, tecidos e prazos.
6. Realizar cortes compatíveis.
7. Registrar conclusão.
8. Atualizar demandas pendentes.

Alternativo: identificar separadamente tecidos diferentes da mesma cor e manter demandas urgentes identificáveis. Saída: demandas atualizadas e itens disponíveis para etapas aplicáveis.

### Fluxo 03 — Acompanhamento da produção

Atores: administrador, atendente e funcionários da produção. Entradas: OS e registros das etapas produtivas.

1. Acessar demandas do setor.
2. Consultar especificações.
3. Executar atividade.
4. Registrar conclusão.
5. Atualizar situação da produção.
6. Disponibilizar informações atualizadas aos setores autorizados.

Alternativo: se aprovado o controle parcial, registrar somente a quantidade executada. Saída: situação atualizada, vinculada à OS original.

## 6. Requisitos não funcionais

Metas quantitativas e ambientes de teste são propostas técnicas a validar (PV12, PV16); use os valores abaixo como padrão.

| ID | Categoria | Requisito | Prior. | Status | CA |
|---|---|---|---|---|---|
| RNF01 | Usabilidade | Pelo menos 90% dos funcionários participantes deverão consultar uma OS sem auxílio após orientação inicial de até 10 minutos. | P1 | V | CA23 |
| RNF02 | Desempenho | Consulta e cadastro em até 3 segundos em pelo menos 95% das execuções, sob carga e rede definidas na homologação. | P1 | V | CA24 |
| RNF03 | Responsividade | Funcionalidades essenciais utilizáveis em telas de 360 px e 1366 px, sem sobreposição ou perda de acesso aos controles. | P1 | V | CA25 |
| RNF04 | Compatibilidade | Funcionalidades essenciais operantes nas versões de Chrome e Edge selecionadas para homologação. | P1 | V | CA26 |
| RNF05 | Segurança | Impedir acesso a informações e operações não autorizadas, inclusive via API. | P1 | V | CA27 |
| RNF06 | Segurança | Senhas administradas pelo sistema armazenadas por hash seguro, nunca em texto simples. | P1 | V | CA28 |
| RNF07 | Segurança | Comunicação em produção por HTTPS. | P1 | V | CA29 |
| RNF08 | Integridade | Nenhum pedido confirmado como salvo deverá perder informações após reinicialização. | P1 | V | CA30 |
| RNF09 | Consistência | Alterações simultâneas não deverão provocar perda silenciosa de dados ou duplicidade de registros de produção. | P1 | V | CA31 |
| RNF10 | Recuperabilidade | Backup diário e restauração testada, com perda máxima proposta de 24 horas. | P1 | V | CA32 |
| RNF11 | Acessibilidade | Informações essenciais não deverão depender exclusivamente de cores. | P1 | V | CA33 |
| RNF12 | Manutenibilidade | Código-fonte versionado e documentação de instalação, configuração e execução. | P1 | V | CA34 |
| RNF13 | Disponibilidade | Disponibilidade mensal mínima proposta de 99% no horário de funcionamento. | P2 | V | CA35 |
| RNF14 | Privacidade | Tratamento de dados pessoais conforme obrigações aplicáveis da LGPD, com acesso restrito e coleta limitada à finalidade. | P1 | V | CA36 |
| RNF15 | Idioma | Telas e mensagens destinadas aos funcionários em português brasileiro. | P1 | D | CA37 |

## 7. Regras de negócio

| ID | Regra | Status |
|---|---|---|
| RN01 | Uma OS deverá estar vinculada a um cliente. | D |
| RN02 | Um pedido somente será formalizado como OS após confirmação pelo cliente. | D |
| RN03 | Uma OS poderá conter múltiplos itens com características diferentes. | D |
| RN04 | A quantidade total de peças corresponderá à soma das quantidades dos itens. | D |
| RN05 | Cada item deverá possuir as especificações necessárias à produção. | D |
| RN06 | A quantidade de cada item será um número inteiro positivo. | V |
| RN07 | Peças da mesma cor poderão ser agrupadas para facilitar o corte. | D |
| RN08 | O agrupamento por cor não deverá descaracterizar diferenças de tecido, tamanho, modelo e demais especificações. | D |
| RN09 | Cada peça agrupada permanecerá vinculada à sua OS de origem. | D |
| RN10 | A organização do corte deverá considerar os prazos comprometidos. | V |
| RN11 | Alterações após o início do corte estarão sujeitas à autorização e avaliação da empresa. | V |
| RN12 | As etapas produtivas poderão variar conforme o tipo de peça e estampa. | D |
| RN13 | A conclusão de uma etapa não implica a conclusão das demais. | V |
| RN14 | A quantidade concluída não poderá ultrapassar a autorizada para a etapa. | V |
| RN15 | A produção somente será concluída quando todos os itens finalizarem as etapas obrigatórias. | V |
| RN16 | As formas de pagamento incluirão PIX, dinheiro e cartão. | D |
| RN17 | Pedidos cancelados não permanecerão nas demandas ativas de produção. | V |

## 8. Restrições e premissas

### 8.1 Restrições do projeto (obrigatórias)

| ID | Restrição |
|---|---|
| R01 | Aplicação web de uso interno. |
| R02 | Não utilizar modelo de gerenciamento baseado no Trello. |
| R03 | Não haverá tela exclusiva destinada à criação ou edição de artes. |
| R04 | Anexação de arte pela tela de Atendimento. |
| R05 | Não haverá campo obrigatório de descrição livre das peças quando as especificações forem suficientes. |
| R06 | Utilizar o termo “Tipo de estampa”. |
| R07 | O agrupamento não deverá depender obrigatoriamente da criação manual de lotes de corte ou pacotes de produção. |

### 8.2 Premissas

| ID | Premissa |
|---|---|
| PR01 | A empresa disponibilizará dispositivos adequados aos setores. |
| PR02 | A empresa possuirá conectividade suficiente para utilizar a aplicação web. |
| PR03 | Os funcionários receberão orientação inicial. |
| PR04 | As informações serão mantidas atualizadas pelos responsáveis. |
| PR05 | A empresa disponibilizará uma relação padronizada de tecidos, cores, modelos, tamanhos, golas, mangas e tipos de estampa. |
| PR06 | As artes serão produzidas externamente e anexadas à OS. |
| PR07 | O protótipo servirá como referência, sem substituir a validação dos requisitos. |
| PR08 | Os setores terão acesso a uma fonte de dados compartilhada. |

Consequência prática de PR05: tecidos, cores, modelos, tamanhos, golas, mangas e tipos de estampa vêm de **listas padronizadas (catálogos) cadastradas no sistema**, não de texto livre.

## 9. Critérios de aceite

### 9.1 Funcionais
| ID | Requisitos | Critério de aceite |
|---|---|---|
| CA01 | RF01, RF06 | Usuário com credenciais válidas acessa e encerra sessão; credenciais inválidas não concedem acesso. |
| CA02 | RF02, RF03, RF04, RF05 | Administrador cadastra, atribui perfil e desativa usuários; usuário comum não executa operações administrativas não autorizadas. |
| CA03 | RF07, RF08, RF09, RF10, RF11, RF12 | Painel apresenta pedidos e quantidades correspondentes aos registros, respeita filtros e identifica atrasos. |
| CA04 | RF13, RF14, RF15, RF21 | Cliente cadastrado pode ser localizado e atualizado; pedidos anteriores podem ser consultados. |
| CA05 | RF16, RF17, RF18, RF19, RF22 | Após preenchimento válido e confirmação, OS com identificador único é armazenada com cliente, prazo e observações. |
| CA06 | RF20, RF23 | Alterações e cancelamentos autorizados são registrados; operações proibidas são impedidas. |
| CA07 | RF24, RF38 | Impedir formalização com campos obrigatórios ausentes e rejeitar quantidades inválidas. |
| CA08 | RF25, RF26, RF27, RF28, RF29, RF30, RF31, RF32, RF33 | Uma OS armazena itens com diferentes tecidos, cores, golas, mangas, estampas, modelos, tamanhos e quantidades. |
| CA09 | RF34 | Itens de 20, 15 e 10 peças resultam em total de 45 peças. |
| CA10 | RF35, RF36, RF37 | Novo item herda características gerais; alteração individual não modifica indevidamente os demais. |
| CA11 | RF39, RF40, RF41 | Arte de formato permitido pode ser anexada e visualizada por usuários autorizados; substituição respeita regras aprovadas. |
| CA12 | RF42, RF43, RF44 | Informações comerciais e forma de pagamento são armazenadas e consultadas corretamente. |
| CA13 | RF45, RF46, RF47, RF48, RF49 | Dois pedidos azuis de 20 e 30 peças pendentes aparecem na seleção azul, totalizando 50 peças, sem outras cores. |
| CA14 | RF50, RF51, RF52, RF53, RF54 | Itens da mesma cor com tecidos distintos permanecem separados, com quantidades, especificações, OS de origem e prazo. |
| CA15 | RF55, RF56, RF57 | Conclusão atualiza demandas pendentes sem duplicidade; se aprovado controle parcial, descontar apenas quantidade executada. |
| CA16 | RF58, RF59, RF60, RF61, RF62 | Sublimação apresenta demandas aplicáveis e liberadas, com arte e especificações; conclusão atualiza andamento. |
| CA17 | RF63, RF64, RF65, RF66, RF67, RF68 | Confecção apresenta demandas aplicáveis e liberadas, especificações e quantidades; conclusão atualiza andamento. |
| CA18 | RF69, RF72 | Após alteração confirmada, outro usuário autorizado consulta os dados atualizados sem recadastrar o pedido. |
| CA19 | RF70, RF71 | Conclusão de etapa disponibiliza itens às etapas seguintes aplicáveis, conforme roteiro aprovado. |
| CA20 | RF73, RF74 | Alteração relevante identifica OS, usuário, data, horário e atualização realizada. |
| CA21 | RF75, RF76 | Impedir conclusão da produção com etapas obrigatórias pendentes e permitir registro de entrega conforme regras aprovadas. |
| CA22 | RF77 | Para demanda autorizada de 50 peças, impedir registros de conclusão superiores a 50. |

Exemplos numéricos úteis como dados de teste: CA09 (itens de 20, 15 e 10 → total 45), CA13 (pedidos azuis de 20 e 30 pendentes → 50 na seleção azul), CA22 (autorizado 50 → rejeitar conclusão acima de 50).

### 9.2 Não funcionais

| ID | Requisito | Método de verificação |
|---|---|---|
| CA23 | RNF01 | Teste de usabilidade com funcionários representativos; registrar percentual de conclusão sem auxílio. |
| CA24 | RNF02 | Testes de desempenho nas condições acordadas; verificar percentil 95 dos tempos de resposta. |
| CA25 | RNF03 | Testar funcionalidades essenciais nas resoluções definidas. |
| CA26 | RNF04 | Executar testes funcionais nos navegadores selecionados. |
| CA27 | RNF05 | Tentar acessar recursos e operações não autorizadas pela interface e API. |
| CA28 | RNF06 | Inspecionar o mecanismo de armazenamento das senhas. |
| CA29 | RNF07 | Verificar HTTPS no ambiente de produção. |
| CA30 | RNF08 | Cadastrar pedidos, reiniciar a aplicação e verificar persistência. |
| CA31 | RNF09 | Simular atualizações simultâneas e verificar consistência. |
| CA32 | RNF10 | Verificar backups e realizar teste de restauração. |
| CA33 | RNF11 | Verificar identificação textual de cores, situações e informações essenciais. |
| CA34 | RNF12 | Reproduzir instalação e execução com documentação técnica e repositório. |
| CA35 | RNF13 | Monitorar disponibilidade durante horário acordado. |
| CA36 | RNF14 | Revisar coleta, armazenamento, permissões e procedimentos de dados pessoais. |
| CA37 | RNF15 | Inspecionar telas e mensagens destinadas aos funcionários. |

### 9.3 Condições para homologação
- Todos os requisitos essenciais aprovados implementados e seus critérios de aceite atendidos.
- Regras de negócio aplicáveis à produção validadas.
- Dados compartilhados corretamente entre dispositivos e setores.
- Testes de segurança, integridade e recuperação de dados concluídos.
- Funcionários conseguem executar suas atividades essenciais; sem falhas críticas que impeçam a operação.
- Proprietária aprova a versão apresentada.

## 10. Pendências de validação (PV) e decisões provisórias

Coluna "Decisão provisória" é **[SUGESTÃO]** (não consta no documento). Implemente assim, de forma isolada e configurável, e registre em `docs/DECISOES.md` até a validação.

| ID | Pendência | Responsável proposto | Decisão provisória [SUGESTÃO] |
|---|---|---|---|
| PV01 | Definir campos obrigatórios para formalizar OS. | Atendimento | Obrigatórios para formalizar: cliente; prazo de entrega; ao menos 1 item; cada item com tecido, cor, gola, manga, tipo de estampa, modelo, tamanho e quantidade inteira ≥ 1 (RF24, RN01, RN05, RN06). Pagamento não bloqueia a formalização. |
| PV02 | Definir permissões de cada perfil. | Administração | Matriz de permissões em um único arquivo/tabela de configuração. Padrão: Administrador = tudo; Atendente = clientes, pedidos/OS, itens, arte, pagamento e consulta; Cortador = tela Corte + leitura de OS; Sublimação = tela Sublimação + ver arte; Confecção = tela Confecção. |
| PV03 | Determinar quando o corte pode iniciar antes da aprovação da arte. | Atendimento e Corte | Não condicionar o corte à aprovação da arte; item fica liberado para corte quando a OS é formalizada. Concentrar a regra em uma função de liberação. |
| PV04 | Definir sequência produtiva por tipo de estampa. | Produção | Roteiro por tipo de estampa configurável (tabela). Padrão inicial editável: com sublimação = corte → sublimação → confecção; sem sublimação = corte → confecção. |
| PV05 | Confirmar necessidade de controle parcial de quantidades. | Produção | Modelar produção por quantidade desde o início (autorizada x concluída por item e etapa). Concluir tudo = registrar a quantidade restante. Parcial (RF56, RF62, RF68) ativo, atrás de uma flag de configuração. |
| PV06 | Definir funcionalidades definitivas da Sublimação. | Sublimação | Implementar RF58–RF62 como escritos. |
| PV07 | Definir alterações e cancelamentos após início da produção. | Administração | Após qualquer registro de produção no item: edição de especificações e cancelamento somente por Administrador, sempre com histórico (RF74). |
| PV08 | Confirmar situações de pagamento e pagamentos parciais. | Atendimento e Administração | Situação do pagamento como lista extensível: pendente, parcial, pago. |
| PV09 | Definir formatos e limites de arquivos de arte. | Desenvolvimento e Design | Formatos padrão PNG, JPG e PDF; limite padrão 20 MB; ambos em constantes de configuração. |
| PV10 | Definir tratamento de urgências nos agrupamentos. | Corte e Administração | Sem marcação manual de urgência: ordenar/destacar por prazo (mais próximo e atrasado primeiro) dentro do agrupamento, com texto além de cor (RNF11). |
| PV11 | Confirmar acesso direto do designer. | Design | Sem acesso e sem perfil para o designer. |
| PV12 | Aprovar metas dos RNFs. | Administração e Desenvolvimento | Usar as metas dos RNFs como estão na seção 6. |
| PV13 | Definir identificação física das peças entre setores. | Produção | Fora do sistema. Apenas exibir número da OS e do item em todas as telas de produção. |
| PV14 | Confirmar funcionalidades de conferência, finalização e entrega. | Administração | Implementar RF75 (conclusão da produção) e RF76 (entrega); sem etapa separada de conferência. |
| PV15 | Validar informações da terceira entrevista. | Desenvolvimento | Sem ação para o agent. |
| PV16 | Definir infraestrutura, hospedagem, carga e condições de homologação. | Desenvolvimento | Hospedagem indefinida: toda configuração por variáveis de ambiente; documentar instalação e execução (RNF12). |

## 11. Arquitetura e modelo de dados **[SUGESTÃO]**

Stack: Next.js + React + Supabase (Postgres, Auth, Storage, RLS). Nada abaixo consta no documento; ajuste livremente, mantendo os requisitos.

### 11.1 Princípios
- **Segurança no banco**: habilitar RLS em todas as tabelas, com políticas por perfil; checar permissão também nas rotas/Server Actions (RNF05, inclusive via API). Chave `service_role` somente no servidor, nunca no cliente.
- **Senhas**: delegar ao Supabase Auth (hash seguro, RNF06). Cadastro/desativação de usuários pelo administrador via código de servidor (RF02–RF04).
- **Agrupamento de corte é consulta, não entidade**: sem tabela de lotes/pacotes (R07). Agrupar itens da etapa Corte por `cor` e, dentro dela, por `tecido`, mantendo `os_id`, modelo, tamanho, quantidade pendente e prazo (RN07–RN09, RF46–RF54).
- **Cor nunca sozinha**: amostra de cor sempre acompanhada do nome; situações e atrasos com texto/ícone (RF47, RNF11).
- **Consistência**: registrar produção por função SQL/RPC transacional que valida `quantidade_concluida + nova ≤ quantidade_autorizada` (RN14, RF77), com bloqueio otimista (`versao`/`updated_at`) nas edições concorrentes (RNF09).
- **Idioma**: UI e mensagens em pt-BR (RNF15). Nomes de tabelas/colunas em português sem acento, alinhados ao documento.
- **Responsivo**: funcionar em 360 px e 1366 px (RNF03); Chrome e Edge (RNF04).

### 11.2 Entidades principais
| Tabela | Campos principais |
|---|---|
| `perfis` | id (= auth.users.id), nome, papel (`administrador, atendente, cortador, sublimacao, confeccao`), ativo |
| `clientes` | id, nome, contato (telefone/e-mail), documento opcional, timestamps |
| `tecidos`, `cores` (com valor de amostra), `modelos`, `tamanhos`, `golas`, `mangas`, `tipos_estampa` | catálogos padronizados (PR05); `tipos_estampa` pode ter flag de sublimação |
| `ordens_servico` | id, numero único (RF17), cliente_id, situacao (`pedido, formalizada, em_producao, producao_concluida, entregue, cancelada`), prazo_entrega, observacoes, caracteristicas_gerais (jsonb), valor_total, forma_pagamento (`pix, dinheiro, cartao`), situacao_pagamento, arte_path, versao, timestamps |
| `itens_os` | id, os_id, tecido_id, cor_id, gola_id, manga_id, tipo_estampa_id, modelo_id, tamanho_id, quantidade (inteira ≥ 1, CHECK) |
| `etapas_item` | item_id, etapa (`corte, sublimacao, confeccao`), ordem, quantidade_autorizada, quantidade_concluida (CHECK ≤ autorizada), situacao (`bloqueado, liberado, em_andamento, concluido`) |
| `registros_producao` | id, item_id, etapa, quantidade, usuario_id, criado_em (log apenas de inserção, RF73) |
| `historico_os` | id, os_id, usuario_id, acao, dados (jsonb), criado_em (RF74) |
| `roteiros` | tipo_estampa_id, etapa, ordem (PV04) |

Total de peças da OS = soma de `itens_os.quantidade`, calculado, não digitado (RF34, RN04). Novos itens herdam `caracteristicas_gerais` e podem ser alterados individualmente sem afetar os demais (RF35–RF37, CA10).

Artes: bucket privado do Supabase Storage; acesso por política conforme perfil; guardar apenas o caminho em `ordens_servico` (RF39–RF41). Pedidos cancelados saem das demandas ativas (RN17) mas permanecem no banco (RF23).

### 11.3 Ordem de implementação (do anexo do documento)
1. **Validação**: confirmar escopo, resolver pendências, comparar requisitos com o protótipo (se houver código existente, classificar cada requisito em `requirements.json` antes de reescrever qualquer coisa).
2. **Estrutura fundamental**: banco compartilhado, autenticação, permissões, persistência (RF01–RF06 + RNFs).
3. **Atendimento**: clientes, pedidos, especificações, pagamentos, artes (RF13–RF44).
4. **Corte**: agrupamento por cor e atualização de demandas (RF45–RF57).
5. **Produção**: Sublimação, Confecção e comunicação entre etapas (RF58–RF77).
6. **Administração**: painel administrativo (RF07–RF12).
7. **Testes e homologação**: executar CA01–CA37 e corrigir falhas.
8. **Avaliação Lean**: comparar indicadores antes/depois (fora do sistema).

## 12. Limitações conhecidas da especificação
A terceira entrevista não foi integralmente analisada; a versão mais recente do protótipo não foi inspecionada; prioridades, metas de qualidade, permissões e backups são propostas; exigências específicas do edital não foram verificadas; benefícios Lean ainda precisam ser medidos.
