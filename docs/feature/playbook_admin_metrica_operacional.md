# Playbook Admin Semanal de Metricas (Operacional)

Data de referencia: 2026-05-07  
Escopo desta fase: operacao admin, qualidade de decisao e estabilidade (sem endpoint novo, sem dashboard novo)

## 1. Objetivo

Criar um ritual semanal unico, repetivel e comparavel para:
- medir saude do funil de produto
- detectar incidentes tecnicos cedo
- decidir go/no-go de release com base em dados

## 2. Fonte oficial e contratos

Fonte oficial inicial:
- logs estruturados da API (primaria)
- taxonomia de eventos `v1` do funil (apoio de produto)

Contrato canonico do funil (7 eventos):
- `geracao_iniciada`
- `geracao_concluida`
- `review_visualizado`
- `download_clicado`
- `download_concluido`
- `checkout_iniciado`
- `credito_atualizado`

Regras de recorte:
- sempre filtrar `event_version = 'v1'`
- sempre filtrar `week_start = '<YYYY-MM-DD da segunda-feira>'`
- unidade do funil: `session_id` unico por semana

## 3. Preparacao semanal

Entrada obrigatoria:
- `week_start_atual` (segunda-feira da semana analisada)
- `week_start_anterior` (segunda-feira da semana anterior)
- ambiente alvo (`prod`, `staging`)

Saida obrigatoria:
- relatorio semanal com KPI fixo (secao 5)
- matriz de incidentes preenchida (secao 8)
- resultado do checklist E2E (secao 7)

## 4. Consultas padrao

Observacao:
- exemplos abaixo usam SQL generico sobre visoes logicas (`product_events`, `http_logs`, `billing_logs`)
- adapte apenas nome de tabela/index, sem mudar filtros e formulas

### 4.1 Produto - volume por etapa do funil

```sql
WITH base AS (
  SELECT
    week_start,
    event,
    session_id,
    MIN(occurred_at) AS first_seen_at
  FROM product_events
  WHERE week_start = :week_start
    AND event_version = 'v1'
    AND event IN (
      'geracao_iniciada',
      'geracao_concluida',
      'review_visualizado',
      'download_clicado',
      'download_concluido',
      'checkout_iniciado',
      'credito_atualizado'
    )
  GROUP BY 1,2,3
)
SELECT event, COUNT(*) AS sessions
FROM base
GROUP BY event
ORDER BY
  CASE event
    WHEN 'geracao_iniciada' THEN 1
    WHEN 'geracao_concluida' THEN 2
    WHEN 'review_visualizado' THEN 3
    WHEN 'download_clicado' THEN 4
    WHEN 'download_concluido' THEN 5
    WHEN 'checkout_iniciado' THEN 6
    WHEN 'credito_atualizado' THEN 7
    ELSE 999
  END;
```

### 4.2 Produto - taxas oficiais

```sql
WITH f AS (
  SELECT
    COUNT(DISTINCT CASE WHEN event = 'geracao_iniciada' THEN session_id END) AS geracao_iniciada,
    COUNT(DISTINCT CASE WHEN event = 'geracao_concluida' THEN session_id END) AS geracao_concluida,
    COUNT(DISTINCT CASE WHEN event = 'review_visualizado' THEN session_id END) AS review_visualizado,
    COUNT(DISTINCT CASE WHEN event = 'download_clicado' THEN session_id END) AS download_clicado,
    COUNT(DISTINCT CASE WHEN event = 'download_concluido' THEN session_id END) AS download_concluido,
    COUNT(DISTINCT CASE WHEN event = 'checkout_iniciado' THEN session_id END) AS checkout_iniciado,
    COUNT(DISTINCT CASE WHEN event = 'credito_atualizado' THEN session_id END) AS credito_atualizado
  FROM product_events
  WHERE week_start = :week_start
    AND event_version = 'v1'
)
SELECT
  geracao_concluida * 1.0 / NULLIF(geracao_iniciada, 0) AS taxa_geracao,
  review_visualizado * 1.0 / NULLIF(geracao_concluida, 0) AS taxa_review,
  download_clicado * 1.0 / NULLIF(review_visualizado, 0) AS taxa_clique_download,
  download_concluido * 1.0 / NULLIF(download_clicado, 0) AS taxa_download,
  checkout_iniciado * 1.0 / NULLIF(download_concluido, 0) AS taxa_checkout,
  credito_atualizado * 1.0 / NULLIF(checkout_iniciado, 0) AS taxa_credito
FROM f;
```

### 4.3 Produto - latencias medianas oficiais

```sql
WITH passos AS (
  SELECT
    session_id,
    MIN(CASE WHEN event = 'geracao_iniciada' THEN occurred_at END) AS t_geracao_iniciada,
    MIN(CASE WHEN event = 'geracao_concluida' THEN occurred_at END) AS t_geracao_concluida,
    MIN(CASE WHEN event = 'checkout_iniciado' THEN occurred_at END) AS t_checkout_iniciado,
    MIN(CASE WHEN event = 'credito_atualizado' THEN occurred_at END) AS t_credito_atualizado
  FROM product_events
  WHERE week_start = :week_start
    AND event_version = 'v1'
  GROUP BY session_id
)
SELECT
  PERCENTILE_CONT(0.5) WITHIN GROUP (
    ORDER BY EXTRACT(EPOCH FROM (t_geracao_concluida - t_geracao_iniciada))
  ) AS p50_geracao_s,
  PERCENTILE_CONT(0.5) WITHIN GROUP (
    ORDER BY EXTRACT(EPOCH FROM (t_credito_atualizado - t_checkout_iniciado))
  ) AS p50_credito_s
FROM passos
WHERE t_geracao_iniciada IS NOT NULL
  AND t_geracao_concluida IS NOT NULL
  AND t_checkout_iniciado IS NOT NULL
  AND t_credito_atualizado IS NOT NULL;
```

### 4.4 Integridade do contrato (completude)

```sql
SELECT
  event,
  COUNT(*) AS total,
  SUM(CASE WHEN week_start IS NULL THEN 1 ELSE 0 END) AS sem_week_start,
  SUM(CASE WHEN event_version IS NULL THEN 1 ELSE 0 END) AS sem_event_version,
  SUM(CASE WHEN event_version <> 'v1' THEN 1 ELSE 0 END) AS versao_fora_do_recorte
FROM product_events
WHERE week_start = :week_start
  AND event IN (
    'geracao_iniciada',
    'geracao_concluida',
    'review_visualizado',
    'download_clicado',
    'download_concluido',
    'checkout_iniciado',
    'credito_atualizado'
  )
GROUP BY event;
```

### 4.5 Tecnico - disponibilidade (`/health`, `/health/ai`)

```sql
SELECT
  route,
  COUNT(*) AS total,
  SUM(CASE WHEN statusCode BETWEEN 200 AND 299 THEN 1 ELSE 0 END) AS ok_2xx,
  SUM(CASE WHEN statusCode >= 500 THEN 1 ELSE 0 END) AS err_5xx,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY durationMs) AS p50_ms
FROM http_logs
WHERE timestamp >= :start_ts
  AND timestamp < :end_ts
  AND route IN ('/health', '/health/ai')
GROUP BY route;
```

### 4.6 Tecnico - sessao/auth (`/auth/me`, `/users/me/credits`)

```sql
SELECT
  route,
  COUNT(*) AS total,
  SUM(CASE WHEN statusCode = 401 THEN 1 ELSE 0 END) AS unauthorized_401,
  SUM(CASE WHEN statusCode >= 500 THEN 1 ELSE 0 END) AS err_5xx
FROM http_logs
WHERE timestamp >= :start_ts
  AND timestamp < :end_ts
  AND route IN ('/auth/me', '/users/me/credits')
GROUP BY route;
```

### 4.7 Tecnico - billing (`/billing/checkout`, `/billing/webhook`, `BILLING_*`)

```sql
SELECT
  route,
  statusCode,
  COUNT(*) AS total
FROM http_logs
WHERE timestamp >= :start_ts
  AND timestamp < :end_ts
  AND route IN ('/billing/checkout', '/billing/webhook')
GROUP BY route, statusCode
ORDER BY route, statusCode;
```

```sql
SELECT
  event,
  COUNT(*) AS total
FROM billing_logs
WHERE timestamp >= :start_ts
  AND timestamp < :end_ts
  AND event LIKE 'BILLING_%'
GROUP BY event
ORDER BY total DESC;
```

Eventos de billing que devem ser monitorados no resumo semanal:
- `BILLING_CHECKOUT_REQUEST`
- `BILLING_WEBHOOK_REQUEST`
- `BILLING_WEBHOOK_PAYMENT_FETCH_FAILED`
- `BILLING_WEBHOOK_PAYMENT_NOT_APPROVED`
- `BILLING_WEBHOOK_CREDIT_APPLIED`
- `BILLING_WEBHOOK_CREDIT_FAILED`
- `BILLING_WEBHOOK_DUPLICATE`
- `BILLING_WEBHOOK_COMPLETED`

### 4.8 Tecnico - uso administrativo (`/users`)

```sql
SELECT
  statusCode,
  COUNT(*) AS total,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY durationMs) AS p50_ms
FROM http_logs
WHERE timestamp >= :start_ts
  AND timestamp < :end_ts
  AND route LIKE '/users%'
GROUP BY statusCode
ORDER BY statusCode;
```

## 5. Tabela fixa de KPIs semanais

Publicar sempre, na mesma ordem:

| Bloco | KPI | Formula / Fonte |
|---|---|---|
| Volume | `geracao_iniciada` | contagem de `session_id` unico |
| Volume | `geracao_concluida` | contagem de `session_id` unico |
| Volume | `review_visualizado` | contagem de `session_id` unico |
| Volume | `download_clicado` | contagem de `session_id` unico |
| Volume | `download_concluido` | contagem de `session_id` unico |
| Volume | `checkout_iniciado` | contagem de `session_id` unico |
| Volume | `credito_atualizado` | contagem de `session_id` unico |
| Taxa | `taxa_geracao` | `geracao_concluida / geracao_iniciada` |
| Taxa | `taxa_review` | `review_visualizado / geracao_concluida` |
| Taxa | `taxa_clique_download` | `download_clicado / review_visualizado` |
| Taxa | `taxa_download` | `download_concluido / download_clicado` |
| Taxa | `taxa_checkout` | `checkout_iniciado / download_concluido` |
| Taxa | `taxa_credito` | `credito_atualizado / checkout_iniciado` |
| Latencia | `p50_geracao_s` | mediana `geracao_iniciada -> geracao_concluida` |
| Latencia | `p50_credito_s` | mediana `checkout_iniciado -> credito_atualizado` |
| Confiabilidade | `health_5xx` | erros 5xx em `/health` e `/health/ai` |
| Sessao | `auth_401` | total 401 em `/auth/me` + `/users/me/credits` |
| Billing | `billing_credit_failed` | `BILLING_WEBHOOK_CREDIT_FAILED` |

## 6. Criterios de alerta e acionamento

Disparar incidente quando ocorrer pelo menos 1 regra:
- queda semanal > 20% em `download_concluido` ou `credito_atualizado`
- `taxa_download` ou `taxa_credito` cair > 10 pontos percentuais vs semana anterior
- pico de `401` em `/auth/me` ou `/users/me/credits` acima de 2x da mediana das ultimas 4 semanas
- qualquer ocorrencia de `BILLING_WEBHOOK_CREDIT_FAILED` em producao
- erro 5xx recorrente em `/health/ai` por 15 min ou mais

Acionamento minimo:
- Produto: queda de conversao sem erro tecnico claro
- Frontend: queda em clique/download com backend estavel
- Backend: 5xx, latencia alta, erro de sessao, falha no webhook
- Billing: `BILLING_*` critico, atraso de credito, duplicidade alta

## 7. Rotina semanal unica (ritual)

1. Definir `week_start` da analise e da semana anterior.
2. Extrair volumes por etapa do funil (secao 4.1).
3. Calcular taxas oficiais (secao 4.2).
4. Calcular latencias medianas oficiais (secao 4.3).
5. Validar completude dos 7 eventos (`week_start`, `event_version`) (secao 4.4).
6. Revisar sinais tecnicos por endpoint e billing (secoes 4.5 a 4.8).
7. Rodar checklist E2E unico (4 cenarios):
- happy path
- erro de entrada/arquivo
- sessao expirada
- pagamento pendente
8. Publicar relatorio semanal comparando com semana anterior.
9. Decidir go/no-go de release.

## 8. Matriz de incidentes

| Sintoma | Validacao (metrica/consulta) | Triagem (endpoint/log) | Acao recomendada |
|---|---|---|---|
| Queda em `download_concluido` | Funil secao 4.1 + taxa secao 4.2 | `/resumes/:id/download-url`, `download_falhou`, latencia de PDF | Frontend: CTA/fluxo; Backend: assinatura URL; Produto: friccao na review |
| Queda em `credito_atualizado` | `taxa_credito` + eventos billing | `/billing/webhook`, `BILLING_WEBHOOK_*` | Billing/Backend: webhook, retry, deduplicacao |
| Pico de sessao expirada | total 401 secao 4.6 | `/auth/me`, `/users/me/credits`, `sessao_expirada_detectada` | Backend/Auth: TTL/token; Frontend: interrupcao de polling e reauth |
| `checkout_iniciado` estavel sem `credito_atualizado` | diferenca entre etapas 6 e 7 | `BILLING_WEBHOOK_PAYMENT_NOT_APPROVED`, `...FETCH_FAILED` | Billing: status pagamento; Backend: retry e observabilidade |
| Alta latencia de geracao | `p50_geracao_s` acima do baseline | `geracao_iniciada`, `geracao_concluida`, `/health/ai` | Backend/IA: fila, timeout, fallback |
| Alta latencia pos-checkout | `p50_credito_s` acima do baseline | `checkout_iniciado`, `credito_atualizado`, webhook | Billing/Backend: callback, retry, lock de transacao |
| Erro admin em `/users` | secao 4.8 (4xx/5xx, p50) | `/users`, logs de pagina/paginacao | Backend: filtros/paginacao; Admin: limitar janela de consulta |

## 9. Criterio de aceite operacional

No-go de release quando:
- houver bloqueador em qualquer cenario E2E
- houver regressao critica de credito, download ou sessao sem mitigacao
- relatorio nao estiver comparavel com a semana anterior no mesmo contrato (`week_start`, `event_version = v1`)

Go de release quando:
- checklist E2E sem bloqueador
- 7 eventos canonicos completos no periodo
- funil + sinais tecnicos analisados e registrados no relatorio semanal
