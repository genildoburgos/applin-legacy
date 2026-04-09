# Fluxo Prático de Checagem da API em Produção (VPS + Docker Compose)

## Objetivo
Definir um fluxo simples, repetível e incremental para monitorar uma API NestJS em produção leve, com foco em:

- disponibilidade
- erros
- latência
- rastreabilidade via `requestId`

Este runbook assume que a API já possui:

- `x-request-id` por requisição (entrada e resposta)
- logging estruturado em JSON
- medição de latência (`durationMs`)
- contrato de erro consistente (`errorCode`, `message`, `statusCode`, `requestId`)

---

## 1) Health check de disponibilidade

### O que checar
- estado dos containers
- logs recentes de inicialização/falha
- endpoint de saúde

### Comandos
```bash
docker compose ps
docker compose logs --tail=200 api
curl -i https://sua-api.com/health
```

### Critério de sucesso
- container `api` com status `Up`
- endpoint `/health` respondendo `2xx`

---

## 2) Checagem rápida de erros (últimos minutos)

### O que checar
- aumento de `5xx`
- ocorrências de `INTERNAL_ERROR`
- mensagens de falha em integrações externas

### Comando base
```bash
docker compose logs api --since=15m
```

### Sinais de alerta
- repetição de erros iguais em curto período
- erros em rotas críticas (auth, upload, geração de PDF)

---

## 3) Checagem de latência e degradação

### O que checar nos logs de sucesso
- `durationMs` por rota
- crescimento da latência ao longo do tempo
- endpoints mais lentos com frequência

### Exemplo de evento esperado
```json
{
  "level": "info",
  "message": "Request completed",
  "requestId": "abc-123",
  "method": "GET",
  "route": "/users",
  "statusCode": 200,
  "durationMs": 45
}
```

### Sinal de alerta
- aumento progressivo de `durationMs` sem aumento proporcional de tráfego

---

## 4) Investigação por `requestId` (debug cirúrgico)

Quando um cliente reportar erro:

1. pegar o `x-request-id` da resposta
2. buscar nos logs da API por esse `requestId`
3. reconstruir o fluxo:
   - entrada HTTP
   - eventual erro no `ExceptionFilter`
   - chamadas externas com o mesmo `x-request-id`

### Exemplo de erro esperado
```json
{
  "timestamp": "2026-04-09T16:12:00.000Z",
  "path": "/orders",
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "message": "Campo inválido",
  "requestId": "abc-123"
}
```

---

## 5) Checagem de dependências externas

### O que checar
- disponibilidade de serviços dependentes (ex.: banco, Gotenberg, S3 gateway/local stack)
- timeouts/falhas de comunicação
- correlação por `requestId` entre API e integração

### Diretriz
Se a API está `Up`, mas integrações falham, classificar incidente como degradação parcial.

---

## 6) Checagem de infraestrutura da VPS

### O que checar no host
- CPU, memória e disco
- reinício frequente de containers
- pressão de recursos em horário de pico

### Comandos úteis
```bash
top
free -m
df -h
docker stats --no-stream
```

---

## Rotina operacional recomendada

## Diário (5-10 minutos)
- validar disponibilidade (`ps`, `health`)
- varrer erros dos últimos 15 minutos
- conferir latência em rotas críticas

## Em incidente
- usar `requestId` como chave principal de análise
- identificar se a origem é aplicação, integração externa ou infra
- registrar causa raiz e ação corretiva mínima

## Semanal
- revisar tendências de `5xx`
- mapear endpoints mais lentos
- revisar erros por `errorCode`

---

## SLOs simples para MVP

Começar com metas leves e realistas:

- disponibilidade >= `99.5%`
- taxa de erro `5xx` < `1%`
- latência p95 de rotas críticas < `500ms` (ajustar ao contexto real)
- triagem inicial de incidente < `30 minutos`

---

## O que não fazer agora (deliberadamente)

- observabilidade enterprise (OpenTelemetry completo, ELK complexo, Jaeger)
- arquitetura complexa de tracing distribuído
- refatorações amplas sem ganho imediato de operação

Manter o foco em alto impacto + baixo esforço para MVP.
