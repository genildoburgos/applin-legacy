# Sistema de Monitoramento e Métricas

O `MonitoringService` (`apps/api/src/core/monitoring/monitoring.service.ts`) é o serviço central de observabilidade do Applin. Ele coleta métricas de sistema, requisições HTTP, e-mails, currículos, billing e IA — disponibilizando tudo para o painel admin via snapshot JSON.

---

## 1. Arquitetura de Coleta

O sistema opera em **duas camadas** de persistência:

| Camada | Armazenamento | Escopo | Sobrevive Restart? |
|--------|--------------|--------|:-----------------:|
| Memória (in-process) | Variáveis do NestJS | Sessão do processo | ❌ |
| DynamoDB (persistido) | Tabela `applin-global-metrics` | Histórico acumulativo | ✅ |

### Quando cada camada é usada
- **Memória:** Métricas de alta frequência (response times, RPM, requests recentes).
- **DynamoDB:** Contadores acumulativos (total de e-mails, gerações, pagamentos, receita, erros de IA).

---

## 2. Categorias de Métricas

### 2.1 Sistema (Hardware/Runtime)
Coletado via `os` e `process` do Node.js:

| Métrica | Descrição |
|---------|-----------|
| `uptime` | Segundos desde o boot do processo |
| `cpuUsage` | % média de uso dos cores |
| `cpuCores` | Número de cores disponíveis |
| `loadAvg` | Load average (1, 5, 15 min) |
| `memoryTotal/Free/Used` | RAM da máquina |
| `memoryUsedPercent` | % de RAM usada |
| `processMemory` | RSS, heap total/used, external (V8) |
| `platform/arch/nodeVersion` | Ambiente de runtime |
| `hostname` | `HOST_MACHINE_NAME` ou hostname do OS |

### 2.2 Requisições HTTP
Alimentado pelo `HttpLoggingInterceptor` a cada request:

| Métrica | Descrição |
|---------|-----------|
| `totalRequests` | Contador total de requests |
| `statusCodes` | Mapa de contagem por status (200, 404, 500...) |
| `avgResponseTime` | Média de latência (ms) |
| `p95ResponseTime` | Percentil 95 de latência |
| `p99ResponseTime` | Percentil 99 de latência |
| `topEndpoints` | Top 15 endpoints por volume |
| `requestsPerMinute` | Array dos últimos 60 minutos (RPM) |
| `recentRequests` | Últimas 100 requisições (path, timestamp, duration, status) |

**Limites de memória:**
- Máximo 1000 response times retidos (sliding window).
- Máximo 60 entradas de RPM (1 hora de histórico).
- Máximo 100 requests recentes.

### 2.3 E-mails
Rastreamento por tipo de e-mail:

| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `sent` (por tipo) | `trackEmailSent(type)` | DynamoDB (`emails_sent_{type}`) |
| `failed` (por tipo) | `trackEmailFailed(type)` | DynamoDB (`emails_failed_{type}`) |
| `totalSent` | Soma de todos os tipos | DynamoDB |
| `totalFailed` | Soma de todos os tipos | DynamoDB |

### 2.4 Currículos
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `totalGenerated` | `trackResumeGenerated(lang, template)` | DynamoDB |
| `totalFailed` | `trackResumeFailed()` | DynamoDB |
| `byLanguage` | Contagem por idioma | DynamoDB (`resumes_lang_{lang}`) |
| `byTemplate` | Contagem por template | DynamoDB (`resumes_template_{tpl}`) |
| `lastGeneratedAt` | Timestamp da última geração | Memória |

### 2.5 Billing
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `checkoutsCreated` | `trackCheckoutCreated()` | DynamoDB |
| `paymentsApproved` | `trackPaymentApproved(amount)` | DynamoDB |
| `paymentsFailed` | `trackPaymentFailed()` | DynamoDB |
| `totalRevenue` | Soma acumulativa (centavos) | DynamoDB |

### 2.6 Inteligência Artificial
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `successCount` | `trackAiGeneration(duration)` | DynamoDB |
| `errorsCount` | `trackAiError()` | DynamoDB |
| `avgDurationMs` | `time_sum / success_count` | Calculado |
| `byModel` | Por modelo: success, errors, avgDuration | DynamoDB (`ai_model_{name}_*`) |

### 2.7 VPS e Containers
Coletado via Docker Socket Proxy (`DOCKER_PROXY_URL`):

| Métrica | Descrição |
|---------|-----------|
| `containers[].name` | Nome do container |
| `containers[].state` | running, exited, etc. |
| `containers[].status` | Status textual (ex: "Up 3 days") |
| `containers[].restarts` | Contagem de restarts |
| `containers[].memoryUsageBytes` | RAM usada (excluindo cache) |
| `containers[].memoryLimitBytes` | Limite configurado |
| `containers[].memoryPercent` | % de RAM usada |
| `containers[].cpuPercent` | % de CPU |
| `disk.totalGb` | Disco total (via `df`) |
| `disk.usedGb` | Disco usado |
| `disk.percent` | % de uso |

**Filtro:** Apenas containers com "applin" no nome são retornados.

---

## 3. Endpoints de Acesso

| Método | Endpoint | Proteção | Retorno |
|--------|----------|----------|---------|
| GET | `/admin/monitoring` | JWT Admin | `MonitoringSnapshot` completo |
| GET | `/admin/monitoring/ai` | JWT Admin | Status do gateway IA + diagnósticos |
| POST | `/admin/monitoring/ai/diagnostics` | JWT Admin | Executa probe em todas as chaves |

---

## 4. Persistência no DynamoDB

### Tabela: `applin-global-metrics`
- **PK:** `id = 'global_metrics'` (registro único)
- **Operação:** `UpdateCommand` com `ADD` atômico (increment)
- **Padrão de chaves:**
  - `emails_sent_{type}` / `emails_failed_{type}`
  - `resumes_totalGenerated` / `resumes_totalFailed`
  - `resumes_lang_{lang}` / `resumes_template_{template}`
  - `billing_checkoutsCreated` / `billing_paymentsApproved` / `billing_paymentsFailed` / `billing_totalRevenue`
  - `ai_generation_success_count` / `ai_errors_count` / `ai_generation_time_sum`
  - `ai_model_{safeName}_success` / `ai_model_{safeName}_errors` / `ai_model_{safeName}_time_sum`

### Leitura
`getPersistedMetrics()` faz `GetCommand` no registro `global_metrics` e retorna todas as chaves como `Record<string, number>`.

---

## 5. Integração com Outros Serviços

| Serviço Chamador | Método do Monitoring | Quando |
|-----------------|---------------------|--------|
| `HttpLoggingInterceptor` | `trackRequest(path, status, durationMs)` | A cada request HTTP |
| `EmailCampaignsService` | `trackEmailSent(type)` / `trackEmailFailed(type)` | Envio/falha de e-mail |
| `ResumesService` | `trackResumeGenerated(lang, tpl)` / `trackResumeFailed()` | Geração de currículo |
| `BillingService` | `trackCheckoutCreated()` / `trackPaymentApproved(amt)` / `trackPaymentFailed()` | Checkout e webhook |
| `AiGatewayService` | `trackAiGeneration(ms)` / `trackAiError()` / `trackAi*ByModel()` | Chamadas ao Gemini |

---

## 6. Métricas do Docker (Detalhes Técnicos)

A comunicação com o Docker usa HTTP via socket proxy:

```typescript
// Produção: via proxy TCP
http.request({ hostname: 'applin-docker-proxy', port: 2375, path: '/containers/json?all=true' })

// Dev (fallback): via unix socket
http.request({ socketPath: '/var/run/docker.sock', path: '/containers/json?all=true' })
```

Para cada container, o serviço faz 2 chamadas adicionais:
1. `/containers/{id}/json` → RestartCount
2. `/containers/{id}/stats?stream=false` → CPU e memória em tempo real

**Timeout:** 2s por chamada (5s para stats). Se falhar, retorna array vazio sem erro.
