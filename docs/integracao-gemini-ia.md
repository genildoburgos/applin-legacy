# Integração Gemini IA e Arquitetura do Gateway

Este documento descreve como o Applin interage com o Google Gemini. O foco do produto é extrair dados brutos de currículos legados, otimizá-los para sistemas de recrutamento robóticos (ATS) e analisar o alinhamento com a vaga-alvo.

---

## 1. Módulo de IA (`AiModule`)

O módulo de IA (`apps/api/src/infrastructure/ai/ai.module.ts`) exporta quatro serviços:

| Serviço | Responsabilidade | Modelo Padrão |
|---------|-----------------|---------------|
| `AiGatewayService` | Orquestração, rotação de chaves, fallback de modelos | — |
| `ExtractionAgentService` | Extrai currículo bruto → JSON ATS estruturado | `gemini-2.5-flash-lite` |
| `OptimizationAgentService` | Otimiza currículo para a vaga específica | `gemini-2.5-flash` |
| `AnalysisAgentService` | Analisa alinhamento currículo × vaga, gera score e melhorias | `gemini-2.5-flash` |

---

## 2. O Gateway de Resiliência (`AiGatewayService`)

Para lidar com os rigorosos limites de quota ("Rate Limits") e erros da API do Gemini, implementamos um Gateway de Inteligência Artificial nativo dentro do backend NestJS.

### Configuração de Chaves
O sistema aceita um array de chaves via `GEMINI_API_KEYS` (separadas por vírgula) ou uma única chave via `GEMINI_API_KEY`. Se nenhuma estiver configurada, o serviço lança `ServiceUnavailableException`.

### Parâmetros de Resiliência

| Parâmetro | Valor Padrão | Descrição |
|-----------|-------------|-----------|
| `maxAttemptsTotal` | **8** | Máximo de tentativas totais por request |
| `maxKeysPerRequest` | **3** | Máximo de chaves diferentes tentadas por request |
| `maxLatencyMs` | **20.000ms** (20s) | Budget total de latência — aborta se ultrapassar |
| `JSON_GENERATION_TIMEOUT_MS` | **120.000ms** (2min) | Timeout individual por chamada ao Gemini |
| `forbiddenKeyCooldownMs` | **300.000ms** (5min) | Cooldown para chaves com erro 403 |
| `rateLimitCooldownMs` | **60.000ms** (1min) | Cooldown para chaves com erro 429 |

### Rotação e Bloqueio de Chaves (Cooldown)
Quando ocorre um erro na geração, o Gateway classifica o problema e aplica penalidades na chave específica:
*   **Erro 429 (Rate Limit / Quota Exceeded):** A chave sofre **Cooldown de Rate Limit** (60 segundos padrão, ou o tempo extraído do header `retryDelay` da resposta). O sistema tenta imediatamente gerar com a próxima chave disponível.
*   **Erro 403 (Forbidden / API Key Disabled):** A chave sofre **Cooldown de Punição Severa** (5 minutos). A chave é isolada e o sistema avança para a próxima.
*   **Modelo não encontrado (404):** Não faz retry com a mesma chave no mesmo modelo — avança para o próximo modelo na hierarquia.
*   **Budget de Latência Atingido:** Se o tempo total da request exceder 20s, o Gateway aborta todas as tentativas restantes e retorna erro ao cliente.

### Fallback Hierárquico de Modelos
Se o modelo primário falhar, o Gateway percorre uma escada de degradação construída dinamicamente:

```
[Modelo da operação] → AI_MODEL_PRIMARY → AI_MODEL_MEDIUM → AI_MODEL_LIGHT
```

Para a operação `optimize`:
1. `GEMINI_MODEL_OPTIMIZE` (padrão: `gemini-2.5-flash`)
2. `AI_MODEL_PRIMARY` (padrão: `gemini-2.5-flash`)
3. `AI_MODEL_MEDIUM` (padrão: `gemini-2.5-flash-lite`)
4. `AI_MODEL_LIGHT` (padrão: `gemini-2.5-flash-lite`)

Para a operação `extract`:
1. `GEMINI_MODEL_EXTRACT` (padrão: `gemini-2.5-flash-lite`)
2. `AI_MODEL_PRIMARY` → `AI_MODEL_MEDIUM` → `AI_MODEL_LIGHT`

Modelos duplicados são automaticamente filtrados (deduplicação).

### Diagnóstico de Inicialização
Quando a flag `AI_DIAGNOSTIC_ON_STARTUP=true` está ativada no `.env`, o serviço executa `runAccessDiagnostics('optimize')` no boot:
1.  **`checkModelsList`:** Chama `listModels` em cada chave para validar acesso.
2.  **`checkGenerateProbe`:** Simula uma geração básica para verificar se a chave consegue operar.
3.  **Resultado:** Reporta status `ok` | `degraded` | `down` nos logs de boot com sumário de chaves operacionais.

---

## 3. Agente de Extração (`ExtractionAgentService`)

A extração é a etapa onde o currículo "sujo" (texto extraído de PDF ou DOCX) é estruturado em JSON.

### O Princípio de Ouro da Extração
O motor **NÃO DEVE otimizar nem inventar nada** nesta fase. A regra crítica passada ao Gemini é: *"Extraia informações presentes no texto. Não otimize, não reescreva com marketing e não invente dados."*

### Schema ATS Obrigatório (JSON Plano na Raiz)
A instrução de sistema (`EXTRACTOR_SYSTEM_PROMPT`) bloqueia o uso de Markdown, wrappers (como `{"resume_data": {...}}`) ou explicações. O modelo retorna um JSON plano com as chaves:

```
template_key, lang, name, title, email, phone_e164, phone_display,
location, linkedin_url, github_url, website_url, summary, skills,
experience, education, certifications, projects, languages
```

### Regras Críticas de Integridade
*   Preservar idiomas nativos do documento.
*   Proibido transformar "Projetos" da faculdade em "Experiência Profissional" (são arrays separados no DB).
*   Proibido inferir e inventar datas de conclusão não explícitas no documento original.
*   Proibido criar métricas que não existem.
*   URLs devem começar com `https://` quando válidas.
*   Corrigir apenas problemas de quebra de linha e ordenação causados pela extração do PDF.

### Pós-processamento e Tipagem
Mesmo que a IA entregue um bom JSON, a camada TypeScript faz validações via `normalizeAtsResumeData()`:
1.  Verifica chaves que deveriam ser Arrays (como `skills` e `experience`).
2.  Valida a propriedade `lang`.
3.  Coleta hints de campos ausentes via `collectMissingAtsFieldHints()`.
4.  Normaliza o schema para gravar nos "Shadow Profiles" do DynamoDB.

---

## 4. Agente de Otimização (`OptimizationAgentService`)

O otimizador adapta o currículo estruturado para a vaga-alvo, mantendo fidelidade aos fatos.

### Regras de Otimização
*   Preservar fatos: empresas, datas, certificações, instituições, métricas, links e títulos de projeto.
*   Usar palavras-chave da vaga **apenas quando houver evidência** no currículo base.
*   Reescrever bullets com verbos de ação, objetivos curtos e verificáveis.
*   Summary: máximo 3 frases / 550 caracteres, direto e aderente à vaga.
*   Suporte a idiomas: `pt` (brasileiro), `en` (EUA/UK), `es` (espanhol neutro) — definido por `targetLanguage`.

### Input/Output
```typescript
interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
}

interface OptimizeResumeOutput {
  resumeData: AtsResumeData;
  warnings: string[];
  model: string; // modelo que efetivamente gerou
}
```

---

## 5. Agente de Análise (`AnalysisAgentService`)

Analisa o alinhamento entre o currículo otimizado e a descrição da vaga, identificando melhorias realizadas em relação ao currículo original.

### Output do Agente
```typescript
interface AnalyzeAlignmentOutput {
  alignmentScore: number;       // 0-100 (% de requisitos atendidos)
  improvements: Array<{         // 2-3 melhorias estratégicas feitas
    title: string;
    description: string;
  }>;
  strengths: string[];          // 3-4 pontos fortes (max 15 palavras cada)
  attentionPoints: string[];    // 2-3 lacunas identificadas
  recommendations: string[];   // 2-3 sugestões práticas
}
```

### Fallbacks de Segurança
Se a IA retornar arrays vazios ou inválidos, o agente aplica valores de fallback:
*   `improvements`: "Otimização Estratégica — Adaptamos seu currículo com foco nos requisitos principais da vaga."
*   `strengths`: "Currículo enviado com sucesso"
*   `attentionPoints`: "Revise o currículo antes de enviar"
*   `recommendations`: "Revise o alinhamento com a vaga"

---

## 6. Variáveis de Ambiente

| Variável | Valor Padrão (.env.example) | Descrição |
|----------|----------------------------|-----------|
| `GEMINI_API_KEYS` | — | Array de chaves separadas por vírgula |
| `AI_MODEL_PRIMARY` | `gemini-2.5-flash` | Modelo primário de fallback |
| `AI_MODEL_MEDIUM` | `gemini-2.5-flash-lite` | Modelo intermediário |
| `AI_MODEL_LIGHT` | `gemini-2.5-flash-lite` | Modelo leve (último recurso) |
| `GEMINI_MODEL_EXTRACT` | `gemini-2.5-flash-lite` | Modelo para extração |
| `GEMINI_MODEL_OPTIMIZE` | `gemini-2.5-flash` | Modelo para otimização |
| `GEMINI_MODEL_ANALYSIS` | `gemini-2.5-flash` | Modelo para análise de alinhamento |
| `AI_DIAGNOSTIC_ON_STARTUP` | `false` | Executa diagnóstico no boot |
| `RESUME_GENERATION_DEBUG` | `false` | Habilita logs detalhados de geração |
| `RESUME_MAX_TEXT_LENGTH` | `20000` | Tamanho máximo do texto de entrada |

---

## 7. Monitoramento e Observabilidade

O `AiGatewayService` emite métricas para o `MonitoringService` (injeção opcional):
*   `trackAiGeneration(durationMs)` — Geração bem-sucedida com tempo de resposta.
*   `trackAiGenerationByModel(modelName, durationMs)` — Sucesso por modelo específico.
*   `trackAiError()` — Contador global de erros de IA.
*   `trackAiErrorByModel(modelName)` — Erros por modelo específico.

Logs estruturados em JSON incluem: `candidateId`, `operation`, `durationMs`, `model`, `status`, `attempt`, `keyIndex`, `category` (para erros).
