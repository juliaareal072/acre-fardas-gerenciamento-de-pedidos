# Acre Fardas — Sistema de Gerenciamento de Pedidos e Produção

> **Projeto:** Indústria Digital  
> **Empresa:** Acre Fardas  
> **Status do Projeto:** Protótipo Inicial / Em Validação de Requisitos  

---

## 1. Visão Geral

O **Sistema de Gerenciamento de Pedidos e Produção da Acre Fardas** é uma aplicação web de uso interno projetada para digitalizar, centralizar e estruturar o fluxo operacional de pedidos e ordens de serviço (OS) da fábrica, integrando os setores de **Atendimento, Design, Corte, Sublimação e Confecção**.

A concepção do sistema fundamenta-se nos princípios do **Lean Manufacturing**, visando mitigar desperdícios operacionais mapeados no chão de fábrica (superprocessamento, movimentação desnecessária, transporte de papéis/tecidos, espera e defeitos) por meio de uma fonte única e compartilhada de dados.

### 1.1. Problemas Mapeados e Objetivos de Negócio

| ID Problema | Gargalo Identificado | Objetivos Relacionados | Indicadores Lean (KPIs) |
| :--- | :--- | :--- | :--- |
| **P01** | Registro repetitivo de informações de um mesmo pedido em documentos físicos distintos | **OBJ01**, **OBJ02** — Centralização digital e eliminação de duplicidade | **IND01** (Tempo de registro), **IND02** (Qtd. registros duplicados) |
| **P02** | Deslocamento físico de colaboradores para consulta ou transmissão de dados entre setores | **OBJ01**, **OBJ03** — Acesso remoto compartilhado entre setores | **IND03** (Deslocamentos entre setores) |
| **P03** | Retirada e armazenamento repetitivo de rolos de tecido durante a etapa de corte | **OBJ03**, **OBJ04** — Agrupamento inteligente de demandas por cor | **IND04** (Ciclos de manuseio de tecidos) |
| **P04** | Dificuldade de rastreabilidade do status de execução dos pedidos em tempo real | **OBJ06** — Visibilidade das etapas concluídas, pendentes e prazos | **IND06** (Tempo de consulta de OS) |
| **P05** | Risco de falhas e retrabalhos por ausência ou interpretação ambígua de especificações | **OBJ05** — Padronização técnica e validação obrigatória de campos | **IND05** (Ocorrências de retrabalho) |

---

## 2. Escopo e Fronteiras do Sistema

### 2.1. Escopo Definido (In-Scope)
* **Controle de Acesso (`E01`):** Autenticação individual e restrição de funcionalidades por perfil operacional (`RF01`–`RF06`).
* **Gestão Comercial e Clientes (`E02`, `E03`, `E07`):** Cadastro/consulta de clientes, formalização de pedidos, registro de prazos, observações, valores e condições de pagamento (`RF13`–`RF24`, `RF42`–`RF44`).
* **Especificação Técnica Padronizada (`E04`, `E05`):** Composição de múltiplos itens por OS com herança de características gerais (tecido, cor, gola, manga, tipo de estampa, modelo e grade de tamanhos) (`RF25`–`RF38`).
* **Gestão de Arquivos de Arte (`E06`):** Anexação de artes externas na OS pela equipe de Atendimento e visualização pelos setores autorizados (`RF39`–`RF41`, `RF59`).
* **Otimização de Corte (`E08`):** Agrupamento automático de itens pendentes por cor e tipo de tecido, preservando o vínculo com a OS de origem e o prazo de entrega (`RF45`–`RF57`).
* **Rastreabilidade Produtiva (`E09`, `E10`, `E12`):** Controle de liberação e conclusão por etapa (Corte, Sublimação, Confecção), histórico de alterações com auditoria de usuário/data/hora e registro de entrega (`RF58`–`RF77`).
* **Painel Administrativo (`E11`):** Visão consolidada da operação, filtros por situação/setor/prazo e sinalização visual de atrasos (`RF07`–`RF12`).

### 2.2. Limites Explícitos (Out-of-Scope)
Conforme a Seção 2.2 da Especificação de Requisitos, **não** fazem parte do escopo desta solução:
* **L01:** Loja virtual / e-commerce externo.
* **L02:** Gestão financeira completa (fluxo de caixa, contabilidade).
* **L03:** Ferramentas internas de criação ou edição gráfica de artes.
* **L04:** Gestão de compras e fornecedores.
* **L05:** Recursos humanos e folha de pagamento.
* **L06:** Integração ou controle automatizado de maquinário industrial.
* **L07:** Controle completo de inventário/estoque de insumos.
* **L08:** Gestão de oficinas ou parceiros terceirizados.

---

## 3. Atores e Perfis de Acesso

| ID | Perfil | Responsabilidades Principais |
| :--- | :--- | :--- |
| **A01** | **Administrador** | Gerenciar usuários/permissões, auditar alterações, autorizar exceções e acompanhar indicadores globais no painel administrativo. |
| **A02** | **Atendente** | Cadastrar clientes, registrar pedidos, definir especificações técnicas, anexar arquivos de arte, registrar pagamentos e formalizar OS. |
| **A03** | **Cortador** | Consultar demandas agrupadas por cor/tecido, verificar prazos e registrar a conclusão (total ou parcial) do corte. |
| **A04** | **Operador de Sublimação** | Consultar itens liberados para estamparia, visualizar a arte vinculada à OS e registrar a execução. |
| **A05** | **Funcionário da Confecção** | Consultar especificações técnicas (tecido, gola, manga, tamanhos) e registrar a finalização da costura/acabamento. |

> **Nota sobre Design (`ST03` / `PV11`):** O designer atua como parte interessada na elaboração externa das artes. Não haverá interface exclusiva para criação de artes (`R03`); a necessidade de credencial de acesso direto para consulta encontra-se em validação.

---

## 4. Regras de Negócio e Restrições Arquiteturais

### 4.1. Regras de Negócio Consolidada (`Status: D`) e Propostas (`Status: V`)
* **Vínculo e Formalização (`RN01`, `RN02`):** Toda OS deve estar vinculada a um cliente cadastrado e somente é formalizada após confirmação do mesmo, exigindo preenchimento válido dos campos obrigatórios (`RF24`).
* **Composição de Itens (`RN03`–`RN06`):** Uma OS suporta múltiplos itens com especificações distintas. O total de peças é calculado automaticamente pela soma das quantidades inteiras positivas de cada item.
* **Agrupamento de Corte (`RN07`–`RN10`):** Peças da mesma cor são agrupadas para reduzir trocas de rolos, mas **devem manter separação por tipo de tecido**, tamanho, modelo, OS de origem e prioridade de prazo.
* **Roteiro e Controle de Execução (`RN11`–`RN15`, `RN17`):** As etapas produtivas variam conforme o tipo de estampa. A quantidade registrada como concluída nunca pode exceder a quantidade autorizada para a etapa (`RF77`). A OS só é considerada concluída quando todos os itens finalizam suas etapas obrigatórias
* **Comercial (`RN16`):** Formas de pagamento previstas incluem PIX, dinheiro e cartão.

### 4.2. Restrições Técnicas e de Interface (`R01`–`R07`)
1. **R01:** Aplicação web de uso estritamente interno.
2. **R02:** Não adotar paradigma visual de quadros estilo Trello/Kanban genérico para o fluxo produtivo.
3. **R03 / R04:** Ausência de editor gráfico interno; upload de artes centralizado na tela de Atendimento.
4. **R05:** Evitar campos obrigatórios de texto livre quando as especificações estruturadas forem suficientes.
5. **R06:** Padronização terminológica obrigatória utilizando o termo **"Tipo de estampa"**.
6. **R07:** O agrupamento de corte deve operar dinamicamente sem exigir que o operador crie lotes ou pacotes manuais previamente.
---

## 5. Fluxos Operacionais Principais

### Fluxo 01 — Cadastro e Formalização de OS (`Atendimento`)
1. Identificar cliente existente ou efetuar novo cadastro (`RF13`, `RF14`).
2. Definir características gerais do pedido (tecido, cor, gola, manga, tipo de estampa) para herança automática (`RF35`, `RF36`).
3. Adicionar itens por modelo/tamanho/quantidade, realizando ajustes individuais quando necessário (`RF25`–`RF33`, `RF37`).
4. Validar cálculo automático do total de peças (`RF34`), anexar arquivo de arte (`RF39`), registrar prazo (`RF18`) e dados comerciais (`RF42`–`RF44`).
5. Formalizar a OS (`RF22`) e disponibilizá-la aos setores conforme regras de liberação (`RF71`).

### Fluxo 02 — Agrupamento Dinâmico de Demandas (`Corte`)
1. Acessar o painel de demandas pendentes de corte (`RF45`).
2. Visualizar amostras visuais e nominais das cores com pendências e seus respectivos totais (`RF46`, `RF47`, `RF49`).
3. Selecionar uma cor para inspecionar os pedidos agrupados, segmentados por **tipo de tecido**, modelo, tamanho, OS de origem e prazo (`RF48`, `RF50`–`RF54`).
4. Executar o corte e registrar a conclusão total ou parcial, atualizando o saldo pendente (`RF55`–`RF57`).

### Fluxo 03 — Execução e Rastreabilidade (`Sublimação e Confecção`)
1. Consultar itens liberados para o respectivo setor (`RF58`, `RF63`).
2. Inspecionar especificações técnicas e arte vinculada (`RF59`, `RF60`, `RF64`–`RF66`).
3. Registrar conclusão (com log de usuário, data e hora) para liberar a etapa subsequente ou finalizar a produção (`RF61`, `RF67`, `RF70`–`RF75`).

---

## 6. Requisitos Não Funcionais (Qualidade e Segurança)

* **Usabilidade e Acessibilidade (`RNF01`, `RNF11`, `RNF15`):** Interface 100% em português brasileiro (`pt-BR`); identificação de cores e status acompanhada de rótulos textuais (não depender apenas de distinção cromática); operação autônoma após orientação de até 10 minutos.
* **Desempenho e Responsividade (`RNF02`, `RNF03`, `RNF04`):** Tempo de resposta $\le 3\text{s}$ (percentil 95); layout funcional entre `360px` (dispositivos móveis) e `1366px` (desktops); compatibilidade homologada com Google Chrome e Microsoft Edge.
* **Segurança e Privacidade (`RNF05`–`RNF07`, `RNF14`):** Controle de acesso validado no backend/API; armazenamento de senhas via hash criptográfico seguro; tráfego em produção sob HTTPS; conformidade com a LGPD.
* **Confiabilidade e Manutenibilidade (`RNF08`–`RNF10`, `RNF12`, `RNF13`):** Persistência transacional sem perda silenciosa em atualizações concorrentes; rotina de backup diário com RPO máximo de 24h; disponibilidade alvo de 99% em horário comercial; código versionado com documentação de implantação.

---

## 7. Pendências de Validação e Pontos em Aberto

Os itens abaixo encontram-se catalogados na Seção 6.4 da Especificação de Requisitos e aguardam definição formal junto às partes interessadas antes da implementação definitiva:

### 7.1. Regras de Negócio e Operação (`Aguardando Homologação`)
* [ ] **PV01 / PV08:** Definir lista exata de campos obrigatórios para formalização da OS e regras para pagamentos parciais.
* [ ] **PV03:** Estabelecer critério de liberação do Corte antes ou somente após aprovação final da arte.
* [ ] **PV04:** Mapear a matriz de roteiro produtivo (sequência obrigatória de etapas) conforme cada **Tipo de estampa**.
* [ ] **PV05 / PV06 / PV14:** Confirmar adoção de apontamento parcial de produção (`RF56`, `RF62`, `RF68`), detalhar fluxo da Sublimação e definir etapas de conferência final e entrega (`RF76`).
* [ ] **PV07:** Definir alçadas de aprovação e impacto operacional para edição ou cancelamento de OS após início do corte (`RF20`, `RF23`, `RN11`).
* [ ] **PV10 / PV13:** Definir critérios visuais/operacionais para pedidos urgentes no agrupamento de corte e método de identificação física das peças entre setores.
* [ ] **PV02 / PV11:** Fechar matriz de permissões por perfil e decidir sobre acesso direto do Designer ao sistema.

### 7.2. Arquitetura, Infraestrutura e Engenharia (`A Definir`)
* [ ] **Stack Tecnológica:** Definir oficialmente linguagens, frameworks de frontend/backend e SGBD relacional para substituir a persistência local do protótipo (`localStorage`) por banco compartilhado (`PR08`).
* [ ] **PV09:** Especificar formatos de arquivo suportados (ex.: `.pdf`, `.cdr`, `.ai`, `.png`), tamanho máximo de upload e estratégia de armazenamento (object storage / filesystem) para as artes.
* [ ] **PV12 / PV16:** Homologar SLAs dos Requisitos Não Funcionais, infraestrutura de hospedagem, ambiente de testes e estratégia automatizada de backup (`RNF10`).
* [ ] **PV15:** Incorporar conclusões da terceira entrevista de levantamento e revisar aderência ao edital do programa Indústria Digital.

---

## 8. Roteiro de Desenvolvimento (Roadmap)

Conforme o **Anexo — Roteiro para a Versão Final** da Especificação de Requisitos:

| Fase | Etapa | Escopo Técnico | Referência | Status |
| :--- | :--- | :--- | :--- | :--- |
| **0** | **Protótipo Inicial** | Validação visual de fluxo e cadastro local em navegador | Protótipo Web | Concluído |
| **1** | **Validação de Requisitos** | Resolução das pendências (`PV01`–`PV16`) e assinatura de homologação | Seções 2, 3 e 6 | Em andamento |
| **2** | **Estrutura Fundamental** | Configuração de repositório, banco compartilhado, autenticação e RBAC | `RF01`–`RF06`, `RNFs` | Pendente |
| **3** | **Módulo Atendimento** | CRUD de clientes, OS multi-item com herança, upload de artes e pagamentos | `RF13`–`RF44` | Pendente |
| **4** | **Módulo Corte** | Motor de agrupamento dinâmico por cor/tecido e baixa de demandas | `RF45`–`RF57` | Pendente |
| **5** | **Módulo Produção** | Telas de Sublimação e Confecção, transição de estados e log de auditoria | `RF58`–`RF77` | Pendente |
| **6** | **Painel Administrativo** | Dashboards gerenciais, filtros avançados e alertas de atraso | `RF07`–`RF12` | Pendente |
| **7** | **Testes e Homologação** | Execução formal da matriz de critérios de aceite (`CA01`–`CA37`) | Seção 7.1 e 7.2 | Pendente |
| **8** | **Avaliação Lean** | Coleta pós-implantação e comparativo dos indicadores (`IND01`–`IND06`) | Seção 1.4 e 7.4 | Pendente |

---

## 9. Instalação e Execução

> *Seção reservada para documentação técnica de setup local, variáveis de ambiente (`.env`), migrações de banco de dados e comandos de build/deploy após definição da stack oficial na **Fase 2** (`RNF12`).*

```bash
# Estrutura prevista para inicialização do ambiente
git clone <url-do-repositorio>
cd acre-fardas-producao
# [A definir: instalação de dependências, configuração de banco e execução]

## 10. Governança e Aprovação

A formalização do sistema e a evolução da especificação de requisitos para a versão definitiva seguem a divisão de responsabilidades definida no documento de requisitos (Seção 3.3, Seção 7.5 e Seção 7.7):

* **Proprietária (Acre Fardas):** Responsável pela aprovação do escopo, das regras de negócio, da homologação final da versão apresentada e da validação do sistema junto à operação.
* **Funcionários / Operação (Atendimento, Corte, Sublimação e Confecção):** Responsáveis pela validação das funcionalidades operacionais, da facilidade de utilização no dia a dia e da aderência ao fluxo real dos setores.
* **Equipe de Desenvolvimento:** Responsável pela viabilidade técnica, arquitetura, implementação, execução dos testes e critérios de aceite (`CA01`–`CA37`) e manutenção da solução.

### 10.1. Condições para Homologação e Encerramento da Validação

A versão final será considerada apta para homologação quando atender aos seguintes critérios:

* Todos os requisitos essenciais (`P1`) aprovados estiverem implementados.
* Os critérios de aceite associados aos requisitos essenciais forem atendidos.
* As regras de negócio aplicáveis à produção estiverem devidamente validadas.
* Os dados forem compartilhados corretamente entre dispositivos e setores.
* Os testes de segurança, integridade e recuperação de dados forem concluídos.
* Os funcionários conseguirem executar suas atividades essenciais no sistema.
* Não existirem falhas críticas que impeçam a operação.
* A proprietária aprovar formalmente a versão apresentada[cite: 12].

> **Registro de Validação:** A Especificação de Requisitos (Versão 1.0, de 25/11/2026) encontra-se em situação de **aguardando validação** pelo representante da Acre Fardas e pela equipe de desenvolvimento, com comprovação dos benefícios industriais prevista por meio da comparação dos indicadores coletados antes e depois da utilização do sistema[cite: 1, 12, 13].
