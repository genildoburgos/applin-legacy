## Legenda de Status para Controle e Histórico

- `[ ]` **A Fazer:** Tarefa pendente de execução.
- `[x]` **Concluído:** Tarefa executada, testada e homologada.
- `[~]` **Descontinuado/Removido:** Tarefa descartada motivadamente (manter motivo anotado para preservar o histórico).
- `[?]` **Em Análise:** Tarefa em validação estratégica.

---

## Ordem de Implementação

```
FASE 1 — Base Limpa (pré-requisito de tudo)
  └─ Sprint 1.0: Limpeza & Jardinagem de Código

FASE 2 — Fundação Técnica (desbloqueada pela Fase 1)
  ├─ Sprint 1.3: Reorganização da Arquitetura da API
  └─ Sprint 1.2-A: Infra — Docker do App & Separação de Contextos

FASE 3 — Contrato de Produto (define o que o Canvas vai consumir)
  └─ Sprint 3.0-A: Schema, Máquina de Estados, Billing & Agentes de IA

FASE 4 — Experiência do Usuário (Canvas construído sobre o contrato definido)
  └─ Sprint 1.2-B: Novo Canvas — Onboarding 7 Etapas

FASE 5 — Produto Completo (Kit de Candidatura + Auth + Entrega)
  └─ Sprint 3.0-B: Entrega Perpétua, UX do App & Autenticação

FASE 6 — Crescimento (sem dependência técnica das fases anteriores — pode rodar em paralelo)
  ├─ Sprint 2.0: Landing Pages & Marketing
  ├─ Sprint 2.1: Blog SEO
  └─ Sprint 2.2: YouTube & Conteúdo em Vídeo/Áudio
```

---

## FASE 1 — Base Limpa

---

## SPRINT 1.0: Limpeza, Remoção de Over-Engineering & Jardinagem de Código

*Pré-requisito de tudo. Despoluir o projeto, eliminar telas desnecessárias, remover métricas duplicadas, limpar o `.env` e simplificar o monolito para garantir escalabilidade e manutenção sem estresse.*

### Front-End & UX (Remoção de Fricções Legadas)
- [x] **[ST-1.0-01]** `[Front]` Remover fluxo de vaga "exemplo" do Canvas.
- [~] **[ST-1.0-02]** `[Front]` Remover opção de "começar do zero" do Canvas (focar no envio de currículo existente em PDF/DOCX ou texto).
- [x] **[ST-1.0-03]** `[Front]` Remover página/etapa de escolha de idioma do Canvas (deixar a IA identificar o idioma automaticamente, ou padronizar PT-BR).
- [x] **[ST-1.0-04]** `[Front]` Remover página/etapa de escolha de modelo visual do Canvas antes da geração.
- [x] **[ST-1.0-05]** `[Front]` Remover isca de template DOCX grátis (o próprio Canvas gera a captura do lead)(incluindo api e front, modal e cta em blog).
- [x] **[ST-1.0-06]** `[Front]` Remover páginas e fluxo do Painel de Admin no Front-End (manter endpoints de API para futuro relatório semanal cron que sera implementado posteriormente).
- [x] **[ST-1.0-10]** `[Front]` Remover scripts obsoletos da pasta `apps/front/scripts`.
- [x] **[ST-1.0-11]** `[Front]` Remover pasta e arquivos de relatórios obsoletos em `apps/front/reports`.
- [x] **[ST-1.0-12]** `[Front]` Limpeza profunda: remover types, componentes, providers e hooks não utilizados pelas páginas ativas (Canvas, Landing e Blog).

### Backend API & Banco de Dados
- [x] **[ST-1.0-07]** `[API]` Remover módulo e rotas de `AdminNotifications`.
- [x] **[ST-1.0-08]** `[API]` Remover módulo e rotas de `MarketingImages`.
- [x] **[ST-1.0-13]** `[Infra/DB]` Remover da infraestrutura (Terraform e DynamoDB) a tabela `TABLE_GLOBAL_METRICS` e refatorar pontos de persistência na API.
- [x] **[ST-1.0-14]** `[API]` Remover do `.env` e hardcodear na API as variáveis de IA (`AI_MAX_LATENCY_MS`, `AI_KEY_FORBIDDEN_COOLDOWN_MS`, `AI_RATE_LIMIT_COOLDOWN_MS`, `AI_MAX_ATTEMPTS_TOTAL`, `AI_MAX_KEYS_PER_REQUEST`, `AI_DIAGNOSTIC_ON_STARTUP`, `AI_503_COOLDOWN_MS`).
- [x] **[ST-1.0-15]** `[API]` Remover do `.env` variáveis secundárias de Telegram.
- [x] **[ST-1.0-16]** `[API]` Remover do `.env` e hardcodear tempos de delays de Paywall Recovery.
- [x] **[ST-1.0-17]** `[API]` Remover do `.env` e hardcodear tempos de delays de Paid Customer Nurturing.
- [x] **[ST-1.0-18]** `[API]` Remover por completo fluxo de envio de notificações telegram.

### Arquitetura, Infraestrutura & Limpeza de Repositório
- [x] **[ST-1.0-09]** `[Docs]` Limpar e remover arquivos genéricos ou obsoletos da pasta `docs/`.
- [x] **[ST-1.0-33]** `[Refactor]` Reorganizar estrutura de pastas do monolito para um padrão limpo e escalável.
- [x] **[ST-1.0-19]** `[Agents]` Agrupar arquivos de agentes no local correto dentro da pasta `.agents`.
- [x] **[ST-1.0-20]** `[Infra]` Reorganizar `docker-compose.yml` para eliminar a pasta `deploy/` do repositório.
- [x] **[ST-1.0-21]** `[Infra]` Avaliar outro local para a pasta `terraform/` (dentro de `infra/` ou na raiz organizada).
- [x] **[ST-1.0-22]** `[Infra]` Mover arquivos de `docker-compose` de imagem da pasta `deploy/` para uma pasta de infra.
- [x] **[ST-1.0-23]** `[Docs]` Reorganizar a pasta `docs/spec` e manter especificações atualizadas.
- [x] **[ST-1.0-24]** `[Scripts]` Remover scripts antigos que não fazem mais sentido.
- [~] **[ST-1.0-25]** `[Docs]` Excluir arquivos de contexto antigo (`.codex`, `.kiro`, etc.).
- [x] **[ST-1.0-26]** `[CI/CD]` Auditar as pipelines do GitHub Actions (`.github/workflows`).
- [x] **[ST-1.0-27]** `[DB/S3]` Auditar dados antigos e realizar a limpeza completa de registros de teste corrompidos do S3 e DynamoDB.

### Remoção de Traduções — Focar em Português
- [~] **[ST-1.0-28]** `[SEO/Redirects]` Criar redirecionamentos permanentes das URLs públicas /en e /es para suas páginas equivalentes em português, incluindo páginas institucionais, blog e artigos publicados.
- [x] **[ST-1.0-29]** `[Front/Rotas]` Remover os grupos de rotas internacionais (en) e (es), seus layouts, páginas institucionais, hubs de blog e conteúdos traduzidos, preservando integralmente as rotas brasileiras.
- [x] **[ST-1.0-30]** `[SEO]` Refatorar sitemap, canonicals, metadados, hreflang, registros de rotas e configurações do blog para publicar e indexar exclusivamente páginas pt-BR.
- [x] **[ST-1.0-31]** `[Front/i18n]` Consolidar o runtime de tradução em português, removendo en.json, es.json, seletor de idioma, idioma salvo no localStorage, parâmetro ?lang e suporte a EN/ES no Canvas, sem quebrar os componentes que ainda utilizam t(...).
- [x] **[ST-1.0-32]** `[Testes/SEO]` Atualizar testes de sitemap, rotas, metadados, blog e idioma; validar redirects, canonicals, links internos, build e ausência de URLs /en e /es no sitemap final.
- [x] **[ST-1.0-34]** `[Front/i18n]` Remover por completo a biblioteca i18n e qualquer tipo de tradução do applin a fim de consolidar português, incluindo blog.

### CSS
- [x] **[ST-1.0-35]** `[Front/css]` Remover amarelo genérico de cor de fundo de background e manter branco padrão de mercado.

---

## FASE 2 — Fundação Técnica

---

## SPRINT 1.3: Reorganização da Arquitetura da API

*Desbloqueada pela Sprint 1.0. Garante que a estrutura interna da API NestJS esteja organizada antes da expansão de funcionalidades da Sprint 3. Redis/BullMQ foram descartados — o mecanismo de resiliência será implementado com SQS ou DynamoDB na Sprint 3.*

- [x] **[ST-1.3-01]** `[API/Arch]` Revisar e organizar a estrutura da API NestJS separando claramente Módulos de Domínio, Infraestrutura, Agentes de IA e Integrações externas.
- [~] **[ST-1.3-02]** `[API/Queue]` Garantir a entrega por e-mail de recursos desbloqueados utilizando uma fila Redis (BullMQ/NestJS). Motivo: Redis descartado — resiliência será tratada com SQS ou DynamoDB na Sprint 3.
- [~] **[ST-1.3-03]** `[API/Queue]` Utilizar Redis para controlar filas, locks de geração, idempotência de webhooks, retentativas e recuperação automática de falhas. Motivo: mesmo que ST-1.3-02.

---

## SPRINT 1.2-A: Infra — Docker do App & Separação de Contextos

*Desbloqueada pela Sprint 1.0. Separa App Operacional de Site Institucional e configura pipeline de deploy independente para o app. Pré-requisito para o novo Canvas rodar em `app.applin.com.br`.*

- [x] **[ST-1.2-01]** `[Front]` Estruturar separação limpa de responsabilidade entre App Operacional (Canvas) e Site Institucional (Landing Pages/Blog) para dentro do monolito sem novo projeto github.
- [x] **[ST-1.2-02]** `[SEO]` Garantir zero regressão de componentes, visuais e metadados SEO durante a reorganização.
- [x] **[ST-1.2-03]** `[Front]` Duplicar pontualmente componentes compartilhados essenciais (ex: Logo) para evitar pacotes desnecessários `common`, pois o fluxo de app ganhará uma imagem docker para ser utilizado na VPS.
- [x] **[ST-1.2-04]** `[Analytics]` Configurar Google Analytics no site SEO/Blog e manter PostHog + Google Analytics no Canvas operacional.
- [x] **[ST-1.2-05]** `[Infra]` Configurar CORS e rotas para suportar `applin.com.br` e `app.applin.com.br` com segurança, preservando as origens locais necessárias.
- [~] **[ST-1.2-06]** `[CI/CD]` Configurar e testar build, lint e deploys automáticos na Vercel para front blog/institucional. Motivo: workflows, build, lint e testes foram configurados/validados; o deploy real na Vercel depende dos secrets e do ambiente externo.
- [x] **[ST-1.2-07]** `[Front]` Organizar estrutura de front-end para garantir escalabilidade e manutenção simples.
- [x] **[ST-1.2-08]** `[Front]` Criar imagem Docker para front app e configurar build/push no GitHub Actions de forma parecida com o fluxo da API.
- [x] **[ST-1.2-09]** `[Front]` Organizar imagem Docker do front app incluindo Dockerfile e o que mais for necessário.
- [x] **[ST-1.2-10]** `[Front]` Criar container com o docker-compose de produção (imagem) da pasta infra e docker-compose da pasta de testes com o arquivo do projeto.
- [~] **[ST-1.2-11]** `[Front]` Configurar Cloudflare para rota do app (ex: porta 3002). Motivo: a configuração do Dashboard/tunnel já havia sido concluída externamente; o compose foi alinhado e validado sem recriar a configuração.
- [~] **[ST-1.2-12]** `[Front]` Garantir conexão via tunnel Cloudflare no docker-compose do app para endereço `app.applin.com.br`. Motivo: o destino `app.applin.com.br → applin-app:3002` foi configurado/documentado e validado no compose; a conectividade externa depende do tunnel já existente.

---

## FASE 3 — Contrato de Produto

---

## SPRINT 3.0-A: Schema, Máquina de Estados, Billing & Agentes de IA

*Desbloqueada pelas Sprints 1.0 e 1.3. Define o contrato de dados e a estrutura comercial do Kit antes de qualquer tela nova do Canvas. O Canvas da Fase 4 será construído consumindo exatamente esse contrato.*

### Definição Comercial
- [x] **[ST-3.0-01]** `[Pricing]` Definir comercialmente nomes, preços e entregas do Kit.
- [x] **[ST-3.0-02]** `[Product]` Estruturar entregáveis do Kit de Candidatura:
  - **Currículo:** Modelos Harvard, Profissional e Moderno em PDF e DOCX editável.
  - **Candidatura:** Adaptação à vaga, relatório de compatibilidade, palavras-chave e pontos de atenção.
  - **Textos:** Mensagem pronta para WhatsApp, e-mail para recrutador, carta de apresentação personalizada e apresentação pessoal de 30 segundos.
  - **Entrevista:** Roteiro de preparação com perguntas prováveis, respostas sugeridas, pontos fortes e objeções.
  - **Entrevista:** Roteiro STAR baseado nas experiências reais do candidato.
  - **Orientação:** Checklist final com documentos, revisão e próximos passos da candidatura.

### Schema & Máquina de Estados (executar antes de qualquer agente ou UI)
- [x] **[ST-3.0-03]** `[API/Schema]` Definir contrato de dados versionado para representar Kits, Materiais, Gerações e Entitlements.
- [x] **[ST-3.0-04]** `[API/State]` Criar máquina de estados para o Kit e individualmente para cada material (PENDING, PROCESSING, COMPLETED, FAILED), permitindo conclusão parcial.

### Billing & Entitlements
- [x] **[ST-3.0-15]** `[API/Billing]` Implementar tecnicamente o catálogo e os identificadores dos planos.
- [x] **[ST-3.0-16]** `[API/Billing]` Definir matriz central de Entitlements (o que cada plano permite visualizar, gerar, editar e baixar).
- [x] **[ST-3.0-17]** `[API/Billing]` Implementar regra de Upgrade entre planos cobrando somente a diferença de valor.
- [x] **[ST-3.0-18]** `[API/Billing]` Garantir fluxo de Upsell do Kit de Candidatura com novos checkouts.
- [x] **[ST-3.0-19]** `[API/Billing]` Impedir pagamentos duplicados por um recurso já desbloqueado pelo cliente.
- [x] **[ST-3.0-20]** `[API/Webhooks]` Garantir processamento idempotente dos webhooks utilizando identificadores de evento, pagamento e pedido, com tratamento seguro de reenvios.
- [x] **[ST-3.0-21]** `[API/Billing]` Disparar a geração e a entrega somente após confirmação segura do pagamento.

### Agentes de IA & Validação
- [x] **[ST-3.0-05]** `[API/Agents]` Evoluir o agente responsável pela geração e otimização do currículo (`ExtractionAgentService`).
- [x] **[ST-3.0-06]** `[API/Agents]` Evoluir a análise ATS para produzir relatório completo de compatibilidade e palavras-chave.
- [x] **[ST-3.0-07]** `[API/Agents]` Criar agente de IA dedicado para geração da Carta de Apresentação personalizada.
- [x] **[ST-3.0-08]** `[API/Agents]` Criar agente de IA dedicado para o Roteiro de Preparação para Entrevista.
- [x] **[ST-3.0-09]** `[API/Validation]` Validar estrutura, completude e aderência aos dados reais do candidato, impedindo a inclusão de experiências, competências, resultados ou qualificações não informadas.
- [x] **[ST-3.0-10]** `[API/Engine]` Permitir geração parcial do Kit conforme os recursos desbloqueados pelo plano adquirido.
- [x] **[ST-3.0-11]** `[API/Storage]` Persistir separadamente cada material para evitar a perda do Kit inteiro em caso de falha parcial.
- [x] **[ST-3.0-12]** `[API/Engine]` Permitir a re-execução individual de um material que tenha apresentado erro.
- [x] **[ST-3.0-13]** `[API/Telemetry]` Registrar versão, modelo de IA, duração e status de cada geração do Kit.

---

## FASE 4 — Experiência do Usuário

---

## SPRINT 1.2-B: Novo Canvas — Fluxo Canvas 3.0

*Desbloqueada pelas Sprints 1.2-A e 3.0-A. Implementar o Canvas 3.0 com base nos contratos Markdown aprovados. Os wireframes/PDFs de baixa fidelidade são apenas referências visuais e não constituem contrato de implementação. Preservar a arquitetura existente sempre que possível e evitar refatorações não necessárias ao novo fluxo.*

- [ ] **[ST-1.2-13]** `[Front/UX]` Reestruturar o Canvas como um fluxo mobile-first linear conforme o contrato Canvas 3.0: boas-vindas, e-mail, situação profissional, experiência, profissão, vaga opcional, envio do currículo, resultado da extração/análise, planos e checkout.
- [x] **[ST-1.2-14]** `[Front/UX]` Implementar navegação progressiva entre as etapas do Canvas 3.0, preservando as respostas do usuário e permitindo retornar às etapas anteriores sem perder os dados já informados.
- [~] **[ST-1.2-15]** `[Front/UX]` Descontinuar a proposta anterior de exibir planos em um modal sobre a tela de resultado. Motivo: os planos passam a ocupar uma etapa própria do Canvas 3.0.
- [~] **[ST-1.2-16]** `[Front/UX]` Descontinuar o botão `(X)` associado ao antigo modal de planos/pagamento. Motivo: o novo fluxo utiliza uma etapa própria de planos e mantém o Checkout Pro em nova aba.
- [~] **[ST-1.2-17]** `[Front/UX]` Descontinuar a proposta anterior de uma análise obrigatória inspirada no Prepara.CV antes dos planos. Motivo: o Canvas 3.0 permite seguir diretamente para os planos ou, opcionalmente, analisar o currículo antes.
- [~] **[ST-1.2-18]** `[Front/IA]` Integrar o agente de extração ao Canvas após o envio do currículo, retornando dados estruturados do candidato e considerando também a vaga quando ela tiver sido informada.
- [~] **[ST-1.2-19]** `[Front/UX]` Implementar a ação secundária "Revisar dados do currículo" após a extração/análise, permitindo conferir e corrigir os dados pessoais e profissionais identificados antes da compra.
- [~] **[ST-1.2-20]** `[Front/UX]` Descontinuar o preenchimento guiado do currículo do zero nesta versão. Motivo: o Canvas 3.0 estabelece o envio de currículo existente como obrigatório para reduzir escopo e preservar um fluxo mais simples.
- [~] **[ST-1.2-21]** `[Front/UX]` Descontinuar a antiga etapa separada de checagem final focada em recaptura/confirmação de e-mail. Motivo: o e-mail passa a ser informado uma única vez no início do Canvas e reaproveitado durante planos, checkout e entrega.
- [~] **[ST-1.2-22]** `[Front/IA]` Exibir após a extração uma confirmação contextual simples baseada nos dados reais identificados, utilizando profissão e vaga quando disponíveis, sem bloquear o caminho direto para os planos.
- [~] **[ST-1.2-23]** `[Produto/UX]` Descontinuar o experimento de preview parcial ou borrado do currículo final antes dos planos. Motivo: o Canvas 3.0 permite análise do currículo antes da compra, enquanto os materiais finais pertencem ao fluxo pós-pagamento.
- [ ] **[ST-1.2-24]** `[Front/UX]` Criar o carrossel de boas-vindas mobile-first com os conteúdos aprovados: "Comece do seu jeito", "Seus dados protegidos", "Você continua no controle", "Feito para sua vaga" e "Pagamento único. Sem assinatura.", mantendo CTA claro e sem transformar o onboarding em tutorial complexo.
- [x] **[ST-1.2-25]** `[Front/UX]` Implementar as perguntas iniciais do Canvas 3.0, uma decisão por tela, contemplando e-mail, situação profissional, tipo de experiência e profissão/objetivo, utilizando linguagem simples para o público tradicional do Applin.
- [x] **[ST-1.2-26]** `[Front/UX]` Criar a etapa opcional de vaga-alvo, permitindo informar ou colar a vaga e também continuar sem adicioná-la, deixando claro que a vaga ajuda a personalizar melhor os materiais.
- [x] **[ST-1.2-27]** `[Front/UX]` Criar a etapa obrigatória de envio do currículo, priorizando uma ação simples de upload de PDF/DOCX e removendo do fluxo Canvas 3.0 a alternativa de preenchimento do zero.
- [~] **[ST-1.2-28]** `[Front/UX]` Implementar a tela de labor illusion durante extração/análise, mostrando etapas simples como "Lendo seu currículo", "Identificando suas experiências" e "Preparando sua análise", adaptando os textos quando o usuário não tiver informado uma vaga.
- [x] **[ST-1.2-29]** `[Front/UX]` Criar a etapa de escolha de plano em tela própria com os três planos aprovados — Currículo Pro (R$ 19), Candidatura para a Vaga (R$ 37) e Candidatura + Entrevista (R$ 67) — apresentando entregáveis, plano recomendado e sinais de confiança compreensíveis para o público do Applin.
- [ ] **[ST-1.2-30]** `[Front/Billing]` Integrar a escolha do plano à criação da ordem no Mercado Pago, reutilizando o e-mail informado no início e garantindo associação entre plano, pedido, currículo e sessão do Canvas.
- [ ] **[ST-1.2-31]** `[Front/Billing]` Manter o Checkout Pro do Mercado Pago em nova aba e preservar o Canvas na aba principal para acompanhamento do pagamento, reutilizando a infraestrutura de billing existente sempre que possível.
- [ ] **[ST-1.2-32]** `[Front/Billing]` Adaptar os estados visuais do Canvas aos estados de pagamento já suportados pela infraestrutura existente, incluindo aguardando, processando, aprovado e falha/recusa, sem reconstruir desnecessariamente o mecanismo atual de polling.
- [ ] **[ST-1.2-33]** `[Front/UX]` Preservar a retomada segura do Canvas e do pedido utilizando os mecanismos existentes de persistência/recuperação, permitindo que o usuário retome o fluxo sem preencher novamente os dados sempre que tecnicamente possível.
- [~] **[ST-1.2-34]** `[Analytics]` Adiar a criação de novos eventos específicos para cada etapa do Canvas 3.0. Motivo: analytics não fazem parte do escopo inicial desta implementação; preservar os eventos existentes e revisar instrumentação posteriormente.
- [ ] **[ST-1.2-35]** `[QA]` Atualizar os testes responsivos e de integração para os caminhos principais do Canvas 3.0: com vaga, sem vaga, upload de currículo, análise opcional, caminho direto aos planos, revisão de dados, pagamento aprovado e checkout não concluído.
- [x] **[ST-1.2-36]** `[Assets]` Integrar ao Canvas os assets já levantados para onboarding e perguntas, utilizando as ilustrações apenas como apoio visual e garantindo que todas as opções permaneçam compreensíveis somente pelo texto.
- [~] **[ST-1.2-37]** `[Assets]` Descontinuar a necessidade de manter uma ferramenta externa de design como fonte de verdade do Canvas. Motivo: PDFs/wireframes permanecem apenas como referências visuais; os documentos Markdown aprovados são o contrato oficial do fluxo.
- [~] **[ST-1.2-38]** `[Front/UX]` Criar a tela de currículo submetido como ponto de decisão após a extração, oferecendo "Ver planos" como ação principal e "Analisar meu currículo antes" como ação secundária, sem transformar a análise em etapa obrigatória.
- [ ] **[ST-1.2-39]** `[Front/IA]` Implementar a análise opcional do currículo atual, exibindo resumo, pontos identificados e uma nota claramente apresentada como avaliação do currículo, sem comunicar probabilidade de contratação, garantia de entrevista ou score oficial de plataforma de recrutamento.
- [x] **[ST-1.2-40]** `[Front/UX]` Adequar as copies do Canvas 3.0 ao público tradicional do Applin, utilizando linguagem brasileira simples e ações literais como "Enviar currículo", "Ver planos", "Analisar meu currículo antes" e "Revisar dados do currículo", evitando termos técnicos ou anglicismos desnecessários.
- [ ] **[ST-1.2-41]** `[Front/UX]` Implementar na etapa de planos e transição para pagamento os sinais de confiança aprovados — pagamento único, sem assinatura, Mercado Pago e entrega por e-mail — evitando prova social não verificável ou referências pouco relevantes para o público prioritário.
---

## FASE 5 — Produto Completo

---

## SPRINT 3.0-B: Entrega Perpétua, UX do App & Autenticação

*Desbloqueada pelo Sprint 1.2-B. Completa o ciclo de entrega do Kit e consolida a experiência do usuário autenticado.*

### Entrega & Resiliência
- [x] **[ST-3.0-14]** `[Storage/S3]` Remover expiração de 7 dias e garantir acesso permanente aos materiais com regeneração de Presigned URLs on-demand no S3.
- [x] **[ST-3.0-22]** `[API/Recovery]` Implementar recuperação automática para pagamentos aprovados cuja entrega não tenha sido concluída.
- [x] **[ST-3.0-23]** `[API/Queue]` Criar fila de falhas (Dead Letter Queue) para entregas que esgotarem as tentativas automáticas. Mecanismo: tabela DynamoDB `delivery_failures` com status, tentativas e timestamp — sem dependência de Redis. SQS pode ser avaliado se o volume justificar.
- [x] **[ST-3.0-24]** `[Mail/SES]` Criar template de e-mail único apresentando claramente todos os materiais desbloqueados do Kit.
- [ ] **[ST-3.0-25]** `[Mail]` Desativar e-mail marketing e manter apenas mensagens transacionais de geração, pagamento e segurança.
- [ ] **[ST-3.0-25.2]** `[paymant]` desativar strip e manter mercado pago como fluxo unico de pagamento
- [ ] **[ST-3.0-26]** `[Metrics]` Criar logs e métricas operacionais para acompanhar geração, pagamento, desbloqueio e download.
- [ ] **[ST-3.0-27]** `[Docs]` Documentar endpoints, modelos de dados, estados e fluxos principais da API.
- [ ] **[ST-3.0-28]** `[Testing]` Criar testes unitários, de integração e E2E para geração, pagamento e entrega do Kit.

### Experiência do App & Autenticação
- [ ] **[ST-3.0-29]** `[Front/UX]` Transformar a página de Onboarding e Canvas na entrada principal do App.
- [ ] **[ST-3.0-30]** `[Front/UX]` Aprimorar fluxo inicial de geração mantendo compatibilidade total com usuários guest.
- [ ] **[ST-3.0-31]** `[Front/UX]` Criar estrutura escalável para apresentar Currículo, Relatório, Carta e Roteiro de Entrevista.
- [ ] **[ST-3.0-32]** `[Front/Auth]` Consolidar autenticação por e-mail e código (OTP) com opção posterior de definição de senha.
- [ ] **[ST-3.0-33]** `[Front/Auth]` Vincular automaticamente as gerações guest à conta quando o usuário confirmar o mesmo e-mail.
- [ ] **[ST-3.0-34]** `[Front/Privacy]` Permitir que o usuário solicite a exclusão de conta e remoção dos dados pessoais conforme LGPD.
- [ ] **[ST-3.0-35]** `[Front/Mobile]` Desenvolver App simples e mobile-first mantendo checkout em nova aba, polling de pagamento e desbloqueio progressivo dos materiais.
- [ ] **[ST-3.0-36]** `[API/Candidacy]` Permitir criar uma nova candidatura reutilizando o perfil profissional e o currículo-base já validados, exigindo apenas o envio de uma nova vaga, e disponibilizar o histórico de Kits anteriores.

---

## FASE 6 — Crescimento (pode rodar em paralelo com as Fases 3, 4 e 5)

---

## SPRINT 2.0: Distribuição, Marketing & Landing Pages de Alta Conversão

*Sem dependência técnica das fases anteriores. Pode iniciar em paralelo a partir da Fase 3.*

- [~] **[ST-2.0-00]** `[AI Assistant]` Criar contrato de landing page no Canvas, com o design limpo e estruturado atual do Applin. Motivo: bloqueado — criar arquivo `design.md` como alternativa.
- [ ] **[ST-2.0-01]** `[SEO]` Avaliar e consolidar páginas institucionais (Ajuda, Privacidade, Termos, Reembolso) em 1 a 3 páginas organizadas. (estudar mercado)
- [ ] **[ST-2.0-02]** `[Design/Assets]` Mapear e preparar banco de imagens profissionais com fotos reais de trabalhadores conservadores (Eletricista, Motorista, Vendedor).
- [ ] **[ST-2.0-03]** `[Front/Copy]` Criar seções estratégicas que destacam Segurança, Privacidade e Proteção de Dados Pessoais (sempre estudar mercado para identificar novos componentes).
- [ ] **[ST-2.0-04]** `[Copywriting]` Otimizar copywriting da Landing Page com linguagem humana e direcionada para as dores do público real (observar o que concorrentes já estão utilizando).
- [ ] **[ST-2.0-05]** `[Front/UI]` Otimizar layout da Landing Page (adicionar cor ao header, remover amarelo genérico, visual limpo e minimalista). (upgrade completo)
- [ ] **[ST-2.0-06]** `[Front/UI]` Reestruturar Header e Footer garantindo autoridade visual e simplicidade.
- [ ] **[ST-2.0-07]** `[Design/Assets]` Substituir selos genéricos da Hero Section por imagens reais de profissionais trabalhando, adicionando botões claros de WhatsApp.
- [ ] **[ST-2.0-08]** `[Copywriting]` Reestruturar seção de depoimentos e provas sociais inspirados em plataformas estrangeiras validadas.
- [ ] **[ST-2.0-09]** `[SEO/UX]` Criar seção de FAQ rica, guia passo a passo ilustrado e seções específicas por profissão com GIFs demonstrativos.
- [ ] **[ST-2.0-10]** `[Pricing]` Organizar apresentação dos planos de preço (estilo Aragon AI), com destaque para o pacote completo e localização clara do valor.
- [ ] **[ST-2.0-11]** `[AI Assistant]` Reestruturar assistente com base no Aragon AI e outros concorrentes.

---

## SPRINT 2.1: Otimização & Escala do Blog SEO (Motor Orgânico)

*O Blog é a principal fonte de tráfego passivo do Applin. Esta sprint melhora o SEO técnico, a experiência de leitura e a conversão dos leitores em clientes.*

- [ ] **[ST-2.1-01]** `[Blog]` Adicionar prova social e depoimentos de clientes reais ao fim de páginas do Blog.
- [ ] **[ST-2.1-02]** `[SEO/Media]` Implementar estratégia de imagens para indexação do Blog nas buscas visuais do Google (Google Images SEO).
- [ ] **[ST-2.1-03]** `[Blog/CTA]` Aprimorar CTAs nos artigos com imagens personalizadas criadas no Canva e copy de alta conversão levando até app applin.
- [ ] **[ST-2.1-04]** `[SEO/E-E-A-T]` Estudar e aplicar diretrizes de SEO técnico e princípios de E-E-A-T no Blog.
- [ ] **[ST-2.1-05]** `[SEO]` Criar/atualizar a seção "Sobre Nós" no fluxo garantindo maior autoridade aos mecanismos de busca.
- [~] **[ST-2.1-06]** `[Blog]` Criar perfis de autores de RH/Recrutadores para assinar os novos artigos (substituindo o perfil do fundador). Motivo: risco de penalização E-E-A-T com perfis fictícios.
- [~] **[ST-2.1-07]** `[Blog/Feature]` Estudar/implementar integração de leitor de áudio com IA nos artigos do Blog. Motivo: complexidade fora do core — adiado.
- [ ] **[ST-2.1-08]** `[Content/Video]` Avaliar adaptação dos artigos do Blog em roteiros para vídeos curtos do YouTube.
- [ ] **[ST-2.1-09]** `[Content]` Auditar conteúdos já publicados em produção, removendo ou reformulando artigos genéricos e mal formatados.
- [ ] **[ST-2.1-10]** `[Blog/UI]` Refatorar a estrutura do layout do Blog para tornar o acesso simples, rápido e otimizado no mobile.
- [ ] **[ST-2.1-11]** `[SEO/Research]` Estudar blogs líderes estrangeiros (Enhancv, Prepara.cv) em inglês para adaptar temas validados ao mercado brasileiro.

---

## SPRINT 2.2: YouTube & Produção de Conteúdo em Vídeo/Áudio

*Esta sprint expande o alcance orgânico do produto através do YouTube e mídias integradas ao Blog.*

- [ ] **[ST-2.2-01]** `[Blog]` Revisar, otimizar e disponibilizar a publicação dos artigos em draft em português catalogados no manifest.
- [ ] **[ST-2.2-02]** `[Audio]` Identificar se existe uma ferramenta de Text-to-Speech (TTS) em tempo real ou gravação para geração de áudios narrados no blog e canal.
- [ ] **[ST-2.2-03]** `[Media]` Evoluir acervo de B-rolls do canal "Crescimento Mental" para um repositório central sem especificação, cobrindo carreira, emprego, RH e outras áreas.
- [ ] **[ST-2.2-04]** `[Media]` Enriquecer acervo com vídeos e imagens específicos para vagas de emprego e profissões conservadoras.
- [ ] **[ST-2.2-05]** `[Media]` Adicionar o máximo de imagens ao acervo de B-rolls possíveis ao catálogo de mídia para uso em vídeos e artigos.
- [ ] **[ST-2.2-06]** `[Content]` Estudar técnicas de escrita de roteiro e estrutura de conteúdo com base em vídeos/artigos de sucesso.
- [ ] **[ST-2.2-07]** `[Content]` Escrever 1 roteiro piloto para cada canal: Applin e canal Crescimento Mental.
- [ ] **[ST-2.2-08]** `[Audio]` Gerar áudios em voz profissional para cada roteiro desenvolvido, com ferramenta ou com própria voz.
- [ ] **[ST-2.2-09]** `[Video]` Editar e publicar os vídeos nos respectivos canais do YouTube.
- [ ] **[ST-2.2-10]** `[SEO]` Vincular vídeos específicos do canal Applin aos artigos equivalentes do Blog.
- [ ] **[ST-2.2-11]** `[Blog]` Criar estrutura de disponibilização de áudios narrados dos artigos para os leitores escutarem no Blog.
