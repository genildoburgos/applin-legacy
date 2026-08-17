# Requirements Document

## Introduction

Sprint de limpeza e simplificação do monolito Applin. Pré-requisito para todas as fases subsequentes do produto. O objetivo é remover telas desnecessárias, código morto, métricas duplicadas, traduções internacionais e over-engineering acumulado, consolidando o projeto exclusivamente em português (PT-BR) e preparando a base para escalabilidade.

## Glossary

- **Canvas**: Fluxo principal do produto onde o usuário gera seu currículo otimizado por IA.
- **Front_End**: Aplicação Next.js (App Router) localizada em `apps/front/`.
- **API**: Aplicação NestJS localizada em `apps/api/`.
- **AdminNotifications_Module**: Módulo NestJS responsável por notificações Telegram e logs operacionais em `apps/api/src/core/admin-notifications/`.
- **MarketingImages_Module**: Módulo NestJS para geração de imagens de marketing em `apps/api/src/core/marketing-images/`.
- **TABLE_GLOBAL_METRICS**: Tabela DynamoDB `applin-global-metrics` usada para telemetria persistente.
- **Telegram_Module**: Módulo de infraestrutura responsável pelo envio de notificações via bots Telegram em `apps/api/src/infrastructure/telegram/`.
- **i18n_Runtime**: Sistema de internacionalização (i18next) com arquivos de tradução `en.json`, `es.json`, `pt.json`, seletor de idioma e suporte multi-idioma no Canvas.
- **Rotas_Internacionais**: Grupos de rotas `(en)` e `(es)` no Next.js App Router com layouts, páginas institucionais, hubs de blog e conteúdos traduzidos.
- **Páginas_Ativas**: Páginas atualmente em uso no produto — Canvas, Landing Pages e Blog.
- **Deploy_Folder**: Pasta `deploy/` na raiz do repositório contendo configurações de docker-compose e imagens.
- **Infra_Folder**: Nova pasta centralizada `infra/` para arquivos de infraestrutura (Docker, Terraform, compose).
- **Hardcodear**: Transformar valores configuráveis via variável de ambiente em constantes internas do código-fonte.

## Requirements

### Requirement 1: Remover Fluxo de Vaga Exemplo do Canvas

**User Story:** Como desenvolvedor, quero remover o fluxo de vaga "exemplo" do Canvas, para que o produto não exiba dados fictícios e ofereça uma experiência limpa ao usuário.

#### Acceptance Criteria

1. WHEN o Canvas é acessado, THE Front_End SHALL apresentar exclusivamente o fluxo de envio de currículo real (PDF/DOCX ou texto) sem opção de vaga exemplo.
2. THE Front_End SHALL remover todos os componentes, rotas e assets relacionados ao fluxo de vaga exemplo, incluindo dados mock de vaga, componentes de exibição de vaga exemplo e quaisquer referências no store Zustand.
3. IF alguma referência ao fluxo de vaga exemplo permanecer no código após a remoção, THEN THE Front_End SHALL falhar na compilação TypeScript strict (`next build`) por importações ou referências não resolvidas.
4. WHEN a remoção é concluída, THE Front_End SHALL manter o fluxo de entrada de vaga real (campo de texto para colar descrição da vaga) funcional e inalterado.

---

### Requirement 2: Remover Página de Escolha de Idioma do Canvas

**User Story:** Como desenvolvedor, quero remover a página/etapa de escolha de idioma do Canvas, para que a IA identifique o idioma automaticamente ou padronize PT-BR.

#### Acceptance Criteria

1. WHEN o usuário inicia o fluxo do Canvas, THE Front_End SHALL prosseguir diretamente sem apresentar a etapa `language` definida em `STEPS_ORDER`.
2. THE Front_End SHALL remover a etapa `language` do array `STEPS_ORDER` em `canvas.steps.ts` e o componente de seleção de idioma associado.
3. THE Front_End SHALL fixar o campo `targetLanguage` como valor literal `'pt'` em todos os tipos, stores e serviços que anteriormente aceitavam `'pt' | 'en' | 'es'`.
4. THE API SHALL utilizar PT-BR como idioma padrão quando o campo `targetLanguage` não for enviado na requisição de geração, sem exigir alteração no contrato do endpoint.
5. WHEN o build é executado via `next build`, THE Front_End SHALL compilar com sucesso sem referências à etapa de idioma removida.

---

### Requirement 3: Remover Página de Escolha de Modelo Visual do Canvas

**User Story:** Como desenvolvedor, quero remover a etapa de escolha de modelo visual antes da geração no Canvas, para simplificar o fluxo do usuário.

#### Acceptance Criteria

1. WHEN o usuário completa a etapa de experiência/situação no fluxo do Canvas, THE Front_End SHALL avançar diretamente para a etapa de seleção de idioma (ou email_generation se idioma já removido), sem apresentar a etapa de seleção de template visual.
2. THE Front_End SHALL remover a etapa `template` do array `STEPS_ORDER` em `canvas.steps.ts` e o componente de seleção de modelo visual, incluindo assets estáticos de thumbnail.
3. WHEN o Front_End envia a requisição de geração de currículo, THE Front_End SHALL enviar o valor fixo `"harvard"` no campo de template do payload.
4. IF a API receber uma requisição de geração sem o campo `templateId` ou com valor vazio, THEN THE API SHALL utilizar `"harvard"` como template padrão para renderização.
5. WHEN o currículo já foi gerado e o usuário está na tela de resultado/preview, THE Front_End SHALL manter o `TemplatePickerModal` disponível para troca de template pós-geração.

---

### Requirement 4: Remover Isca de Template DOCX Grátis

**User Story:** Como desenvolvedor, quero remover todo o fluxo de captura via template DOCX grátis, pois o próprio Canvas gera a captura do lead.

#### Acceptance Criteria

1. THE Front_End SHALL remover o componente `LeadCaptureModal`, o componente `CaptureSection`, o hook `useLeadCapture` e toda lógica condicional `isLeadCapture` dos componentes de landing page (`LpHeroSection`, `LpSectionsRenderer`, `LpPageClient`).
2. THE Front_End SHALL remover o componente `BlogTemplateDownloadCta` e todas as suas invocações nos artigos do Blog.
3. THE API SHALL remover o endpoint `POST /leads/capture`, o template de e-mail `marketing_lead_capture` e o arquivo DOCX estático do S3 utilizado como isca digital.
4. THE Front_End SHALL remover as rotas `/lp/template-gratis` e `/lp/template-gratis-obrigado`, suas entradas no registro `landingPagesRegistry`, as entradas correspondentes em `institutional-routes.ts`, `institutional-metadata.ts`, `indexable-routes.ts` e as chaves i18n associadas.
5. THE Front_End SHALL remover os links para a página de template grátis presentes no `RootHeader` e no `Footer`, e remover a rota `/lp/template-gratis` do mapa `blogCommercialTargets` em `blog.ts`.
6. WHEN um usuário acessar as URLs `/lp/template-gratis` ou `/lp/template-gratis-obrigado`, THE Front_End SHALL retornar um redirect 301 para `/curriculo-com-ia`.
7. WHEN a remoção estiver completa, THE Front_End SHALL passar no build (`next build`) sem erros de importação ou referências quebradas e THE API SHALL passar no build (`nest build`) sem erros de compilação.

---

### Requirement 5: Remover Painel de Admin do Front-End

**User Story:** Como desenvolvedor, quero remover as páginas e fluxo do Painel de Admin do Front-End, mantendo os endpoints da API para futuro relatório cron semanal.

#### Acceptance Criteria

1. THE Front_End SHALL remover o diretório `src/app/(pt)/admin/` por completo, incluindo todas as páginas, componentes, hooks, libs e arquivos de teste contidos nele.
2. THE Front_End SHALL remover os módulos compartilhados utilizados exclusivamente pelo Painel de Admin: `src/lib/admin-auth.ts`, `src/services/admin-notifications.service.ts`, `src/services/admin-notifications.service.test.ts`, `src/hooks/useAdminSettingsData.ts`, `src/hooks/useAdminSettingsData.test.tsx` e `src/components/admin/`.
3. THE API SHALL manter todos os endpoints sob o prefixo `/admin/` (incluindo autenticação, notificações, monitoramento, leads, transações e campanhas de e-mail) sem alteração de contrato, rotas ou respostas.
4. WHEN o build do Front_End é executado via `next build`, THE Front_End SHALL compilar com sucesso, com zero erros de importação referentes a módulos Admin removidos.
5. WHEN a suíte de testes do Front_End é executada, THE Front_End SHALL passar em todos os testes restantes sem falhas causadas por referências a módulos Admin removidos.
6. WHEN um usuário acessa qualquer rota sob `/admin/` no Front_End, THE Front_End SHALL retornar a página 404 padrão da aplicação.
7. THE Front_End SHALL remover do `next.config` ou middleware quaisquer regras de redirecionamento ou rewrite que referenciem rotas `/admin/`.

---

### Requirement 6: Remover Scripts e Relatórios Obsoletos do Front-End

**User Story:** Como desenvolvedor, quero remover scripts e relatórios obsoletos do Front-End, para eliminar código morto do repositório.

#### Acceptance Criteria

1. THE Front_End SHALL remover a pasta `apps/front/scripts` e todos os seus arquivos (`audit-production-indexing.mjs`, `blog-new.mjs`, `blog-sync.mjs`, `download_blog_images.py`, `update_blog_manifests.mjs`).
2. THE Front_End SHALL remover a pasta `apps/front/reports` e todo o seu conteúdo, incluindo subpastas.
3. WHEN as pastas `apps/front/scripts` e `apps/front/reports` forem removidas, THE Front_End SHALL remover do `apps/front/package.json` todos os scripts npm que referenciam arquivos da pasta `scripts/` (especificamente: `audit:indexing`, `blog:sync`, `blog:new`).
4. IF algum arquivo fora das pastas removidas contiver import, require ou referência de caminho a um arquivo de `apps/front/scripts` ou `apps/front/reports`, THEN THE Front_End SHALL remover essa referência antes da exclusão das pastas.
5. WHEN todas as remoções forem concluídas, THE Front_End SHALL executar `npm run build` em `apps/front` com resultado de sucesso (exit code 0) sem erros de módulo não encontrado.

---

### Requirement 7: Limpeza Profunda de Código Morto no Front-End

**User Story:** Como desenvolvedor, quero remover types, componentes, providers e hooks não utilizados pelas páginas ativas, para reduzir a superfície de código do projeto.

#### Acceptance Criteria

1. THE Front_End SHALL remover todos os types exportados que não possuem importações em Páginas_Ativas (Canvas em `src/features/canvas/`, Landing Pages em `src/app/(pt)/` e `src/app/lp/`, Blog em `src/app/(pt)/blog/`).
2. THE Front_End SHALL remover todos os componentes React que não são referenciados direta ou transitivamente por Páginas_Ativas.
3. THE Front_End SHALL remover todos os providers e hooks que não são utilizados por Páginas_Ativas, preservando providers globais registrados em `src/app/layout.tsx`.
4. THE Front_End SHALL preservar módulos compartilhados utilizados por infraestrutura de build (`next.config`, `tailwind.config`, `postcss.config`) e bibliotecas utilitárias referenciadas transitivamente.
5. WHEN a limpeza é concluída, THE Front_End SHALL compilar via `next build` e executar a suíte de testes completa sem erros.

---

### Requirement 8: Remover Módulo AdminNotifications

**User Story:** Como desenvolvedor, quero remover o módulo AdminNotifications da API, para eliminar código que não será utilizado no produto simplificado.

#### Acceptance Criteria

1. THE API SHALL remover o diretório `apps/api/src/core/admin-notifications/` por completo, incluindo controllers, services, DTOs e testes.
2. THE API SHALL remover a importação e a referência ao `AdminNotificationsModule` do array `imports` em `app.module.ts`.
3. THE API SHALL remover referências ao módulo AdminNotifications no frontend, incluindo o arquivo de serviço `admin-notifications.service.ts`, seu teste, e quaisquer importações desse serviço em hooks ou componentes.
4. WHEN o build da API é executado com `npm run build`, THE API SHALL compilar sem erros de TypeScript e sem referências não resolvidas ao módulo removido.
5. WHEN o build do frontend é executado com `npm run build`, THE frontend SHALL compilar sem erros de TypeScript e sem importações não resolvidas referentes a AdminNotifications.
6. WHEN uma requisição HTTP é enviada para as rotas anteriormente servidas pelo módulo (`/admin/notifications/*`), THE API SHALL responder com status 404.
7. IF outro módulo da API importava ou injetava algum provider do `AdminNotificationsModule`, THEN THE API SHALL ter essa dependência removida sem quebrar a compilação.

---

### Requirement 9: Remover Módulo MarketingImages

**User Story:** Como desenvolvedor, quero remover o módulo MarketingImages da API, para eliminar funcionalidade que não faz parte do produto core.

#### Acceptance Criteria

1. THE API SHALL remover o diretório `apps/api/src/core/marketing-images/` por completo, incluindo os arquivos `marketing-images.controller.ts`, `marketing-images.service.ts`, `marketing-images.module.ts` e `dto/generate-marketing-image.dto.ts`.
2. THE API SHALL remover a declaração de import e a referência ao `MarketingImagesModule` do array `imports` em `apps/api/src/app.module.ts`.
3. THE API SHALL remover as referências ao `MarketingImagesModule` na documentação do projeto, incluindo `apps/api/README.md` e `docs/arquitetura-e-produto.md`.
4. WHEN o build da API é executado via `npm run build`, THE API SHALL compilar com 0 erros de TypeScript relacionados a importações ou referências ao módulo removido.
5. WHEN uma requisição HTTP é enviada para qualquer rota sob o path `/marketing-images`, THE API SHALL responder com status 404.

---

### Requirement 10: Remover TABLE_GLOBAL_METRICS da Infraestrutura

**User Story:** Como desenvolvedor, quero remover a tabela TABLE_GLOBAL_METRICS do DynamoDB e refatorar os pontos de persistência na API, para eliminar métricas duplicadas.

#### Acceptance Criteria

1. THE API SHALL remover os métodos `incrementMetric` e `getPersistedMetrics` do `MonitoringService`, bem como todas as chamadas a esses métodos nos serviços consumidores (`BillingService`, `ResumesService`, `MailService`, `AiGatewayService`), incluindo os testes unitários associados.
2. THE API SHALL substituir cada chamada anterior a `incrementMetric` por uma emissão de log estruturado via `Logger` do NestJS no nível `log`, contendo ao menos os campos: `event` (nome da métrica original) e `value` (valor incrementado).
3. THE API SHALL atualizar o método `getSnapshot()` do `MonitoringService` para retornar apenas as métricas in-memory (system, requests) nas seções que antes dependiam de leitura do DynamoDB.
4. THE Infra_Folder SHALL remover o resource `aws_dynamodb_table.global_metrics` do arquivo Terraform e a variable associada.
5. THE API SHALL remover a variável de ambiente `TABLE_GLOBAL_METRICS` do arquivo `.env.example` e de qualquer referência em código que a consuma.
6. WHEN a API é iniciada sem a variável de ambiente `TABLE_GLOBAL_METRICS` definida, THE API SHALL iniciar sem erros e responder ao endpoint de health check com status 200.

---

### Requirement 11: Hardcodear Variáveis de Configuração de IA

**User Story:** Como desenvolvedor, quero hardcodear as variáveis de IA removendo-as do `.env`, para simplificar a configuração e reduzir pontos de falha.

#### Acceptance Criteria

1. THE API SHALL definir como constantes internas no módulo `infrastructure/ai` os seguintes valores fixos: `AI_MAX_LATENCY_MS = 20000`, `AI_KEY_FORBIDDEN_COOLDOWN_MS = 300000`, `AI_RATE_LIMIT_COOLDOWN_MS = 60000`, `AI_MAX_ATTEMPTS_TOTAL = 8`, `AI_MAX_KEYS_PER_REQUEST = 3`, `AI_DIAGNOSTIC_ON_STARTUP = false`, `AI_503_COOLDOWN_MS = 30000`.
2. THE API SHALL remover as variáveis `AI_MAX_LATENCY_MS`, `AI_KEY_FORBIDDEN_COOLDOWN_MS`, `AI_RATE_LIMIT_COOLDOWN_MS`, `AI_MAX_ATTEMPTS_TOTAL`, `AI_MAX_KEYS_PER_REQUEST`, `AI_DIAGNOSTIC_ON_STARTUP` e `AI_503_COOLDOWN_MS` do arquivo `.env.example`.
3. THE API SHALL substituir nos módulos que liam essas variáveis via `process.env` ou `ConfigService` pela leitura direta das constantes internas, eliminando a lógica de parsing e fallback.
4. WHEN a API é iniciada, THE API SHALL utilizar exclusivamente os valores das constantes internas para as 7 configurações listadas, ignorando quaisquer variáveis de ambiente homônimas presentes no processo.
5. IF os testes unitários manipulam `process.env` para essas 7 variáveis, THEN THE API SHALL atualizar esses testes para validar o comportamento com base nas constantes internas.

---

### Requirement 12: Remover Variáveis Secundárias de Telegram do .env

**User Story:** Como desenvolvedor, quero remover as variáveis secundárias de Telegram do `.env`, pois o fluxo de notificações Telegram será completamente removido.

#### Acceptance Criteria

1. THE API SHALL remover as variáveis `TELEGRAM_BOT_TOKEN`, `TELEGRAM_AUDIT_CHAT_ID`, `TELEGRAM_ALERT_BOT_TOKEN`, `TELEGRAM_ALERT_CHAT_ID` e `TELEGRAM_TIMEOUT_MS`, incluindo a seção de comentário "Notifications / Telegram", do arquivo `.env.example`.
2. THE API SHALL remover toda leitura dessas variáveis (via `process.env` ou `ConfigService`) dos módulos de configuração e serviços NestJS que as consumiam.
3. WHEN a aplicação iniciar após a remoção, THE API SHALL completar o bootstrap do NestJS sem erros de validação de variáveis de ambiente ausentes relacionadas a Telegram.

---

### Requirement 13: Hardcodear Tempos de Delay de Paywall Recovery

**User Story:** Como desenvolvedor, quero hardcodear os tempos de delay de Paywall Recovery, para simplificar a configuração.

#### Acceptance Criteria

1. THE API SHALL definir como constantes internas exportadas os seguintes valores de delay do fluxo de Paywall Recovery: `recovery_1 = 7.200.000 ms` (2h), `recovery_2 = 86.400.000 ms` (24h), `recovery_3 = 172.800.000 ms` (48h), `recovery_4 = 259.200.000 ms` (72h), `recovery_5 = 518.400.000 ms` (6d).
2. THE API SHALL remover do `.env.example` as variáveis: `EMAIL_RECOVERY_1_DELAY_MS`, `EMAIL_RECOVERY_2_DELAY_MS`, `EMAIL_RECOVERY_3_DELAY_MS`, `EMAIL_RECOVERY_4_DELAY_MS`, `EMAIL_RECOVERY_5_DELAY_MS`.
3. THE API SHALL atualizar o módulo de Email Campaigns para importar as constantes internas e cessar a leitura dos valores de delay via `ConfigService`.
4. IF o módulo de Email Campaigns for inicializado, THEN THE API SHALL utilizar exclusivamente os valores das constantes internas para calcular o campo `scheduledFor` de cada registro de campanha, sem fallback para variáveis de ambiente.

---

### Requirement 14: Hardcodear Tempos de Delay de Paid Customer Nurturing

**User Story:** Como desenvolvedor, quero hardcodear os tempos de delay de Paid Customer Nurturing, para simplificar a configuração.

#### Acceptance Criteria

1. THE API SHALL definir como constantes internas os seguintes valores de delay do fluxo de Paid Customer Nurturing: `paid_customer_usage_check = 7.200.000 ms` (2h), `paid_customer_feedback = 432.000.000 ms` (5d), `paid_customer_testimonial_request = 1.209.600.000 ms` (14d), `paid_customer_repurchase_soft = 864.000.000 ms` (10d), `paid_customer_reactivation = 2.592.000.000 ms` (30d).
2. THE API SHALL remover as variáveis `EMAIL_PAID_USAGE_DELAY_MS`, `EMAIL_PAID_FEEDBACK_DELAY_MS`, `EMAIL_PAID_TESTIMONIAL_DELAY_MS`, `EMAIL_PAID_REPURCHASE_DELAY_MS` e `EMAIL_PAID_REACTIVATION_DELAY_MS` do `.env.example`.
3. THE API SHALL substituir no método `schedulePaidCustomerFunnel` do EmailCampaignsService todas as leituras via `configService.get()` dos delays pelas constantes internas definidas no critério 1.

---

### Requirement 15: Remover Fluxo de Notificações Telegram

**User Story:** Como desenvolvedor, quero remover completamente o fluxo de envio de notificações Telegram, para eliminar uma dependência externa desnecessária.

#### Acceptance Criteria

1. THE API SHALL remover o diretório `infrastructure/telegram/` incluindo `TelegramModule` e `TelegramService`, de forma que nenhum arquivo referente a Telegram exista no código-fonte da API.
2. THE API SHALL remover todas as importações e injeções de `TelegramModule` e `TelegramService` dos módulos consumidores (`OperationalEventsModule`, `AdminNotificationsModule`, `FeedbackModule`) e de seus respectivos arquivos de teste.
3. THE API SHALL remover os endpoints `/admin/notifications/telegram/status` e `/admin/notifications/telegram/test` do `AdminNotificationsController`, incluindo os DTOs associados.
4. THE API SHALL remover as dependências npm relacionadas ao Telegram (`telegraf` ou `node-telegram-bot-api`) do `package.json`.
5. WHEN um evento operacional de nível warn ou error é emitido pelo `OperationalEventsService`, THE API SHALL registrar o evento no buffer em memória sem tentar envio a qualquer serviço externo de mensageria.
6. WHEN o `FeedbackController` recebe um feedback via `POST /feedback`, THE API SHALL persistir o feedback sem depender de envio Telegram (respondendo HTTP 201).
7. WHEN um pagamento é aprovado, THE API SHALL executar o fluxo de entrega completo sem tentativa de envio de notificação Telegram.

---

### Requirement 16: Limpar Documentação Obsoleta

**User Story:** Como desenvolvedor, quero limpar e remover arquivos genéricos ou obsoletos da pasta `docs/`, para manter a documentação relevante e atualizada.

#### Acceptance Criteria

1. THE Repositório SHALL remover da pasta `docs/` todos os arquivos que não constem na lista de documentos preservados, incluindo: arquivos de auditoria, relatórios de consolidação, rascunhos de blog e documentos de persona/UX não referenciados pelo código-fonte.
2. THE Repositório SHALL manter os seguintes documentos de referência na pasta `docs/`: `arquitetura-e-produto.md`, `infraestrutura-e-operacoes.md`, `marketing-e-distribuicao.md`, `seo-tecnico.md`, `applin-product-brief.md`, `applin_email_templates_context.md` e `master-backlog-applin.md`.
3. THE Repositório SHALL remover a pasta `docs/spec/` e seu conteúdo, a menos que algum arquivo seja explicitamente referenciado por código-fonte ou documentação preservada.
4. IF a pasta `docs/tools/` existir e não contiver scripts ativamente utilizados pelo projeto, THEN THE Repositório SHALL remover a pasta `docs/tools/` e seu conteúdo.
5. WHEN a remoção for concluída, THE Repositório SHALL confirmar que a pasta `docs/` contém no máximo os documentos preservados e nenhum subdiretório vazio.

---

### Requirement 17: Reorganizar Estrutura de Pastas do Monolito

**User Story:** Como desenvolvedor, quero reorganizar a estrutura de pastas do monolito para um padrão limpo e escalável, para facilitar manutenção futura.

#### Acceptance Criteria

1. THE Repositório SHALL manter todos os arquivos de configuração de agentes exclusivamente dentro da pasta `.agents/` na raiz do repositório, sem duplicatas em outros diretórios.
2. WHEN a reorganização é concluída, THE Repositório SHALL conter os arquivos docker-compose de build local e de deploy por imagem dentro da pasta `infra/docker/`, e a pasta `deploy/` SHALL ter sido removida do repositório.
3. WHEN a reorganização é concluída, THE Repositório SHALL conter os arquivos Terraform exclusivamente dentro de `infra/terraform/`, sem nenhuma pasta `terraform/` na raiz.
4. WHEN a reorganização é concluída, THE Repositório SHALL manter todos os workflows do GitHub Actions executando com sucesso (build, lint, test, push de imagem Docker e deploy) sem falhas causadas por caminhos inválidos.
5. WHEN a reorganização é concluída, THE Repositório SHALL ter atualizado todas as referências a caminhos antigos (`deploy/`) presentes em arquivos de documentação para refletir os novos caminhos dentro de `infra/`.
6. WHEN um desenvolvedor executa o comando de build local a partir da raiz do repositório, THE sistema SHALL iniciar todos os 4 serviços (applin-api, applin-gotenberg, applin-docker-proxy, applin-cloudflared) sem erros de resolução de path.

---

### Requirement 18: Remover Scripts Antigos Obsoletos

**User Story:** Como desenvolvedor, quero remover scripts antigos que não fazem mais sentido, para limpar o repositório.

#### Acceptance Criteria

1. THE Repositório SHALL remover arquivos de script (extensões `.js`, `.sh`, `.mjs`, `.ts` standalone) localizados na raiz do projeto que não são referenciados por nenhum arquivo de workflow em `.github/workflows/`, por nenhuma seção `"scripts"` de qualquer `package.json` do monorepo, nem por nenhum `README.md` do repositório.
2. THE Repositório SHALL preservar scripts em subpastas que possuam pelo menos uma referência em um `package.json` ou em um workflow ativo.
3. IF um workflow em `.github/workflows/` referenciar um script marcado para remoção, THEN THE Repositório SHALL remover a referência do workflow antes de excluir o arquivo, garantindo YAML válido.
4. WHEN um script for removido, THE Repositório SHALL verificar que nenhum `package.json` contém referência ao arquivo removido e que todos os workflows executam sem erros de "file not found".

---

### Requirement 19: Auditar Pipelines do GitHub Actions

**User Story:** Como desenvolvedor, quero auditar as pipelines do GitHub Actions, para garantir que os workflows refletem a estrutura atual do projeto.

#### Acceptance Criteria

1. THE Repositório SHALL revisar os arquivos `api-ci.yml` e `front-ci.yml` em `.github/workflows/`, removendo ou atualizando steps cujos comandos, working-directory ou paths referenciem módulos, pastas ou scripts que não existam mais.
2. THE Repositório SHALL atualizar os filtros `paths:` na seção `on:` de cada workflow para que listem apenas diretórios e arquivos existentes na estrutura de pastas atual.
3. WHEN os workflows atualizados são executados via push ou pull request nas branches `main` e `developer`, THE Repositório SHALL completar todos os jobs (build, test, lint e deploy) com status de sucesso.
4. IF um workflow contiver referência a um script npm, arquivo Docker ou path de contexto que não existe no repositório, THEN THE Repositório SHALL remover ou corrigir essa referência antes do merge na branch `main`.

---

### Requirement 20: Auditar e Limpar Dados de Teste

**User Story:** Como desenvolvedor, quero auditar dados antigos e realizar limpeza de registros de teste corrompidos do S3 e DynamoDB, para reduzir custo e ruído operacional.

#### Acceptance Criteria

1. THE Repositório SHALL criar um script de auditoria read-only (sem operações de escrita ou exclusão) que varre as tabelas DynamoDB (`candidate_profiles`, `resumes`, `transactions`) e o bucket S3 privado, identificando registros de teste e dados corrompidos.
2. THE Repositório SHALL documentar os critérios de identificação de dados de teste: registros com prefixo `anon_test` no campo userId, emails com domínios fictícios (`@example.com`, `@test.com`, `@mailinator.com`), e registros corrompidos (campos obrigatórios ausentes ou referências a recursos S3 inexistentes).
3. WHEN o script de auditoria é executado, THE Repositório SHALL gerar um relatório contendo para cada registro: tipo de recurso (DynamoDB table ou S3), chave primária, critério de identificação aplicado e data de criação, para revisão manual antes de qualquer remoção.
4. IF o script encontrar zero registros candidatos, THEN THE Repositório SHALL exibir mensagem indicando que nenhum dado de teste ou corrompido foi identificado.
5. THE Repositório SHALL garantir que o script de auditoria não execute operações `DeleteItem`, `PutItem`, `UpdateItem` no DynamoDB nem `DeleteObject` no S3.

---

### Requirement 21: Remover Rotas Internacionais (EN e ES)

**User Story:** Como desenvolvedor, quero remover os grupos de rotas internacionais (en) e (es), para consolidar o produto exclusivamente em português.

#### Acceptance Criteria

1. THE Front_End SHALL remover os diretórios de rotas `(en)` e `(es)` do App Router, incluindo todos os layouts, páginas, hubs de blog, páginas institucionais e conteúdos traduzidos.
2. THE Front_End SHALL preservar todas as rotas do grupo `(pt)` sem alteração de funcionalidade, garantindo que cada página existente continue acessível na mesma URL.
3. WHEN uma URL com prefixo `/en` ou `/es` é acessada (incluindo sub-caminhos como `/en/blog/...` ou `/es/precios`), THE Front_End SHALL retornar status HTTP 404.
4. WHEN os grupos de rotas `(en)` e `(es)` são removidos, THE Front_End SHALL atualizar `sitemap.ts` e `robots.ts` para excluir todas as URLs anteriormente associadas aos prefixos `/en` e `/es`.
5. THE Front_End SHALL remover ou atualizar quaisquer referências internas (links, importações, configurações de i18n) que apontem para rotas EN ou ES, de modo que `next build` conclua sem erros.
6. IF existir middleware ou configuração de internacionalização que redirecione ou reescreva URLs para os locales `en` ou `es`, THEN THE Front_End SHALL remover essa lógica.

---

### Requirement 22: Refatorar SEO para Exclusivamente PT-BR

**User Story:** Como desenvolvedor, quero refatorar sitemap, canonicals, metadados e configurações do blog para publicar e indexar exclusivamente páginas pt-BR.

#### Acceptance Criteria

1. THE Front_End SHALL gerar sitemap (`apps/front/src/app/sitemap.ts`) contendo exclusivamente URLs em português (pt-BR), removendo entries de EN e ES do `INSTITUTIONAL_ROUTE_MAP`, `BLOG_LOCALES` e `getBlogHubPath`.
2. THE Front_End SHALL remover todas as tags `hreflang` e objetos `alternates.languages` da metadata API e do sitemap, mantendo apenas canonical pt-BR.
3. THE Front_End SHALL definir canonicals apontando exclusivamente para URLs pt-BR em `https://applin.com.br`.
4. THE Front_End SHALL atualizar `BLOG_LOCALES` para conter apenas `pt-BR`, remover helpers de alternates multilíngues (`getBlogAlternates`, `getBlogHubAlternates`, `getInstitutionalRouteAlternates`) ou simplificá-los para retornar apenas pt-BR.
5. WHEN o sitemap final é gerado, THE Front_End SHALL não incluir nenhuma URL com prefixo `/en` ou `/es`, nem chaves de locale `en-US` ou `es-ES`.

---

### Requirement 23: Consolidar Runtime de Tradução em Português

**User Story:** Como desenvolvedor, quero consolidar o runtime de tradução exclusivamente em português, removendo suporte a EN/ES sem quebrar componentes que utilizam `t(...)`.

#### Acceptance Criteria

1. THE Front_End SHALL remover os arquivos de tradução `en.json` e `es.json` do diretório `src/i18n/locales/`.
2. THE Front_End SHALL remover o componente `LanguageSwitcher` e todas as suas referências em componentes consumidores (Footer, headers).
3. THE Front_End SHALL remover a leitura e escrita da chave `applin_lang` no localStorage dentro do `I18nProvider`.
4. THE Front_End SHALL remover a leitura do parâmetro de query `?lang` no `I18nProvider` e no hook `useUtmParams`.
5. THE Front_End SHALL remover a etapa `language` do wizard do Canvas e fixar o campo `targetLanguage` como valor literal `'pt'` em todos os tipos, stores e serviços.
6. THE Front_End SHALL configurar o i18next com `supportedLngs: ['pt']`, `lng: 'pt'` e `fallbackLng: 'pt'`, carregando exclusivamente o resource `pt`.
7. WHEN um componente invoca `t('chave')` com uma chave presente em `pt.json`, THE Front_End SHALL retornar o valor correspondente em português sem erro de runtime.
8. IF um componente invoca `t('chave')` com uma chave ausente em `pt.json`, THEN THE Front_End SHALL retornar a própria chave como fallback sem lançar exceção.
9. WHEN o build de produção (`next build`) é executado, THE Front_End SHALL compilar com sucesso sem erros de importação referentes a `en.json`, `es.json` ou `LanguageSwitcher`.

---

### Requirement 24: Atualizar Testes Pós-Remoção de Traduções

**User Story:** Como desenvolvedor, quero atualizar os testes de sitemap, rotas, metadados, blog e idioma para validar o novo estado consolidado em português.

#### Acceptance Criteria

1. THE Front_End SHALL atualizar testes de sitemap para validar que nenhuma URL contém `/en/` ou `/es/`, e que nenhum `alternates.languages` contém chaves além de `pt-BR` ou `x-default`.
2. THE Front_End SHALL atualizar testes de rotas para validar que helpers de locale retornam exclusivamente `pt-BR` e que paths `/en/*` e `/es/*` não são resolvidos.
3. THE Front_End SHALL atualizar testes de institutional-routes para validar que `INSTITUTIONAL_ROUTE_MAP` contém apenas entries `pt` e que `getInstitutionalRouteAlternates` retorna apenas `pt-BR` e `x-default`.
4. THE Front_End SHALL atualizar testes do blog para validar que `BLOG_LOCALES` contém apenas `pt-BR` e que helpers de alternates retornam apenas chaves pt-BR.
5. WHEN `next build` é executado, THE Front_End SHALL completar com exit code 0 e zero falhas de teste.
6. THE Front_End SHALL verificar que nenhum href hardcoded referencia paths `/en/*` ou `/es/*`.

---

### Requirement 25: Remover Completamente a Biblioteca i18n

**User Story:** Como desenvolvedor, quero remover por completo a biblioteca i18n e qualquer tipo de tradução do Applin, consolidando português como idioma único sem abstrações de internacionalização.

#### Acceptance Criteria

1. THE Front_End SHALL remover as dependências `i18next` e `react-i18next` do `package.json` e do `package-lock.json`.
2. THE Front_End SHALL substituir todas as chamadas `t('chave')` e `t('chave', { defaultValue: '...' })` pelo texto em português definido no `pt.json` correspondente, utilizando o `defaultValue` quando presente e a chave do `pt.json` quando ausente.
3. THE Front_End SHALL remover todos os arquivos e componentes da infraestrutura i18n: diretório `src/i18n/` (config e locales), o componente `I18nProvider`, o hook `useSafeTranslation`, o script `add_i18n.js`, e mocks de `react-i18next` em testes.
4. THE Front_End SHALL remover todos os arquivos JSON de tradução (`pt.json`, `en.json`, `es.json`).
5. THE Front_End SHALL substituir todas as referências a `i18n.language` utilizadas para lógica condicional pelo valor fixo `'pt'`, garantindo que nenhum comportamento de runtime dependa de detecção de idioma.
6. WHEN o build é executado, THE Front_End SHALL compilar com zero imports de `i18next` ou `react-i18next`, zero chamadas residuais a `t()`, `useTranslation()` ou `i18n.language`, e zero erros de TypeScript.
7. THE Front_End SHALL manter os textos em português nos arquivos de conteúdo do Blog sem alteração de conteúdo visível ao usuário.

---

### Requirement 26: Remover Cor de Fundo Amarela Genérica

**User Story:** Como desenvolvedor, quero remover o amarelo genérico de cor de fundo e manter branco padrão de mercado, para uma identidade visual mais profissional.

#### Acceptance Criteria

1. THE Front_End SHALL definir a variável CSS `--background` no seletor `:root` (tema claro) com o valor `#FFFFFF`, substituindo o valor anterior de tom amarelado/creme.
2. THE Front_End SHALL remover as variáveis CSS de glow com tonalidade amarela/dourada (`--bg-glow-1`, `--bg-glow-2`) e quaisquer gradientes decorativos que utilizem tons de amarelo/dourado como cor de fundo de página, substituindo-os por valores neutros compatíveis com fundo branco.
3. WHEN qualquer página do produto é renderizada no tema claro, THE Front_End SHALL apresentar fundo branco (`#FFFFFF`) como cor de background da página.
4. THE Front_End SHALL preservar o uso de `bg-yellow-100` em elementos `<mark>` de destaque de texto e gradientes de progresso (`from-orange-500 via-brand to-yellow-400`), pois estes não constituem cor de fundo de página.
5. THE Front_End SHALL preservar sem alteração o valor de `--background` no tema escuro e na classe `.blog-layout`, que já utilizam valores distintos do amarelo genérico.
