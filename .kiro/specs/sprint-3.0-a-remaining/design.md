# Design Document — Sprint 3.0-A Remaining: Extração + Telemetria

## Overview

Duas evoluções complementares no backend do Kit: (1) melhorar a qualidade e robustez do agente de extração de currículo, e (2) adicionar telemetria operacional a cada geração de material. Ambas são não-destrutivas e aditivas — mantêm compatibilidade com o fluxo existente.

---

## Architecture

### Componentes Afetados

```
src/infrastructure/ai/extraction-agent/
├── extraction-agent.service.ts    ← Evoluir prompt e output type
├── extraction-agent.service.spec.ts
└── extract-cv.types.ts            ← Evoluir interface de saída

src/core/kits/
├── kit-engine.service.ts          ← Adicionar telemetria wrapper
├── interfaces/
│   ├── kit.interfaces.ts          ← Adicionar campo telemetry ao MaterialRecord
│   └── telemetry.interfaces.ts    ← NOVO: tipos de telemetria
└── kits.controller.ts             ← Endpoint admin de telemetria
```

---

## Parte 1: Evolução do Agente de Extração

### Interface de Saída Evoluída (`extract-cv.types.ts`)

```typescript
export interface PersonalInfo {
  name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  linkedIn: string | null;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  startDate: string | null;   // formato YYYY-MM ou texto original
  endDate: string | null;     // formato YYYY-MM, texto original, ou "Atual"
  description: string | null;
  achievements: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface CertificationEntry {
  name: string;
  issuer: string | null;
  date: string | null;
}

export interface LanguageEntry {
  language: string;
  level: string | null;
}

// --- Insights para o Canvas ---

export type AlertType = 'MISSING_DATA' | 'OUTDATED_INFO' | 'IMPROVEMENT_TIP';

export interface ExtractionAlert {
  type: AlertType;
  message: string; // PT-BR, ex: "E-mail não encontrado no currículo"
}

export interface ExtractionInsights {
  profileSummary: string;        // Resumo do perfil em 2-3 frases humanas
  alerts: ExtractionAlert[];     // Dados incompletos, info desatualizada, dicas
  personalizedMessage: string;   // Mensagem contextual para a checagem do Canvas
}

// --- Output Completo ---

export interface ExtractedCvData {
  personalInfo: PersonalInfo;
  summary: string | null;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  extractionConfidence: number; // 0-100
  insights: ExtractionInsights; // Insights derivados para o Canvas
}
```

### Exemplos de Insights

| Campo | Exemplo |
|-------|---------|
| `profileSummary` | "Profissional de logística com 5 anos de experiência em empresas de transporte, especializado em gestão de frotas e roteirização." |
| `alerts[0]` | `{ type: 'MISSING_DATA', message: 'E-mail não encontrado no currículo' }` |
| `alerts[1]` | `{ type: 'OUTDATED_INFO', message: 'Última experiência terminou há mais de 2 anos' }` |
| `alerts[2]` | `{ type: 'IMPROVEMENT_TIP', message: 'Adicionar conquistas numéricas pode fortalecer seu currículo' }` |
| `personalizedMessage` | "Tudo pronto para preparar seu kit para a área de logística, considerando sua experiência na TransLog e na RapidFrete." |

### Estratégia Single-Shot

O prompt deve gerar extração + insights **em uma única chamada** ao Gemini para evitar latência adicional. O JSON retornado contém ambos os blocos:

```json
{
  "personalInfo": { ... },
  "experience": [ ... ],
  "education": [ ... ],
  "skills": [ ... ],
  "certifications": [ ... ],
  "languages": [ ... ],
  "extractionConfidence": 78,
  "insights": {
    "profileSummary": "...",
    "alerts": [ ... ],
    "personalizedMessage": "..."
  }
}
```

Se `extractionConfidence < 30`, o prompt deve gerar `personalizedMessage` genérica e alerts refletindo os campos ausentes.

### Prompt Strategy

O system prompt deve:
1. Instruir extração literal — sem inferir, deduzir ou inventar
2. Manter nomes próprios exatamente como escritos
3. Separar skills técnicas de soft skills (quando identificável)
4. Retornar `extractionConfidence` baseado na legibilidade e completude dos dados
5. Para conteúdo ilegível/vazio: retornar estrutura com campos vazios e confidence 0

### Compatibilidade

A nova interface `ExtractedCvData` deve ser compatível com:
- `OptimizationAgentService` — que consome os dados para gerar currículo otimizado
- `core/kits/agents/*` — que consomem os dados como `candidateData` para gerar materiais
- `AntiHallucinationValidator` — que usa os dados como ground truth

Se a interface atual for diferente, a migração deve ser gradual: novo campo coexiste com o formato antigo até todos os consumidores migrarem.

---

## Parte 2: Telemetria de Geração

### Interface de Telemetria

```typescript
export interface MaterialTelemetry {
  aiModel: string;          // ex: 'gemini-2.5-flash', 'unknown'
  durationMs: number;       // tempo total da geração
  status: 'COMPLETED' | 'FAILED';
  schemaVersion: number;    // versão do prompt/schema
  timestamp: number;        // epoch ms
  errorCategory?: string;   // 'AI_TIMEOUT' | 'AI_RATE_LIMIT' | 'VALIDATION_FAILED' | 'UNKNOWN'
}
```

### Extensão do MaterialRecord

```typescript
export interface MaterialRecord {
  status: MaterialStatus;
  s3Key: string | null;
  generatedAt: number | null;
  error: string | null;
  telemetry?: MaterialTelemetry; // NOVO — opcional para retrocompatibilidade
}
```

### Wrapper no KitEngine

```typescript
private async executeWithTelemetry(
  kitId: string,
  materialType: MaterialType,
  agentFn: () => Promise<unknown>,
): Promise<void> {
  const startTime = Date.now();
  let aiModel = 'unknown';
  
  try {
    const result = await agentFn();
    aiModel = result?.modelUsed ?? 'unknown';
    const durationMs = Date.now() - startTime;
    
    await this.persistTelemetry(kitId, materialType, {
      aiModel,
      durationMs,
      status: 'COMPLETED',
      schemaVersion: 1,
      timestamp: Date.now(),
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const errorCategory = this.classifyError(error);
    
    await this.persistTelemetry(kitId, materialType, {
      aiModel,
      durationMs,
      status: 'FAILED',
      schemaVersion: 1,
      timestamp: Date.now(),
      errorCategory,
    });
    
    throw error;
  }
}
```

### Classificação de Erros

```typescript
private classifyError(error: unknown): string {
  if (error?.message?.includes('timeout')) return 'AI_TIMEOUT';
  if (error?.message?.includes('rate limit') || error?.message?.includes('429')) return 'AI_RATE_LIMIT';
  if (error?.message?.includes('validation') || error?.message?.includes('hallucination')) return 'VALIDATION_FAILED';
  return 'UNKNOWN';
}
```

### Endpoint Admin de Telemetria

```typescript
// GET /admin/kits/telemetry?from=timestamp&to=timestamp
interface TelemetrySummaryResponse {
  totalGenerations: number;
  successRate: number;         // 0-100%
  avgDurationMs: number;
  byMaterialType: Record<string, {
    count: number;
    avgDurationMs: number;
    successRate: number;
  }>;
  byModel: Record<string, {
    count: number;
    avgDurationMs: number;
    successRate: number;
  }>;
  byErrorCategory: Record<string, number>;
}
```

Implementação: Scan da tabela `kits` com filtro por timestamp, agrega telemetria de todos os materials. Para volume baixo (produto early-stage), scan é aceitável. Se volume crescer, considerar GSI ou tabela dedicada futuramente.

---

## Modelo de AI usado (AiGatewayService)

O `AiGatewayService` já retorna informações sobre qual modelo foi usado. Verificar o tipo de retorno atual:
- Se retorna `{ parsed, rawText, modelUsed }` → usar `modelUsed`
- Se não retorna o modelo → adicionar campo ao retorno do gateway

---

## Validação

```bash
cd apps/api
npm run build   # exit code 0
npm run lint    # exit code 0
npm run test    # exit code 0
```
