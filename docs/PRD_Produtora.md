# PRD — Sistema de Gerenciamento de Produtora
## Vídeo & Fotos para Redes Sociais
Versão: 1.0 · Status: Draft · Metodologia: GSD — User Stories & Epics Escopo: Greenfield · End-to-End · 4 Perfis de Usuário


## Índice
Visão Geral
Referência de Design — Claude Design
Perfis de Usuário
Roadmap de Fases
Epics & User Stories
## EP-01 · Autenticação e Perfis
## EP-02 · Gestão de Clientes (CRM)
## EP-03 · Propostas e Contratos
## EP-04 · Gestão de Projetos
## EP-05 · Produção e Assets
## EP-06 · Aprovações — Portal do Cliente
## EP-07 · Entrega e Calendário Editorial
## EP-08 · Financeiro
## EP-09 · Métricas e Relatórios
Requisitos Não-Funcionais Globais
Arquitetura de Informação
Glossário


## 1. Visão Geral
### Problema central
Produtoras de conteúdo para redes sociais operam com informações dispersas em WhatsApp, planilhas, Google Drive e e-mail. Isso gera retrabalho, perda de histórico, aprovações confusas e dificuldade em escalar operações sem perder qualidade e organização.
### Solução
Um sistema web centralizado com quatro perfis de acesso (Gestor, Produtor, Criativo e Cliente), cobrindo CRM, projetos, produção, aprovações, calendário editorial, financeiro e métricas — tudo integrado, com portal do cliente incluído.
### Objetivos de negócio
Eliminar o uso de WhatsApp e e-mail para comunicação de aprovações
Centralizar todos os assets e arquivos de produção por cliente
Dar ao gestor visibilidade financeira e operacional em tempo real
Oferecer ao cliente uma experiência profissional de acompanhamento


## 2. Referência de Design — Claude Design
⚠️ Instrução de implementação: use o claude_design MCP para importar o projeto de referência antes de iniciar qualquer tela.
### Parâmetros de importação
### Design Tokens
### Tipografia
### Telas a implementar


## 3. Perfis de Usuário


## 4. Roadmap de Fases


## 5. Epics & User Stories
## EP-01 · Autenticação e Perfis de Usuário
#### US-001 · Criar contas e perfis de equipe

História:

Como Gestor, quero criar contas e definir perfis para cada membro da equipe, para que cada um acesse apenas o que é relevante para sua função.

Critérios de aceite:

Perfis disponíveis: Gestor, Produtor, Criativo, Cliente
Permissões granulares por módulo
Convite por e-mail com link de ativação


#### US-002 · Acesso via convite ao portal

História:

Como Cliente, quero receber um convite por e-mail para acessar o portal, para que não precise criar conta manualmente.

Critérios de aceite:

E-mail com link válido por 72h
Acesso restrito aos próprios projetos
Primeiro acesso define senha


#### US-003 · Redefinição de senha

História:

Como qualquer usuário, quero redefinir minha senha pelo e-mail cadastrado.

Critérios de aceite:

Link expira em 1h
Confirmação por e-mail após troca
Sem exibição da senha anterior


#### US-004 · Desativar colaborador

História:

Como Gestor, quero desativar temporariamente o acesso de um colaborador sem perder o histórico.

Critérios de aceite:

Usuário desativado não faz login
Dados preservados
Reativação disponível a qualquer momento


## EP-02 · Gestão de Clientes (CRM)
#### US-005 · Cadastrar novo cliente

História:

Como Gestor, quero cadastrar um novo cliente com dados de contato, redes sociais e segmento.

Critérios de aceite:

Campos: razão social, CNPJ/CPF, contato, e-mail, redes ativas, segmento
Validação de duplicatas por CNPJ/e-mail
Status ativo/inativo


#### US-006 · Histórico de projetos do cliente

História:

Como Produtor, quero visualizar o histórico completo de projetos de um cliente antes de iniciar um novo.

Critérios de aceite:

Timeline com projetos anteriores, status e entregas
Filtro por período
Link direto para o projeto


#### US-007 · Notas internas sobre cliente

História:

Como Gestor, quero registrar observações estratégicas sobre o cliente visíveis apenas à equipe interna.

Critérios de aceite:

Campo rich-text por cliente
Visível apenas para equipe interna
Histórico de edições


#### US-008 · Personas e público-alvo

História:

Como Gestor, quero vincular personas e público-alvo ao perfil do cliente para orientar a equipe criativa.

Critérios de aceite:

Cadastro: nome, faixa etária, interesses, canais preferidos
Múltiplas personas por cliente
Exibido no briefing do projeto


#### US-009 · Painel de clientes ativos

História:

Como Gestor, quero ver um painel com status de todos os clientes ativos.

Critérios de aceite:

Cards por cliente: projetos ativos, última atualização, status do contrato
Ordenável e filtrável
Indicador de inatividade > 30 dias


## EP-03 · Propostas e Contratos
#### US-010 · Criar proposta a partir de template

História:

Como Gestor, quero criar uma proposta comercial a partir de um template pré-definido.

Critérios de aceite:

Templates por tipo de serviço (vídeo, foto, social, combo)
Campos: escopo, entregas, valor, prazo, validade
Preview em PDF antes de enviar


#### US-011 · Enviar proposta ao cliente pelo sistema

História:

Como Gestor, quero enviar a proposta ao cliente diretamente pelo sistema.

Critérios de aceite:

Cliente recebe link no portal
Pode aceitar, recusar ou solicitar ajuste com comentário
Notificação ao gestor em qualquer resposta


#### US-012 · Aceitar proposta no portal

História:

Como Cliente, quero visualizar e aceitar a proposta pelo portal para formalizar o contrato digitalmente.

Critérios de aceite:

Aceite com registro de data/hora e IP
PDF gerado automaticamente após aceite
E-mail de confirmação para ambas as partes


#### US-013 · Contratos recorrentes e vigência

História:

Como Gestor, quero registrar planos recorrentes e contratos com vigência para acompanhar vencimentos.

Critérios de aceite:

Alertas 30 e 7 dias antes do vencimento
Status: ativo, a vencer, encerrado
Histórico de renovações


#### US-014 · Aditivos de contrato

História:

Como Gestor, quero gerar aditivos de contrato para alterações de escopo sem recriar o contrato inteiro.

Critérios de aceite:

Aditivo vinculado ao contrato original
Mesmo fluxo de aceite do cliente
Numeração sequencial de aditivos


## EP-04 · Gestão de Projetos
#### US-015 · Criar projeto vinculado a cliente

História:

Como Produtor, quero criar um projeto vinculado a um cliente com escopo, datas e entregas definidas.

Critérios de aceite:

Campos: cliente, tipo, lista de entregas, prazo final, responsável
Criação a partir de contrato aprovado
Notificação à equipe ao criar


#### US-016 · Kanban de etapas de produção

História:

Como Produtor, quero organizar o projeto em etapas (Pré-produção, Produção, Edição, Aprovação, Entrega).

Critérios de aceite:

Kanban configurável com 5 colunas padrão
Status por etapa: pendente, em andamento, concluído
Cards arrastáveis entre colunas


#### US-017 · Atribuir tarefas à equipe

História:

Como Produtor, quero atribuir tarefas a membros da equipe com data de entrega.

Critérios de aceite:

Tarefa com: responsável, data, descrição, checklist
Notificação ao atribuído por e-mail e in-app
Múltiplos responsáveis por tarefa


#### US-018 · Visão pessoal de tarefas

História:

Como Criativo, quero visualizar todas as tarefas atribuídas a mim em uma visão pessoal.

Critérios de aceite:

Filtrado pelo usuário logado automaticamente
Ordenável por prazo e prioridade
Marcar como concluído sem abrir o projeto


#### US-019 · Calendário editorial mensal

História:

Como Produtor, quero acompanhar o plano de conteúdo mensal do cliente em um calendário.

Critérios de aceite:

Visualização mensal com posts por dia
Chips por plataforma (Instagram, TikTok, LinkedIn, YouTube)
Drag-and-drop para reagendar


#### US-020 · Dashboard de projetos com alertas

História:

Como Gestor, quero ver um dashboard de status de todos os projetos com alertas de atraso.

Critérios de aceite:

Cards por projeto: % conclusão, dias para entrega, status de risco
Semáforo visual: verde / âmbar / vermelho
Filtro por cliente e período


#### US-021 · Agenda de gravações

História:

Como Produtor, quero registrar datas de gravação com locação, equipe e equipamentos.

Critérios de aceite:

Campos: data, local, equipe, equipamentos
Alerta de conflito de agenda ou equipamento
Integração futura com Google Calendar


## EP-05 · Produção e Assets
#### US-022 · Criar e editar roteiros no sistema

História:

Como Produtor, quero criar e editar roteiros diretamente no sistema vinculados ao projeto.

Critérios de aceite:

Editor rich-text por entrega
Histórico de versões com autor e data
Exportar em PDF ou DOCX


#### US-023 · Upload de arquivos brutos

História:

Como Criativo, quero fazer upload de arquivos brutos (vídeo, foto) vinculados a uma entrega.

Critérios de aceite:

Upload múltiplo até 5GB por arquivo
Formatos: MP4, MOV, JPG, PNG, RAW, ProRes
Notificação ao produtor ao concluir


#### US-024 · Versionamento de edição

História:

Como Criativo, quero registrar versões de edição (v1, v2, v2_ajustado) com rastreabilidade.

Critérios de aceite:

Versionamento explícito por entrega
Versão ativa marcada com badge
Versões anteriores acessíveis e imutáveis


#### US-025 · Biblioteca de assets do cliente

História:

Como Produtor, quero manter uma biblioteca de assets por cliente (logo, paleta, trilhas, fontes).

Critérios de aceite:

Categorias: Logo, Paleta, Trilha, Fonte, Outros
Busca por nome e tipo
Preview inline sem download


#### US-026 · Controle de equipamentos

História:

Como Criativo, quero registrar o equipamento utilizado em cada gravação para controle de manutenção.

Critérios de aceite:

Checklist de equipamentos por gravação
Histórico de uso por item
Flag de manutenção pendente


## EP-06 · Aprovações — Portal do Cliente
#### US-027 · Enviar entrega para aprovação

História:

Como Produtor, quero enviar uma entrega para aprovação do cliente pelo sistema.

Critérios de aceite:

Link de visualização com prazo para resposta
Notificação ao cliente por e-mail e portal
Status muda para "Aguardando aprovação"


#### US-028 · Visualizar material no portal

História:

Como Cliente, quero visualizar o vídeo ou foto enviado para aprovação diretamente no portal.

Critérios de aceite:

Player de vídeo inline com controles customizados
Visualizador de imagem com zoom
Compatível com mobile


#### US-029 · Aprovar ou solicitar ajustes

História:

Como Cliente, quero aprovar ou solicitar ajustes com comentários específicos.

Critérios de aceite:

Botões "Aprovar" e "Solicitar ajuste"
Campo de comentário obrigatório em caso de ajuste
Checkboxes de tipos: timing, cor, texto, áudio


#### US-030 · Notificação de resposta do cliente

História:

Como Produtor, quero receber notificação quando o cliente responder uma aprovação.

Critérios de aceite:

Notificação in-app e por e-mail
Status da entrega atualizado automaticamente
Resumo do feedback no e-mail


#### US-031 · Visão geral dos projetos no portal

História:

Como Cliente, quero ver todos os meus projetos e o status de cada entrega no portal.

Critérios de aceite:

Projetos ativos com barra de progresso
Entregas: pendentes, aprovadas, concluídas
Calendário editorial simplificado


#### US-032 · Limite de rodadas de ajuste

História:

Como Gestor, quero definir quantas rodadas de ajuste estão incluídas em cada projeto.

Critérios de aceite:

Contador de rodadas configurado no contrato
Alerta ao cliente e equipe quando limite é atingido
Rodadas extras registradas como custo adicional


## EP-07 · Entrega e Calendário Editorial
#### US-033 · Registrar post final com metadata

História:

Como Produtor, quero registrar o post final com legenda, hashtags e data de publicação.

Critérios de aceite:

Campos: rede social, formato, legenda, hashtags, data/hora
Vínculo com entrega aprovada obrigatório
Preview por plataforma (aspect ratio correto)


#### US-034 · Calendário editorial no portal

História:

Como Cliente, quero visualizar o calendário editorial do mês no portal.

Critérios de aceite:

Calendário visual com posts por dia
Filtro por rede social
Status: agendado, publicado


#### US-035 · Exportar calendário em PDF ou planilha

História:

Como Produtor, quero exportar o calendário editorial em PDF ou planilha.

Critérios de aceite:

Exportação mensal em PDF ou XLSX
Inclui logo da produtora
Filtro por cliente e período


#### US-036 · Alerta de publicação sem arquivo final

História:

Como Produtor, quero alerta quando publicação agendada está próxima sem arquivo confirmado.

Critérios de aceite:

Alerta 48h antes da data de publicação
Condicional: entrega não concluída
In-app e por e-mail


## EP-08 · Financeiro
#### US-037 · Registrar valores a receber

História:

Como Gestor, quero registrar os valores a receber por projeto ou mensalidade.

Critérios de aceite:

Campos: cliente, valor, vencimento, status (pendente/pago/atrasado)
Vínculo com contrato ou projeto
Histórico imutável após pagamento


#### US-038 · Marcar pagamento como recebido

História:

Como Gestor, quero marcar um pagamento como recebido com data e forma de pagamento.

Critérios de aceite:

Método: PIX, boleto, TED, cartão
Data de recebimento editável
Histórico imutável após confirmação


#### US-039 · Registrar custos de produção

História:

Como Gestor, quero registrar custos por projeto (freelancer, locação, equipamento).

Critérios de aceite:

Categorias: freelancer, locação, equipamento, outros
Custo total vs. valor contratado
Alertas de estouro de budget


#### US-040 · Painel financeiro mensal

História:

Como Gestor, quero ver um painel com receita, custos e margem do mês.

Critérios de aceite:

KPIs: receita prevista, recebida, custos, margem bruta
Gráfico dos últimos 6 meses
Filtro por mês e cliente


#### US-041 · Alertas de cobranças vencidas

História:

Como Gestor, quero alertas de cobranças vencidas para não perder nenhuma cobrança.

Critérios de aceite:

Alerta in-app e e-mail em D+1 e D+7
Badge de inadimplentes no menu Financeiro
Relatório exportável


#### US-042 · Comissões e cachês de freelancers

História:

Como Gestor, quero registrar comissões e cachês de freelancers por projeto.

Critérios de aceite:

Lançamento vinculado ao projeto e ao freelancer
Status: a pagar / pago
Relatório consolidado por período


## EP-09 · Métricas e Relatórios
#### US-043 · Registrar métricas por post

História:

Como Produtor, quero registrar manualmente as métricas de cada post.

Critérios de aceite:

Campos: alcance, impressões, curtidas, comentários, compartilhamentos, cliques
Data de captura registrada
Vínculo com o post no calendário


#### US-044 · Relatório mensal de resultados

História:

Como Gestor, quero gerar um relatório mensal de resultados para o cliente.

Critérios de aceite:

Relatório por cliente e período
Gráficos de evolução das métricas
PDF com logo da produtora


#### US-045 · Resumo de métricas no portal

História:

Como Cliente, quero visualizar no portal um resumo das métricas do último mês.

Critérios de aceite:

KPIs: alcance total, engajamento, top post
Painel no portal do cliente
Atualizado manualmente pelo produtor


#### US-046 · Comparativo de períodos

História:

Como Gestor, quero comparar métricas de períodos diferentes para o mesmo cliente.

Critérios de aceite:

Comparativo mês a mês por métrica
Variação percentual em destaque
Exportável para apresentação


## 6. Requisitos Não-Funcionais Globais


## 7. Arquitetura de Informação
### Sistema Interno (GE / PR / CR)
### Portal do Cliente (CL)


## 8. Glossário



PRD gerado a partir das 46 User Stories / 9 Epics — Sistema de Gerenciamento de Produtora v1.0
