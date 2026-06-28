# Requirements — StudioMaker

**Version:** 1.0  
**Status:** Active  
**Source:** `docs/PRD_Produtora.md` + domain research (`docs/StudioMaker Design System - Standalone.html`)

---

## v1 Requirements

### AUTH — Autenticação e Perfis

- [ ] **AUTH-01**: Gestor cria contas de equipe com perfil (Gestor, Produtor, Criativo) e permissões por módulo, com convite por e-mail com link de ativação
- [ ] **AUTH-02**: Cliente recebe convite por e-mail com link válido por 72h; acesso restrito aos próprios projetos; primeiro acesso define senha
- [ ] **AUTH-03**: Qualquer usuário redefine senha via e-mail; link expira em 1h; confirmação por e-mail após troca
- [ ] **AUTH-04**: Gestor desativa colaborador sem perder histórico; usuário desativado não faz login; reativação disponível a qualquer momento

### CRM — Gestão de Clientes

- [ ] **CRM-01**: Gestor cadastra cliente com razão social, CNPJ/CPF, contato, e-mail, redes ativas e segmento; validação de duplicatas por CNPJ/e-mail; status ativo/inativo
- [ ] **CRM-02**: Produtor visualiza histórico completo de projetos de um cliente com timeline, status, entregas e filtro por período; link direto para o projeto
- [ ] **CRM-03**: Gestor registra notas internas por cliente em rich-text; visível apenas à equipe interna; histórico de edições
- [ ] **CRM-04**: Gestor vincula personas/público-alvo ao cliente (nome, faixa etária, interesses, canais); múltiplas personas; exibido no briefing do projeto
- [ ] **CRM-05**: Gestor acessa painel de clientes ativos com cards (projetos ativos, última atualização, status do contrato); ordenável e filtrável; indicador de inatividade > 30 dias

### CONTR — Propostas e Contratos

- [ ] **CONTR-01**: Gestor cria proposta a partir de template por tipo de serviço (vídeo, foto, social, combo) com escopo, entregas, valor, prazo, validade e preview em PDF
- [ ] **CONTR-02**: Gestor envia proposta ao cliente pelo sistema; cliente recebe link no portal; pode aceitar, recusar ou solicitar ajuste com comentário; notificação ao gestor em qualquer resposta
- [ ] **CONTR-03**: Cliente aceita proposta no portal com registro de data/hora/IP; PDF gerado automaticamente; e-mail de confirmação para ambas as partes
- [ ] **CONTR-04**: Gestor registra contratos recorrentes com vigência; alertas 30 e 7 dias antes do vencimento; status: ativo, a vencer, encerrado; histórico de renovações
- [ ] **CONTR-05**: Gestor gera aditivos de contrato vinculados ao original com mesmo fluxo de aceite; numeração sequencial de aditivos

### PROJ — Gestão de Projetos

- [ ] **PROJ-01**: Produtor cria projeto vinculado a cliente com tipo, lista de entregas, prazo final, responsável; criação a partir de contrato aprovado; notificação à equipe ao criar
- [ ] **PROJ-02**: Kanban de produção com 5 colunas padrão (Pré-produção, Produção, Edição, Aprovação, Entrega); cards arrastáveis; status por etapa (pendente, em andamento, concluído)
- [ ] **PROJ-03**: Produtor atribui tarefas com responsável, data de entrega, descrição e checklist; notificação in-app e por e-mail ao atribuído; múltiplos responsáveis por tarefa
- [ ] **PROJ-04**: Criativo vê visão pessoal de todas as suas tarefas ordenáveis por prazo e prioridade; pode marcar como concluído sem abrir o projeto
- [ ] **PROJ-05**: Produtor acompanha calendário editorial mensal com posts por dia, chips por plataforma (Instagram, TikTok, LinkedIn, YouTube) e drag-and-drop para reagendar
- [ ] **PROJ-06**: Gestor acessa dashboard de projetos com cards (% conclusão, dias para entrega, status de risco), semáforo visual (verde/âmbar/vermelho) e filtro por cliente e período
- [ ] **PROJ-07**: Produtor registra agenda de gravações com data, local, equipe e equipamentos; alerta de conflito de agenda ou equipamento

### PROD — Produção e Assets

- [ ] **PROD-01**: Produtor cria e edita roteiros em rich-text por entrega; histórico de versões com autor e data; exportação em PDF ou DOCX
- [ ] **PROD-02**: Criativo faz upload múltiplo de arquivos brutos (MP4, MOV, JPG, PNG, RAW, ProRes) até 5GB por arquivo, vinculados a uma entrega; notificação ao produtor ao concluir
- [ ] **PROD-03**: Criativo registra versões de edição (v1, v2, v2_ajustado) com versionamento explícito; versão ativa marcada com badge; versões anteriores acessíveis e imutáveis
- [ ] **PROD-04**: Produtor mantém biblioteca de assets do cliente (logo, paleta, trilhas, fontes, outros) com busca por nome/tipo e preview inline sem download
- [ ] **PROD-05**: Criativo registra equipamento utilizado em cada gravação com checklist; histórico de uso por item; flag de manutenção pendente

### APROV — Aprovações — Portal do Cliente

- [ ] **APROV-01**: Produtor envia entrega para aprovação com link de visualização e prazo para resposta; status muda para "Aguardando aprovação"; notificação ao cliente por e-mail e portal
- [ ] **APROV-02**: Cliente visualiza vídeo (player inline com controles customizados) ou foto (zoom) no portal; compatível com mobile
- [ ] **APROV-03**: Cliente aprova ou solicita ajustes com campo de comentário obrigatório em caso de ajuste; checkboxes de tipo: timing, cor, texto, áudio
- [ ] **APROV-04**: Produtor recebe notificação in-app e por e-mail quando cliente responde; status da entrega atualizado automaticamente; resumo do feedback no e-mail
- [ ] **APROV-05**: Cliente vê todos os projetos no portal com barra de progresso e entregas por status (pendentes, aprovadas, concluídas); calendário editorial simplificado
- [ ] **APROV-06**: Gestor define limite de rodadas de ajuste por projeto; alerta ao cliente e equipe ao atingir o limite; rodadas extras registradas como custo adicional

### ENTREGA — Entrega e Calendário Editorial

- [ ] **ENT-01**: Produtor registra post final com rede social, formato, legenda, hashtags, data/hora de publicação; vínculo com entrega aprovada obrigatório; preview por plataforma (aspect ratio correto)
- [ ] **ENT-02**: Cliente visualiza calendário editorial mensal no portal com posts por dia, filtro por rede social e status (agendado, publicado)
- [ ] **ENT-03**: Produtor exporta calendário editorial em PDF ou XLSX com logo da produtora; exportação mensal com filtro por cliente e período
- [ ] **ENT-04**: Produtor recebe alerta 48h antes de publicação agendada sem arquivo final confirmado; notificação in-app e por e-mail

### FIN — Financeiro

- [ ] **FIN-01**: Gestor registra valores a receber por projeto ou mensalidade com cliente, valor, vencimento, status (pendente/pago/atrasado) e vínculo com contrato; histórico imutável após pagamento
- [ ] **FIN-02**: Gestor marca pagamento como recebido com método (PIX, boleto, TED, cartão) e data de recebimento editável; histórico imutável após confirmação
- [ ] **FIN-03**: Gestor registra custos de produção por projeto por categoria (freelancer, locação, equipamento, outros); custo total vs. valor contratado; alertas de estouro de budget
- [ ] **FIN-04**: Gestor acessa painel financeiro mensal com KPIs (receita prevista, recebida, custos, margem bruta), gráfico dos últimos 6 meses e filtro por mês e cliente
- [ ] **FIN-05**: Gestor recebe alertas de cobranças vencidas in-app e por e-mail em D+1 e D+7; badge de inadimplentes no menu Financeiro; relatório exportável
- [ ] **FIN-06**: Gestor registra comissões/cachês de freelancers por projeto com status (a pagar/pago) e relatório consolidado por período

### MET — Métricas e Relatórios

- [ ] **MET-01**: Produtor registra métricas por post manualmente (alcance, impressões, curtidas, comentários, compartilhamentos, cliques) com data de captura e vínculo com o post
- [ ] **MET-02**: Gestor gera relatório mensal de resultados por cliente em PDF com gráficos de evolução das métricas e logo da produtora
- [ ] **MET-03**: Cliente visualiza no portal um resumo de métricas do mês (alcance total, engajamento, top post); atualizado manualmente pelo produtor
- [ ] **MET-04**: Gestor compara métricas de períodos diferentes para o mesmo cliente com variação percentual em destaque e exportação para apresentação

---

## v2 Requirements (Deferred)

- Integração com Google Calendar para agenda de gravações (mencionado no PRD como "integração futura")
- Geração de Nota Fiscal / integração com sistemas de NF-e brasileiros (financeiro; complexidade regulatória, baixo unlock value no v1)
- Notificações via WhatsApp Business API (pode acelerar adoção mas fora do escopo central)
- Transcodificação automática de vídeo para proxy H.264 720p (melhoria de UX no portal do cliente para arquivos ProRes grandes)
- Publicação automática em redes sociais via API (manutenção alta, fora do escopo — calendário editorial é apenas planejamento)

---

## Out of Scope

- **Multi-tenancy** — sistema interno para uma única produtora; arquitetura single-tenant desde o início
- **App mobile nativo** — portal do cliente responsivo via web; equipe interna usa desktop
- **Chat em tempo real** — fluxo assíncrono (comentários de aprovação) é o padrão do domínio
- **AI content generation** — scope creep antes do workflow central estar estável
- **Integração com APIs de redes sociais para publicação** — entrada manual de métricas; agendamento externo ao sistema
- **Analytics em tempo real via API** — métricas inseridas manualmente pelo produtor

---

## Traceability

| REQ-ID | Epic (PRD) | User Story | Phase |
|--------|-----------|------------|-------|
| AUTH-01 | EP-01 | US-001 | Phase 1 |
| AUTH-02 | EP-01 | US-002 | Phase 1 |
| AUTH-03 | EP-01 | US-003 | Phase 1 |
| AUTH-04 | EP-01 | US-004 | Phase 1 |
| CRM-01 | EP-02 | US-005 | Phase 2 |
| CRM-02 | EP-02 | US-006 | Phase 2 |
| CRM-03 | EP-02 | US-007 | Phase 2 |
| CRM-04 | EP-02 | US-008 | Phase 2 |
| CRM-05 | EP-02 | US-009 | Phase 2 |
| CONTR-01 | EP-03 | US-010 | Phase 5 |
| CONTR-02 | EP-03 | US-011 | Phase 5 |
| CONTR-03 | EP-03 | US-012 | Phase 5 |
| CONTR-04 | EP-03 | US-013 | Phase 5 |
| CONTR-05 | EP-03 | US-014 | Phase 5 |
| PROJ-01 | EP-04 | US-015 | Phase 3 |
| PROJ-02 | EP-04 | US-016 | Phase 3 |
| PROJ-03 | EP-04 | US-017 | Phase 3 |
| PROJ-04 | EP-04 | US-018 | Phase 3 |
| PROJ-05 | EP-04 | US-019 | Phase 3 |
| PROJ-06 | EP-04 | US-020 | Phase 3 |
| PROJ-07 | EP-04 | US-021 | Phase 3 |
| PROD-01 | EP-05 | US-022 | Phase 3 |
| PROD-02 | EP-05 | US-023 | Phase 3 |
| PROD-03 | EP-05 | US-024 | Phase 3 |
| PROD-04 | EP-05 | US-025 | Phase 3 |
| PROD-05 | EP-05 | US-026 | Phase 3 |
| APROV-01 | EP-06 | US-027 | Phase 4 |
| APROV-02 | EP-06 | US-028 | Phase 4 |
| APROV-03 | EP-06 | US-029 | Phase 4 |
| APROV-04 | EP-06 | US-030 | Phase 4 |
| APROV-05 | EP-06 | US-031 | Phase 4 |
| APROV-06 | EP-06 | US-032 | Phase 4 |
| ENT-01 | EP-07 | US-033 | Phase 5 |
| ENT-02 | EP-07 | US-034 | Phase 5 |
| ENT-03 | EP-07 | US-035 | Phase 5 |
| ENT-04 | EP-07 | US-036 | Phase 5 |
| FIN-01 | EP-08 | US-037 | Phase 6 |
| FIN-02 | EP-08 | US-038 | Phase 6 |
| FIN-03 | EP-08 | US-039 | Phase 6 |
| FIN-04 | EP-08 | US-040 | Phase 6 |
| FIN-05 | EP-08 | US-041 | Phase 6 |
| FIN-06 | EP-08 | US-042 | Phase 6 |
| MET-01 | EP-09 | US-043 | Phase 7 |
| MET-02 | EP-09 | US-044 | Phase 7 |
| MET-03 | EP-09 | US-045 | Phase 7 |
| MET-04 | EP-09 | US-046 | Phase 7 |
