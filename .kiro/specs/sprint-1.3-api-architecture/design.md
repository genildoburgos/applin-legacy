# Design Document — Sprint 1.3: Reorganização da Arquitetura da API

## Overview

Esta sprint organiza a estrutura interna da API NestJS para garantir separação clara de responsabilidades antes da expansão de funcionalidades. Não há mudança de comportamento — apenas movimentação de arquivos, ajuste de imports e validação de integridade.

### Princípios

1. **Zero alteração de comportamento** — Apenas reorganização estrutural
2. **Compilação limpa** — Build, lint e testes devem passar após cada etapa
3. **Responsabilidade única por camada** — Core (negócio), Infrastructure (adaptadores), Common (transversal)
4. **Módulos autossuficientes** — Cada módulo exporta apenas o necessário

---

## Architecture

### Estrutura Atual (Antes)

```
src/
├── core/                        ✅ OK — módulos de domínio
│   ├── app-auth/
│   ├── app-config/
│   ├── auth/
│   ├── billing/
│   ├── email-campaigns/
│   ├── feedback/
│   ├── health/
│   ├── kits/
│   │   └── agents/              ✅ OK — agentes de domínio do Kit
│   ├── leads/
│   ├── monitoring/
│   └── resumes/
├── infrastructure/              ✅ OK — adaptadores externos
│   ├── ai/
│   │   ├── extraction-agent/    ✅ OK — agente de infraestrutura
│   │   ├── optimization-agent/  ✅ OK — agente de infraestrutura
│   │   ├── ai-gateway.service.ts
│   │   ├── ai.constants.ts
│   │   └── ai.module.ts
│   ├── aws/s3/
│   ├── database/
│   ├── mail/
│   └── renderer/
├── common/                      ✅ OK — concerns transversais
│   ├── dto/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   ├── middleware/
│   ├── operational-events/
│   ├── request-context/
│   └── shared/
├── types/
├── app.module.ts
└── main.ts
```

### Estrutura Alvo (Depois)

A estrutura já está amplamente correta. As ações desta sprint focam em:

1. **Auditoria de imports** — Verificar que módulos `core/` não importam SDKs diretamente
2. **Auditoria de responsabilidades** — Verificar que `infrastructure/` não contém lógica de negócio
3. **Consolidação de mail** — Garantir que templates de e-mail estejam em `infrastructure/mail/templates/`
4. **Repositórios no domínio** — Confirmar que repositórios DynamoDB estão nos módulos de domínio, não em `infrastructure/database/`
5. **Documentação** — Atualizar README.md da API com a estrutura oficial

---

## Critérios de Auditoria

### Imports Proibidos em `core/`

| Import proibido | Deve usar em vez |
|----------------|-----------------|
| `@google/generative-ai` | `AiGatewayService` (via `AiModule`) |
| `@aws-sdk/client-dynamodb` | Client injetado via `DynamoDBModule` |
| `@aws-sdk/lib-dynamodb` | Client injetado via `DynamoDBModule` |
| `@aws-sdk/client-s3` | `S3Service` (via `AwsModule`) |
| `@aws-sdk/s3-request-presigner` | `S3Service` (via `AwsModule`) |
| `@aws-sdk/client-sesv2` | `MailService` (via `MailModule`) |

### Lógica Proibida em `infrastructure/`

| Tipo de lógica | Deve residir em |
|---------------|----------------|
| Preços e catálogo de planos | `core/kits/catalog/` ou `core/billing/` |
| Máquina de estados | `core/kits/` |
| Regras de validação de domínio | `core/` (módulo relevante) |
| Cálculos de upgrade/entitlements | `core/billing/` ou `core/kits/` |
| Fluxo de entrega (orquestração) | `core/kits/` |

---

## Ações de Reorganização

### 1. Templates de E-mail

Se existirem templates HTML inline em serviços de `core/` (billing, email-campaigns, app-auth), mover a renderização para `infrastructure/mail/templates/` e expor métodos semânticos no `MailService`.

### 2. Repositórios

Confirmar que todos os repositórios (classes que fazem queries DynamoDB) estão dentro dos módulos em `core/`:
- `core/kits/kit.repository.ts` ✅
- `core/kits/dlq.repository.ts` ✅
- Verificar billing, resumes, leads, etc.

### 3. Constantes e Utilitários

Verificar que `common/shared/` contém apenas utilitários puros (sem dependência de módulos NestJS). Se houver utilitários com dependência, mover para o módulo de domínio correspondente.

---

## Validação Final

```bash
cd apps/api
npm run build   # exit code 0
npm run lint    # exit code 0
npm run test    # exit code 0
```

Nenhum endpoint, DTO ou comportamento de runtime é alterado.
