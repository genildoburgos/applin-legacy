# Design Document — Sprint 3.0-A Kit Backend

## Overview

Este design evolui o backend Applin de um modelo de produto único (currículo otimizado R$19) para um sistema multi-plano baseado em **Kits de Carreira**: pacotes de materiais gerados por IA, desbloqueados conforme o plano adquirido. A arquitetura mantém compatibilidade total com o fluxo legado enquanto adiciona um motor de geração paralela com máquina de estados, novos agentes de IA especializados, validação anti-alucinação, e sistema de entrega resiliente sem dependência de Redis/BullMQ.

### Princípios Arquiteturais

1. **Resiliência via DynamoDB** — ConditionExpression para atomicidade, status checks para idempotência
2. **Geração parcial por plano** — Cada plano desbloqueia subconjunto específico de materiais
3. **Isolamento de falhas** — Material individual falha sem abortar o Kit
4. **Retrocompatibilidade** — Fluxo legado inalterado; campos novos são aditivos e opcionais
5. **Preços em centavos** — Toda aritmética monetária em inteiros (1900, 3700, 6700)

---

## Architecture

### Diagrama de Componentes de Alto Nível

```mermaid
graph TB
    subgraph Frontend
        FE[Next.js App]
    end

    subgraph API [NestJS API]
        BC[BillingController]
        KC[KitsController]
        BS[BillingService]
        DS[DeliveryService]
        KE[KitEngineService]
        SM[KitStateMachineService]
        AHV[AntiHallucinationValidator]
        
        subgraph AI Agents
            ATS[AtsReportAgent]
            CL[CoverLetterAgent]
            AT[ApplicationTextsAgent]
            IS[InterviewScriptAgent]
        end
        
        subgraph Existing
            EA[ExtractionAgent]
            OA[OptimizationAgent]
            AG[AiGatewayService]
        end
        
        subgraph Infrastructure
            S3[S3Service]
            MAIL[MailService]
            DB[(DynamoDB)]
        end
    end

    subgraph External
        MP[Mercado Pago]
        ST[Stripe]
        GEM[Gemini API]
    end

    FE -->|checkout| BC
    FE -->|download/retry| KC
    MP -->|webhook| BC
    ST -->|webhook| BC
    BC --> BS
    BS -->|payment confirmed| DS
    DS --> KE
    KE --> SM
    KE --> ATS & CL & AT & IS
    ATS & CL & AT & IS --> AG
    AG --> GEM
    ATS & CL & AT & IS --> AHV
    KE --> S3
    DS --> MAIL
    KC --> S3
    KE --> DB
    SM --> DB
    DS --> DB
```

### Novo Módulo: KitsModule

```
src/core/kits/
├── kits.module.ts
├── kits.controller.ts
├── kit-engine.service.ts
├── kit-state-machine.service.ts
├── delivery.service.ts
├── anti-hallucination.validator.ts
├── catalog/
│   └── plan.catalog.ts
├── agents/
│   ├── ats-report-agent.service.ts
│   ├── cover-letter-agent.service.ts
│   ├── application-texts-agent.service.ts
│   └── interview-script-agent.service.ts
├── dto/
│   ├── kit-response.dto.ts
│   ├── material-download.dto.ts
│   └── retry-material.dto.ts
├── interfaces/
│   ├── kit.interfaces.ts
│   ├── material.interfaces.ts
│   └── agent-output.interfaces.ts
└── test/
```

---

## Components and Interfaces

### Plan Catalog (`plan.catalog.ts`)

```typescript
export type PlanId = 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

export enum MaterialType {
  OPTIMIZED_RESUME = 'OPTIMIZED_RESUME',
  ATS_TEMPLATES = 'ATS_TEMPLATES',
  PDF = 'PDF',
  DOCX = 'DOCX',
  ADAPTED_RESUME = 'ADAPTED_RESUME',
  COMPATIBILITY_REPORT = 'COMPATIBILITY_REPORT',
  WHATSAPP_MESSAGE = 'WHATSAPP_MESSAGE',
  EMAIL_TEXT = 'EMAIL_TEXT',
  COVER_LETTER = 'COVER_LETTER',
  INTERVIEW_QUESTIONS = 'INTERVIEW_QUESTIONS',
  SUGGESTED_ANSWERS = 'SUGGESTED_ANSWERS',
  OBJECTIONS = 'OBJECTIONS',
  PERSONAL_PITCH_30S = 'PERSONAL_PITCH_30S',
  PERSONAL_PITCH_60S = 'PERSONAL_PITCH_60S',
}

export interface PlanCatalogEntry {
  readonly id: PlanId;
  readonly priceInCents: number;
  readonly name: string;
  readonly entitlements: readonly MaterialType[];
  readonly catalogVersion: number;
}

export const PLAN_CATALOG: Record<PlanId, PlanCatalogEntry> = {
  CURRICULUM_PRO: {
    id: 'CURRICULUM_PRO',
    priceInCents: 1900,
    name: 'Currículo Pro',
    entitlements: [
      MaterialType.OPTIMIZED_RESUME,
      MaterialType.ATS_TEMPLATES,
      MaterialType.PDF,
      MaterialType.DOCX,
    ],
    catalogVersion: 1,
  },
  APPLICATION_KIT: {
    id: 'APPLICATION_KIT',
    priceInCents: 3700,
    name: 'Aplicação para Vaga',
    entitlements: [
      MaterialType.OPTIMIZED_RESUME,
      MaterialType.ATS_TEMPLATES,
      MaterialType.PDF,
      MaterialType.DOCX,
      MaterialType.ADAPTED_RESUME,
      MaterialType.COMPATIBILITY_REPORT,
      MaterialType.WHATSAPP_MESSAGE,
      MaterialType.EMAIL_TEXT,
      MaterialType.COVER_LETTER,
    ],
    catalogVersion: 1,
  },
  INTERVIEW_KIT: {
    id: 'INTERVIEW_KIT',
    priceInCents: 6700,
    name: 'Aplicação + Entrevista',
    entitlements: [
      MaterialType.OPTIMIZED_RESUME,
      MaterialType.ATS_TEMPLATES,
      MaterialType.PDF,
      MaterialType.DOCX,
      MaterialType.ADAPTED_RESUME,
      MaterialType.COMPATIBILITY_REPORT,
      MaterialType.WHATSAPP_MESSAGE,
      MaterialType.EMAIL_TEXT,
      MaterialType.COVER_LETTER,
      MaterialType.INTERVIEW_QUESTIONS,
      MaterialType.SUGGESTED_ANSWERS,
      MaterialType.OBJECTIONS,
      MaterialType.PERSONAL_PITCH_30S,
      MaterialType.PERSONAL_PITCH_60S,
    ],
    catalogVersion: 1,
  },
};

export function resolvePlanById(planId: string): PlanCatalogEntry {
  const entry = PLAN_CATALOG[planId as PlanId];
  if (!entry) {
    throw new BadRequestException(`Unknown planId: ${planId}`);
  }
  return entry;
}

export function getMaterialsForPlan(planId: PlanId): readonly MaterialType[] {
  return resolvePlanById(planId).entitlements;
}
```

### Kit Interfaces (`kit.interfaces.ts`)

```typescript
export type KitStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type MaterialStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface MaterialRecord {
  status: MaterialStatus;
  s3Key: string | null;
  generatedAt: number | null;
  error: string | null;
}

export interface KitRecord {
  kitId: string;
  resumeId: string;
  userId: string;
  planId: PlanId;
  status: KitStatus;
  materials: Record<string, MaterialRecord>;
  createdAt: number;
  updatedAt: number;
}

export interface DeliveryFailureRecord {
  failureId: string;
  kitId: string;
  orderId: string;
  userId: string;
  planId: PlanId;
  failedMaterials: MaterialType[];
  error: string;
  retryCount: number;
  lastRetryAt: number | null;
  createdAt: number;
  resolvedAt: number | null;
  status: 'PENDING' | 'RETRYING' | 'RESOLVED' | 'ABANDONED';
}
```

### Agent Output Interfaces (`agent-output.interfaces.ts`)

```typescript
export interface AtsReportOutput {
  alignmentScore: number;
  keywords: string[];
  strengths: string[];
  attentionPoints: string[];
  recommendations: string[];
}

export interface CoverLetterOutput {
  subject: string;
  body: string;
  tone: string;
}

export interface ApplicationTextsOutput {
  whatsappMessage: string;
  emailSubject: string;
  emailBody: string;
}

export interface InterviewScriptOutput {
  questions: Array<{ question: string; suggestedAnswer: string }>;
  objections: Array<{ objection: string; counterArgument: string }>;
  pitch30s: string;
  pitch60s: string;
}

export interface AgentInput {
  candidateData: Record<string, unknown>;
  jobDescription: string | null;
  companyName: string | null;
  candidateId: string;
}

export interface ValidationResult {
  valid: boolean;
  violations: string[];
}
```

---

## Data Models

### Tabela `kits`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `kitId` (PK) | string | `kit_{random_hex_16}` |
| `resumeId` | string | FK para tabela resumes |
| `userId` | string | Owner (anon_{email} ou userId real) |
| `planId` | string | `CURRICULUM_PRO` \| `APPLICATION_KIT` \| `INTERVIEW_KIT` |
| `status` | string | `PENDING` \| `PROCESSING` \| `COMPLETED` \| `FAILED` |
| `materials` | map | `{ [MaterialType]: MaterialRecord }` |
| `orderId` | string | FK para tabela transactions |
| `createdAt` | number | epoch ms |
| `updatedAt` | number | epoch ms |

**GSIs:**
- `UserIndex` — PK: `userId`, projeção: ALL
- `ResumeIndex` — PK: `resumeId`, projeção: ALL

### Tabela `delivery_failures`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `failureId` (PK) | string | `dlq_{random_hex_16}` |
| `kitId` | string | Kit que falhou |
| `orderId` | string | Transação associada |
| `userId` | string | Owner |
| `planId` | string | Plano |
| `failedMaterials` | list | Array de MaterialType que falharam |
| `error` | string | Mensagem de erro |
| `retryCount` | number | Tentativas (max 3) |
| `lastRetryAt` | number \| null | Último retry |
| `createdAt` | number | epoch ms |
| `resolvedAt` | number \| null | Quando resolvido |
| `status` | string | `PENDING` \| `RETRYING` \| `RESOLVED` \| `ABANDONED` |

### Extensão da tabela `transactions`

Campos adicionais (opcionais, retrocompatíveis):

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `planId` | string \| undefined | Plano adquirido |
| `kitId` | string \| undefined | Kit gerado |
| `upgradeFromPlanId` | string \| undefined | Plano anterior (upgrade) |

---

## Máquina de Estados

### Diagrama de Transições — Kit

```mermaid
stateDiagram-v2
    [*] --> PENDING: Kit criado
    PENDING --> PROCESSING: Geração iniciada
    PROCESSING --> COMPLETED: Todos materiais COMPLETED
    PROCESSING --> FAILED: ≥1 material FAILED + nenhum PROCESSING
    FAILED --> PROCESSING: Re-execução solicitada
```

### Diagrama de Transições — Material

```mermaid
stateDiagram-v2
    [*] --> PENDING: Material inicializado
    PENDING --> PROCESSING: Geração individual inicia
    PROCESSING --> COMPLETED: Sucesso + s3Key salva
    PROCESSING --> FAILED: Falha após retries
    FAILED --> PENDING: Retry solicitado (limpa error)
```

### Transições Válidas (KitStateMachineService)

```typescript
const VALID_KIT_TRANSITIONS: Record<KitStatus, KitStatus[]> = {
  PENDING: ['PROCESSING'],
  PROCESSING: ['COMPLETED', 'FAILED'],
  FAILED: ['PROCESSING'],
  COMPLETED: [],
};

const VALID_MATERIAL_TRANSITIONS: Record<MaterialStatus, MaterialStatus[]> = {
  PENDING: ['PROCESSING'],
  PROCESSING: ['COMPLETED', 'FAILED'],
  FAILED: ['PENDING'],
  COMPLETED: [],
};
```

Transições inválidas lançam `BadRequestException`. Todas as transições usam `ConditionExpression` no DynamoDB para garantir atomicidade.

---

## Arquitetura de Agentes de IA (AI Agent Architecture)

### Pipeline de Geração

```mermaid
sequenceDiagram
    participant KE as KitEngine
    participant Agent as AI Agent
    participant AG as AiGateway
    participant AHV as AntiHallucinationValidator
    participant S3 as S3Service
    participant DB as DynamoDB

    KE->>DB: material.status = PROCESSING
    KE->>Agent: generate(input)
    Agent->>AG: generateJsonFromPrompt(system, user, { operation })
    AG-->>Agent: { parsed, rawText }
    Agent->>AHV: validate(output, candidateData, materialType)
    alt Validação OK
        AHV-->>Agent: { valid: true }
        Agent-->>KE: output JSON
        KE->>S3: uploadBufferWithKey(JSON, s3Key)
        KE->>DB: material.status = COMPLETED, s3Key, generatedAt
    else Validação Falha
        AHV-->>Agent: { valid: false, violations }
        Agent-->>KE: throw ValidationError
        KE->>DB: material.status = FAILED, error = violations
    end
```

### Mapeamento Agente → MaterialType → Operation

| Agente | Materiais | Operation Type |
|--------|-----------|---------------|
| ExtractionAgent (existente) | — (dados de entrada) | `extract` |
| OptimizationAgent (existente) | OPTIMIZED_RESUME, ADAPTED_RESUME, ATS_TEMPLATES, PDF, DOCX | `optimize` |
| AtsReportAgent | COMPATIBILITY_REPORT | `analysis` |
| CoverLetterAgent | COVER_LETTER | `optimize` |
| ApplicationTextsAgent | WHATSAPP_MESSAGE, EMAIL_TEXT | `optimize` |
| InterviewScriptAgent | INTERVIEW_QUESTIONS, SUGGESTED_ANSWERS, OBJECTIONS, PERSONAL_PITCH_30S, PERSONAL_PITCH_60S | `optimize` |

### Anti-Hallucination Validator

O validador recebe:
1. Output JSON do agente
2. Dados estruturados originais do candidato (saída do ExtractionAgent)
3. Tipo de material sendo validado

**Regras de validação:**
- Empresas mencionadas devem existir em `candidateData.experience[].company`
- Cargos mencionados devem existir em `candidateData.experience[].role`
- Instituições devem existir em `candidateData.education[].institution`
- Certificações devem existir em `candidateData.certifications[].name`
- Competências técnicas devem ser rastreáveis a `skills`, `experience` ou `projects`

**Exceção:** Conteúdo genérico de orientação ("recomendo que...", "considere mencionar...") não é considerado alucinação.

---

## Kit Engine — Orquestração

### Fluxo de Geração Parcial

```typescript
async generateKit(kitId: string): Promise<void> {
  const kit = await this.getKit(kitId);
  const materials = getMaterialsForPlan(kit.planId);
  
  // Agrupa materiais por agente para execução paralela
  const tasks = this.buildGenerationTasks(materials, kit);
  
  // Executa em paralelo — falha individual não aborta o Kit
  const results = await Promise.allSettled(
    tasks.map(task => this.executeMaterialGeneration(task))
  );
  
  // Reavalia status do Kit
  await this.stateMachine.reevaluateKitStatus(kitId);
}
```

### Agrupamento de Materiais por Execução

| Grupo | Materiais | Dependências |
|-------|-----------|--------------|
| 1 — Otimização Base | OPTIMIZED_RESUME, ATS_TEMPLATES, PDF, DOCX | Dados extraídos |
| 2 — Adaptação para Vaga | ADAPTED_RESUME, COMPATIBILITY_REPORT | Dados extraídos + vaga |
| 3 — Textos de Aplicação | WHATSAPP_MESSAGE, EMAIL_TEXT, COVER_LETTER | Dados extraídos + vaga |
| 4 — Entrevista | INTERVIEW_QUESTIONS, SUGGESTED_ANSWERS, OBJECTIONS, PERSONAL_PITCH_30S, PERSONAL_PITCH_60S | Dados extraídos + vaga |

Grupos 1-4 executam em paralelo via `Promise.allSettled`. Dentro de cada grupo, o agente responsável gera todos os materiais em uma única chamada ao Gemini.

### Upgrade — Geração Incremental

Quando um upgrade é processado, o KitEngine:
1. Identifica materiais já existentes no Kit anterior (status COMPLETED)
2. Copia referências S3 dos materiais reaproveitados para o novo Kit
3. Gera apenas os materiais adicionais do novo plano

---

## Integração com Billing

### Fluxo de Checkout Multi-Plano

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BC as BillingController
    participant BS as BillingService
    participant PC as PlanCatalog
    participant DB as DynamoDB
    participant MP as MercadoPago/Stripe

    FE->>BC: POST /billing/public-checkout { planId, resumeId, ... }
    BC->>BS: createCheckout(params)
    BS->>PC: resolvePlanById(planId)
    BS->>DB: Query kits (resumeId + planId) - bloqueio duplicata
    alt Kit COMPLETED existe para mesmo plano
        BS-->>FE: 400 "Plano já adquirido"
    else Kit com plano inferior existe (upgrade)
        BS->>PC: calcUpgradePrice(currentPlan, newPlan)
        BS->>MP: create preference (preço = diferença)
        BS->>DB: transaction.upgradeFromPlanId = currentPlan
    else Novo checkout
        BS->>MP: create preference (preço full)
    end
    MP-->>BS: initPoint + preferenceId
    BS->>DB: persist transaction
    BS-->>FE: { initPoint, orderId }
```

### Webhook → Entrega

```mermaid
sequenceDiagram
    participant MP as Provider (MP/Stripe)
    participant BC as BillingController
    participant BS as BillingService
    participant DS as DeliveryService
    participant KE as KitEngine
    participant SM as StateMachine
    participant S3 as S3Service
    participant MAIL as MailService
    participant DB as DynamoDB

    MP->>BC: webhook (payment approved)
    BC->>BS: handleWebhookNotification()
    BS->>DB: Check idempotência (mpPaymentId exists?)
    alt Duplicata
        BS-->>MP: { received: true, duplicate: true }
    else Novo pagamento
        BS->>DB: status = PROCESSING (ConditionExpression)
        BS->>DS: dispatchKitDelivery(order)
        DS->>DB: Create Kit (status: PENDING)
        DS->>KE: generateKit(kitId)
        KE->>SM: kit.status = PROCESSING
        KE->>KE: parallel generation (Promise.allSettled)
        KE->>S3: upload materials
        KE->>SM: reevaluate kit status
        alt Todos COMPLETED
            SM->>DB: kit.status = COMPLETED
            DS->>MAIL: sendKitDeliveryEmail()
            DS->>DB: transaction.status = APPROVED_CREDITED
        else Falha parcial/total
            SM->>DB: kit.status = FAILED
            DS->>DB: create delivery_failure (DLQ)
            DS->>DB: transaction.status = DELIVERY_FAILED
        end
    end
```

### Cálculo de Upgrade

```typescript
function calculateUpgradePrice(
  currentPlanId: PlanId,
  targetPlanId: PlanId,
): number {
  const current = resolvePlanById(currentPlanId);
  const target = resolvePlanById(targetPlanId);
  
  if (target.priceInCents <= current.priceInCents) {
    throw new BadRequestException('Target plan must be superior');
  }
  
  return target.priceInCents - current.priceInCents;
}
```

| Upgrade | Cálculo | Valor |
|---------|---------|-------|
| CURRICULUM_PRO → APPLICATION_KIT | 3700 - 1900 | 1800 centavos |
| CURRICULUM_PRO → INTERVIEW_KIT | 6700 - 1900 | 4800 centavos |
| APPLICATION_KIT → INTERVIEW_KIT | 6700 - 3700 | 3000 centavos |

---

## Contratos de API

### Novos Endpoints

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/kits/:kitId` | Status do Kit + materiais | publicEditToken / userId |
| GET | `/kits/:kitId/materials/:materialType/download` | Presigned URL do material | publicEditToken / userId |
| POST | `/kits/:kitId/materials/:materialType/retry` | Re-executa material FAILED | publicEditToken / userId |
| POST | `/admin/delivery-failures/:failureId/retry` | Retry via DLQ | AdminAuthGuard |
| GET | `/admin/delivery-failures` | Lista DLQ | AdminAuthGuard |

### Endpoint de Download — Presigned URL

```typescript
// GET /kits/:kitId/materials/:materialType/download
interface DownloadResponse {
  downloadUrl: string;
  expiresIn: number; // seconds
  materialType: MaterialType;
  filename: string;
}
```

- Gera presigned URL com expiração de `KIT_PRESIGNED_URL_EXPIRY_SECONDS` (default 3600)
- Valida ownership (publicEditToken ou userId)
- Retorna 404 se material não existe ou status ≠ COMPLETED
- Nunca expõe s3Key ao cliente

### Checkout Atualizado

```typescript
// POST /billing/public-checkout — campo adicional
interface CheckoutRequestDto {
  // ... campos existentes ...
  planId?: PlanId; // opcional, default 'CURRICULUM_PRO'
}
```

---

## Cron Job — Recuperação de Pagamentos Stuck

```typescript
@Cron(CronExpression.EVERY_MINUTE)  // executa a cada 15 min via lógica interna
async recoverStuckPayments(): Promise<void> {
  // 1. Scan transações com status=PROCESSING e updatedAt < (now - 10min)
  // 2. Limita a 5 registros por execução
  // 3. Para cada transação:
  //    - Se Kit não existe → cria Kit + inicia geração
  //    - Se Kit FAILED → cria DLQ entry + retry materiais falhos
  //    - Se Kit COMPLETED mas email não enviado → reenvia email
  // 4. Log: DELIVERY_RECOVERY_ATTEMPTED
}
```

---

## Error Handling

### Estratégia por Camada

| Camada | Estratégia | Implementação |
|--------|-----------|---------------|
| AI Agent | Retry via AiGateway (8 tentativas, rotação de chaves) | Já implementado no AiGatewayService |
| Material Generation | Falha individual não aborta Kit | Promise.allSettled |
| State Transitions | Atomicidade via ConditionExpression | Rejeição de race conditions |
| Webhook | Idempotência por mpPaymentId/stripePaymentIntentId | Check before process |
| Delivery | DLQ com retry automático (max 3) | delivery_failures table |
| Stuck Payments | Cron job a cada 15min | @nestjs/schedule |

### Códigos de Erro

| Cenário | HTTP | Mensagem |
|---------|------|----------|
| planId desconhecido | 400 | `Unknown planId: {id}` |
| Plano já adquirido (mesmo resumeId) | 400 | `Plan already acquired for this resume` |
| Material não é FAILED (retry) | 400 | `Material must be in FAILED status to retry` |
| Transição inválida | 400 | `Invalid transition: {from} → {to}` |
| Material não existe ou não COMPLETED (download) | 404 | `Material not found or not ready` |
| Não é owner do Kit | 403 | `Access denied` |
| AI exauriu tentativas | 503 | Delegado ao AiGatewayService |

### Formato S3 Keys

```
kits/{kitId}/{materialType}.json     — materiais textuais (JSON)
kits/{kitId}/{materialType}.pdf      — PDF renderizado
kits/{kitId}/{materialType}.docx     — DOCX gerado
```

---

## Testing Strategy

### Abordagem Dual

**Testes Unitários (example-based):**
- Transições de estado válidas/inválidas
- Cálculos de upgrade pricing
- Validação de ownership
- Idempotência de webhook
- Bloqueio de duplicatas
- Edge cases: planId inexistente, material sem status FAILED no retry

**Testes de Propriedade (property-based):**
- Biblioteca: `fast-check` (já disponível no ecossistema NestJS/Jest)
- Mínimo 100 iterações por propriedade
- Foco em: catálogo de planos, máquina de estados, validação anti-alucinação, cálculos de preço

**Testes de Integração:**
- Fluxo completo checkout → webhook → geração → entrega (com mocks de AI e S3)
- Retrocompatibilidade com transações legadas
- Cron job de recuperação



---

## Correctness Properties

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas de um sistema — essencialmente, uma declaração formal sobre o que o sistema deve fazer. Propriedades servem como ponte entre especificações legíveis por humanos e garantias de correção verificáveis por máquina.*

### Property 1: Rejeição de planId Inválido

*Para qualquer* string que não seja um PlanId válido (`CURRICULUM_PRO`, `APPLICATION_KIT`, `INTERVIEW_KIT`), `resolvePlanById` deve lançar `BadRequestException`.

**Validates: Requirements 1.6, 11.6**

### Property 2: Herança Cumulativa de Entitlements

*Para qualquer* par de planos (inferior, superior) na hierarquia `CURRICULUM_PRO < APPLICATION_KIT < INTERVIEW_KIT`, todos os entitlements do plano inferior devem ser um subconjunto dos entitlements do plano superior.

**Validates: Requirements 2.3**

### Property 3: Correção de getMaterialsForPlan

*Para qualquer* PlanId válido, `getMaterialsForPlan(planId)` deve retornar exatamente o array de MaterialType definido em `PLAN_CATALOG[planId].entitlements` — sem elementos extras e sem elementos faltantes.

**Validates: Requirements 2.2, 2.4**

### Property 4: Inicialização de Materiais do Kit

*Para qualquer* PlanId válido, ao criar um Kit com esse plano, o mapa `materials` deve conter exatamente as chaves correspondentes aos entitlements do plano, cada uma com `{ status: 'PENDING', s3Key: null, generatedAt: null, error: null }`.

**Validates: Requirements 3.7**

### Property 5: Transições de Estado Válidas e Inválidas

*Para qualquer* par (statusAtual, statusAlvo) aplicado tanto a KitStatus quanto a MaterialStatus: se o par está no mapa de transições válidas, a transição deve ser aceita; se o par NÃO está no mapa de transições válidas, a transição deve lançar `BadRequestException`.

**Validates: Requirements 4.1, 4.4, 4.7, 4.8**

### Property 6: Derivação de Status do Kit a partir dos Materiais

*Para qualquer* Kit com um conjunto de materiais em estados arbitrários: se todos os materiais estão `COMPLETED`, o status do Kit deve ser `COMPLETED`; se pelo menos um material está `FAILED` e nenhum está `PROCESSING`, o status do Kit deve ser `FAILED`; se pelo menos um material está `PROCESSING`, o Kit permanece em `PROCESSING`.

**Validates: Requirements 4.2, 4.3**

### Property 7: Validação Anti-Alucinação

*Para qualquer* output de agente contendo menções a empresas, cargos, instituições ou certificações: se qualquer entidade mencionada NÃO existir nos dados originais do candidato, o validador deve retornar `{ valid: false, violations: [...] }` listando as entidades alucinadas. Conteúdo genérico de orientação (sem nomes próprios) deve ser aceito sem violações.

**Validates: Requirements 9.2, 9.3, 9.4, 9.6**

### Property 8: Cálculo de Preço de Upgrade

*Para qualquer* par de planos (planAtual, planAlvo) onde `planAlvo.priceInCents > planAtual.priceInCents`, o preço de upgrade deve ser exatamente `planAlvo.priceInCents - planAtual.priceInCents`.

**Validates: Requirements 14.1, 14.3, 14.4, 14.5**

### Property 9: Delta de Materiais no Upgrade

*Para qualquer* upgrade de um plano inferior para um plano superior, os materiais a serem gerados devem ser exatamente o conjunto diferença: `entitlements(planAlvo) - entitlements(planAtual)`.

**Validates: Requirements 14.6**

### Property 10: Idempotência de Webhook

*Para qualquer* transação que já possua status `APPROVED_CREDITED` ou `PROCESSING`, processar o mesmo webhook novamente deve retornar `{ received: true, credited: false, duplicate: true }` sem alterar o estado da transação ou iniciar nova entrega.

**Validates: Requirements 12.1, 12.2**

### Property 11: Bloqueio de Plano Duplicado

*Para qualquer* combinação (userId, resumeId, planId) onde já existe um Kit com status `COMPLETED`, uma nova requisição de checkout com o mesmo planId e resumeId deve ser rejeitada com `BadRequestException`. Checkout para planId superior deve ser permitido.

**Validates: Requirements 13.1, 13.2, 13.3**

### Property 12: Isolamento de Falha de Material

*Para qualquer* Kit com N materiais onde 1 ≤ K < N materiais falham durante geração, os N-K materiais restantes devem atingir status `COMPLETED` independentemente das falhas dos outros.

**Validates: Requirements 10.7**

### Property 13: Formato de Chave S3

*Para qualquer* kitId e materialType, a chave S3 gerada deve corresponder ao padrão `kits/{kitId}/{materialType}.{ext}` onde `ext` é determinado pelo tipo do material.

**Validates: Requirements 15.4**

### Property 14: Guarda de Retry para Materiais Não-FAILED

*Para qualquer* material com status diferente de `FAILED` (ou seja, `PENDING`, `PROCESSING` ou `COMPLETED`), uma requisição de retry deve ser rejeitada com `BadRequestException`.

**Validates: Requirements 19.3**

### Property 15: Threshold de Abandono da DLQ

*Para qualquer* registro de `delivery_failures` com `retryCount >= 3`, a próxima tentativa de retry que falhar deve transicionar o status para `ABANDONED` e emitir log de nível `error`.

**Validates: Requirements 17.5**

---

## Configuração de Testes de Propriedade

- **Biblioteca:** `fast-check` (TypeScript, integração nativa com Jest)
- **Iterações mínimas:** 100 por propriedade
- **Tag format:** `Feature: sprint-3.0-a-kit-backend, Property {N}: {título}`
- Cada propriedade acima será implementada como um único teste `fast-check`
- Generators customizados para: PlanId, MaterialType, KitStatus, MaterialStatus, candidate data, agent outputs
