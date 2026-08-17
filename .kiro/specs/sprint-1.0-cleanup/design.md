# Design Document — Sprint 1.0 Cleanup

## Overview

Este sprint é uma operação cirúrgica de remoção e simplificação no monolito Applin. O objetivo é eliminar código morto, módulos não utilizados, traduções internacionais, métricas duplicadas e over-engineering acumulado, consolidando o projeto exclusivamente em PT-BR.

A abordagem é **subtrativa**: nenhum novo recurso é adicionado. A complexidade reside na identificação correta de dependências transitivas, na preservação de funcionalidades ativas e na garantia de que builds e testes continuam passando após cada remoção.

### Princípios de Design

1. **Remoção atômica por módulo**: Cada módulo/feature removido deve ser uma unidade completa — não deixar imports órfãos ou referências pendentes.
2. **Build como gate de validação**: `next build` e `nest build` (TypeScript strict) são os validadores primários de cada remoção.
3. **Redirects para SEO**: URLs públicas removidas recebem redirect 301; rotas operacionais retornam 404.
4. **Constantes sobre configuração**: Valores que não mudam entre ambientes são hardcoded como constantes TypeScript, eliminando a indireção de `ConfigService`/`process.env`.

---

## Architecture

O sprint opera em 5 camadas do monolito, com dependências de execução entre elas:

```mermaid
graph TD
    subgraph "Fase 1 — Canvas & Landing Pages"
        A[Req 1: Remove Vaga Exemplo]
        B[Req 2: Remove Etapa Idioma]
        C[Req 3: Remove Etapa Template]
        D[Req 4: Remove Isca DOCX]
    end

    subgraph "Fase 2 — Front-End Cleanup"
        E[Req 5: Remove Admin Panel]
        F[Req 6: Remove Scripts Obsoletos]
        G[Req 7: Dead Code Cleanup]
        H[Req 26: Remove Amarelo Background]
    end

    subgraph "Fase 3 — API Cleanup"
        I[Req 8: Remove AdminNotifications]
        J[Req 9: Remove MarketingImages]
        K[Req 10: Remove TABLE_GLOBAL_METRICS]
        L[Req 11: Hardcode AI Config]
        M[Req 12: Remove Telegram Vars]
        N[Req 13: Hardcode Paywall Recovery]
        O[Req 14: Hardcode Paid Nurturing]
        P[Req 15: Remove Telegram Flow]
    end

    subgraph "Fase 4 — Infraestrutura & Docs"
        Q[Req 16: Limpar Docs]
        R[Req 17: Reorganizar Pastas]
        S[Req 18: Remove Scripts Raiz]
        T[Req 19: Audit Pipelines]
        U[Req 20: Audit Dados Teste]
    end

    subgraph "Fase 5 — Internacionalização"
        V[Req 21: Remove Rotas EN/ES]
        W[Req 22: Refatorar SEO PT-BR]
        X[Req 23: Consolidar i18n PT]
        Y[Req 24: Atualizar Testes]
        Z[Req 25: Remove i18n Library]
    end

    P --> I
    P --> M
    I --> E
    B --> X
    V --> W
    W --> X
    X --> Y
    Y --> Z
    G --> E
    G --> D
    G --> F
```

### Ordem de Execução Recomendada

1. **Fase 3 (API)** primeiro — remove dependências backend que o frontend consome
2. **Fase 1 (Canvas)** — simplifica o fluxo principal
3. **Fase 2 (Front-End)** — limpeza geral com módulos API já removidos
4. **Fase 5 (i18n)** — consolidação de idioma depende de rotas e componentes já limpos
5. **Fase 4 (Infra)** — reorganização final após todo código estar estável

---

## Components and Interfaces

### Componentes Removidos

| Componente | Localização | Dependentes que precisam de refactor |
|-----------|-------------|--------------------------------------|
| `TelegramModule` | `apps/api/src/infrastructure/telegram/` | `OperationalEventsModule`, `AdminNotificationsModule`, `FeedbackModule` |
| `AdminNotificationsModule` | `apps/api/src/core/admin-notifications/` | `app.module.ts`, frontend `admin-notifications.service.ts` |
| `MarketingImagesModule` | `apps/api/src/core/marketing-images/` | `app.module.ts` |
| `LanguageSwitcher` | Frontend components | Footer, headers |
| `I18nProvider` | `apps/front/src/i18n/` | `app/layout.tsx`, todos os componentes que usam `t()` |
| `LeadCaptureModal` | Frontend landing pages | `LpHeroSection`, `LpSectionsRenderer`, `LpPageClient` |
| Admin Panel | `apps/front/src/app/(pt)/admin/` | Headers com links admin |
| Route Groups `(en)`, `(es)` | `apps/front/src/app/(en)/`, `(es)/` | `sitemap.ts`, `robots.ts`, middleware |

### Componentes Preservados (sem alteração funcional)

| Componente | Nota |
|-----------|------|
| `ResumesModule` | Core do produto — intocado |
| `BillingModule` | Checkout MP + Stripe — intocado |
| `EmailCampaignsModule` | Recebe constantes hardcoded, lógica preservada |
| `MonitoringModule` | Remove DynamoDB metrics, mantém in-memory |
| `OperationalEventsModule` | Remove Telegram, mantém buffer em memória |
| Route Group `(pt)` | Todas as rotas PT preservadas |
| `TemplatePickerModal` | Mantido para troca pós-geração |

### Interfaces Modificadas

#### Canvas Flow (antes → depois)

```
ANTES: resume_status → resume → profession → job → situation → experience → template → language → email_generation → offer
DEPOIS: resume_status → resume → profession → job → situation → experience → email_generation → offer
```

- `STEPS_ORDER` perde `template` e `language`
- `targetLanguage` fixado como `'pt'` (tipo literal)
- `templateId` fixado como `'harvard'` no payload de envio

#### OperationalEventsModule (após remoção Telegram)

```typescript
// ANTES: imports: [TelegramModule]
// DEPOIS: imports: [] (sem dependência externa de mensageria)
@Global()
@Module({
  imports: [],
  providers: [OperationalEventsService],
  exports: [OperationalEventsService],
})
export class OperationalEventsModule {}
```

O `OperationalEventsService` mantém o buffer em memória e registra via `Logger` do NestJS.

#### MonitoringService (após remoção TABLE_GLOBAL_METRICS)

```typescript
// Métodos removidos:
// - incrementMetric(name: string, value: number): Promise<void>
// - getPersistedMetrics(): Promise<MetricsSnapshot>

// Substituição: Logger.log({ event: metricName, value })
// getSnapshot() retorna apenas métricas in-memory (system, requests)
```

#### AI Configuration Constants

```typescript
// apps/api/src/infrastructure/ai/ai.constants.ts
export const AI_CONFIG = {
  MAX_LATENCY_MS: 20_000,
  KEY_FORBIDDEN_COOLDOWN_MS: 300_000,
  RATE_LIMIT_COOLDOWN_MS: 60_000,
  MAX_ATTEMPTS_TOTAL: 8,
  MAX_KEYS_PER_REQUEST: 3,
  DIAGNOSTIC_ON_STARTUP: false,
  COOLDOWN_503_MS: 30_000,
} as const;
```

#### Email Campaign Delay Constants

```typescript
// apps/api/src/core/email-campaigns/email-campaigns.constants.ts
export const RECOVERY_DELAYS = {
  recovery_1: 7_200_000,    // 2h
  recovery_2: 86_400_000,   // 24h
  recovery_3: 172_800_000,  // 48h
  recovery_4: 259_200_000,  // 72h
  recovery_5: 518_400_000,  // 6d
} as const;

export const PAID_NURTURING_DELAYS = {
  usage_check: 7_200_000,           // 2h
  feedback: 432_000_000,            // 5d
  testimonial_request: 1_209_600_000, // 14d
  repurchase_soft: 864_000_000,     // 10d
  reactivation: 2_592_000_000,      // 30d
} as const;
```

---

## Data Models

### Tabelas DynamoDB

| Tabela | Ação | Detalhe |
|--------|------|---------|
| `applin-global-metrics` | **REMOVER** | Terraform resource + todas as leituras/escritas na API |
| `candidate_profiles` | Manter | Sem alteração |
| `resumes` | Manter | Sem alteração |
| `transactions` | Manter | Sem alteração |
| `TABLE_LEADS` | Manter | Remove endpoint de captura DOCX, mantém lead genérico |
| `TABLE_EMAIL_CAMPAIGNS` | Manter | Constantes internas em vez de env vars |
| `TABLE_RESUME_ANALYSES` | Manter | Sem alteração |

### Variáveis de Ambiente Removidas

```env
# Telegram (5 vars)
TELEGRAM_BOT_TOKEN
TELEGRAM_AUDIT_CHAT_ID
TELEGRAM_ALERT_BOT_TOKEN
TELEGRAM_ALERT_CHAT_ID
TELEGRAM_TIMEOUT_MS

# AI Config (7 vars)
AI_MAX_LATENCY_MS
AI_KEY_FORBIDDEN_COOLDOWN_MS
AI_RATE_LIMIT_COOLDOWN_MS
AI_MAX_ATTEMPTS_TOTAL
AI_MAX_KEYS_PER_REQUEST
AI_DIAGNOSTIC_ON_STARTUP
AI_503_COOLDOWN_MS

# Email Delays (10 vars)
EMAIL_RECOVERY_1_DELAY_MS → EMAIL_RECOVERY_5_DELAY_MS
EMAIL_PAID_USAGE_DELAY_MS → EMAIL_PAID_REACTIVATION_DELAY_MS

# Infraestrutura (1 var)
TABLE_GLOBAL_METRICS
```

**Total: 23 variáveis de ambiente removidas do `.env.example`**

### Redirects e Rotas

| URL Removida | Comportamento |
|-------------|---------------|
| `/lp/template-gratis` | Redirect 301 → `/curriculo-com-ia` |
| `/lp/template-gratis-obrigado` | Redirect 301 → `/curriculo-com-ia` |
| `/admin/*` (frontend) | 404 (endpoints API mantidos) |
| `/en/*` | 404 |
| `/es/*` | 404 |
| `/marketing-images/*` (API) | 404 |
| `/admin/notifications/*` (API) | 404 |

### Estrutura de Pastas (antes → depois)

```
ANTES:                              DEPOIS:
├── deploy/                         ├── docker-compose.yml       ← dev/build local (era deploy/api/docker-compose.yml)
│   └── api/                        ├── infra/
│       ├── docker-compose.yml      │   ├── docker/
│       └── image/                  │   │   └── docker-compose.yml  ← deploy por imagem (era deploy/api/image/docker-compose.yml)
│           └── docker-compose.yml  │   └── terraform/
├── infra/                          │       └── *.tf
│   └── terraform/                  ├── docs/ (apenas 7 docs preservados)
├── docs/ (17+ arquivos)            ├── apps/
├── add_i18n.js                     │   ├── api/
├── apps/                           │   └── front/
│   ├── api/                        └── .github/
│   └── front/
│       ├── scripts/
│       └── reports/
```

---

## Error Handling

### Estratégia de Remoção Segura

1. **Compilação TypeScript strict**: Qualquer referência órfã causa erro de build — este é o mecanismo primário de detecção de problemas.

2. **Graceful degradation para dependências removidas**:
   - `OperationalEventsService` sem Telegram → log via `Logger` (sem throw)
   - `MonitoringService` sem DynamoDB metrics → retorna apenas dados in-memory
   - API sem `TABLE_GLOBAL_METRICS` → startup normal, health check 200

3. **Fallback para i18n durante transição** (Req 23 → 25):
   - Fase intermediária: i18next configurado com `supportedLngs: ['pt']`, `fallbackLng: 'pt'`
   - Chave ausente → retorna a própria chave como string (sem exceção)
   - Fase final: todas as `t('chave')` substituídas por texto literal

4. **Validação de env vars**:
   - Remover validação de startup para variáveis Telegram e AI config
   - API deve iniciar sem erro se essas variáveis estiverem ausentes

5. **Redirects SEO**:
   - Configurar redirects 301 no `next.config.ts` para URLs removidas que eram indexadas
   - URLs operacionais (admin, en, es) retornam 404 sem redirect

---

## Testing Strategy

### Abordagem de Teste

Este sprint é predominantemente **subtrativo** (remoção de código). A natureza do trabalho — deletar módulos, remover rotas, hardcodear valores, reorganizar pastas — não envolve lógica de transformação de dados com entrada variável. Portanto, **property-based testing não se aplica** a este sprint.

**Por que PBT não se aplica:**
- Não há funções puras novas com input/output variável
- Os critérios de aceitação são "build passa", "rota retorna 404", "constante tem valor X"
- As validações são determinísticas e verificáveis por compilação + testes de integração
- Trata-se de IaC/configuração/remoção — categorias explicitamente inadequadas para PBT

### Estratégia de Validação

#### 1. Compilação como Teste (Gate Primário)

```bash
# Front-End
cd apps/front && npm run build  # next build (TypeScript strict)

# API
cd apps/api && npm run build    # nest build (TypeScript strict)
```

Se compilar sem erros, importações órfãs e referências quebradas foram eliminadas.

#### 2. Testes Unitários Existentes (Regressão)

```bash
# Front-End
cd apps/front && npm test

# API
cd apps/api && npm test
```

Testes existentes devem continuar passando. Testes que referenciam módulos removidos devem ser deletados ou atualizados.

#### 3. Testes de Integração (Novos — Específicos)

| Cenário | Tipo | Validação |
|---------|------|-----------|
| GET `/admin/*` no frontend | HTTP 404 | Rota não resolve |
| GET `/en/blog/...` | HTTP 404 | Route group removido |
| GET `/lp/template-gratis` | HTTP 301 → `/curriculo-com-ia` | Redirect configurado |
| POST `/marketing-images/*` na API | HTTP 404 | Módulo removido |
| GET `/admin/notifications/*` na API | HTTP 404 | Módulo removido |
| API startup sem env Telegram | Sem erro | Bootstrap completo |
| API startup sem `TABLE_GLOBAL_METRICS` | Health 200 | Sem dependência DynamoDB |
| Canvas flow completo | Funcional | Não mostra template/language steps |
| `AI_CONFIG.MAX_LATENCY_MS` | `=== 20000` | Constante correta |
| Sitemap generation | Zero URLs `/en` ou `/es` | SEO consolidado |

#### 4. Testes de SEO (Atualizados — Req 24)

- Sitemap não contém URLs `/en/*` ou `/es/*`
- Nenhum `alternates.languages` além de `pt-BR` e `x-default`
- `BLOG_LOCALES` contém apenas `pt-BR`
- `INSTITUTIONAL_ROUTE_MAP` contém apenas entries `pt`
- Nenhum href hardcoded referencia `/en/*` ou `/es/*`

#### 5. Validação de Pipeline CI/CD

- `api-ci.yml` executa com sucesso (build, test, lint)
- `front-ci.yml` executa com sucesso (build, test, lint)
- Docker build local inicia 4 serviços sem erro de path

#### 6. Script de Auditoria (Req 20)

- Script read-only que identifica registros de teste
- Gera relatório para revisão manual
- Não executa operações destrutivas (DeleteItem, PutItem, DeleteObject)

### Ferramentas de Verificação

| Ferramenta | Propósito |
|-----------|-----------|
| `tsc --noEmit` | Verificação rápida de types sem build completo |
| `next build` | Build completo com tree-shaking (detecta dead imports) |
| `nest build` | Compilação NestJS |
| `eslint --no-warn` | Detecta unused imports/vars |
| GitHub Actions | Validação end-to-end em CI |

### Checklist de Validação por Requirement

Cada requirement deve passar:
1. ✅ Build do projeto afetado (front/API) sem erros
2. ✅ Suíte de testes existente sem falhas
3. ✅ Zero referências ao módulo/feature removido (grep no codebase)
4. ✅ Comportamento HTTP esperado para rotas afetadas (404/301)
5. ✅ Documentação atualizada (se referenciava o módulo removido)

