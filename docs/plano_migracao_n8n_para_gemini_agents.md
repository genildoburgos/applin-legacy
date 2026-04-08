# Plano de Migração: n8n (Obsoleto) → Agents Gemini dentro da API

**Status:** Planejamento técnico (primeiro passo da implementação)
**Data:** 2026-04-07
**Escopo deste documento:** mapear onde o n8n está no repositório e definir uma estratégia detalhada para substituir os fluxos por Agents Gemini executando dentro do NestJS.

---

## 1) Objetivo

Substituir a orquestração via n8n por execução interna na API, preservando os casos de uso principais já definidos no projeto:

1. **Extractor Agent**: dado um PDF de currículo, extrair dados estruturados em JSON (schema ATS).
2. **Optimizer Agent**: dado o JSON base + descrição da vaga, melhorar o currículo para ATS sem inventar fatos.

O n8n passa a ser considerado **legado/obsoleto**, com documentação preservada para referência histórica.

---

## 2) Estado atual do repositório (inventário completo de acoplamentos n8n)

## 2.1 Pontos de runtime (API) com dependência explícita de n8n

### Orquestração n8n
- `api/src/core/orchestration/n8n-orchestration.service.ts`
  - `triggerExtract(...)`
  - `triggerOptimize(...)`
  - `triggerGeneratePdf(...)`
  - usa envs: `N8N_WORKFLOW_EXTRACT_URL`, `N8N_WORKFLOW_OPTIMIZE_URL`, `N8N_WORKFLOW_GENERATE_PDF_URL`, `N8N_TRIGGER_TOKEN`
- `api/src/core/orchestration/n8n-orchestration.module.ts`

### Registro/estado de execução de workflow
- `api/src/core/workflow-executions/workflow-executions.service.ts`
  - cria tracking (`create`), processa callback (`upsertFromCallback`), busca por `n8nExecutionId`
- `api/src/core/workflow-executions/workflow-executions.controller.ts`
  - endpoint de callback: `POST /workflow-executions/callback`
  - valida token: `N8N_CALLBACK_TOKEN`
- `api/src/core/workflow-executions/workflow-executions.module.ts`
- `api/src/core/workflow-executions/entities/workflow-execution.entity.ts`
  - campo `n8nExecutionId`
- `api/src/core/workflow-executions/dto/create-workflow-execution.dto.ts`
  - campo `n8nExecutionId`
- `api/src/core/workflow-executions/dto/workflow-callback.dto.ts`
  - aliases `n8n_execution_id`, `workflow_id`, `pdf_url`, `resume_id`

### Controllers que ainda disparam n8n
- `api/src/core/candidate-profiles/candidate-profiles.controller.ts`
  - fluxo de upload contém trechos comentados de `workflowExecutionsService.create(...)` e `n8nOrchestrationService.triggerExtract(...)`
- `api/src/core/resumes/resumes.controller.ts`
  - `POST /resumes/generate` ainda cria execução e dispara `triggerOptimize/triggerGeneratePdf`

### Módulos com wiring n8n/workflow
- `api/src/core/candidate-profiles/candidate-profiles.module.ts`
- `api/src/core/resumes/resumes.module.ts`
- `api/src/core/dashboard/dashboard.module.ts`
- `api/src/app.module.ts`
- `api/src/core/dashboard/dashboard.service.ts`
  - retorna `workflowExecutions`

## 2.2 Infra acoplada ao n8n/workflow

- `infra/terraform/dynamodb.tf`
  - tabela `workflow_executions` e GSI `N8nExecutionIndex`
- `infra/terraform/variables.tf`
  - `table_workflow_executions`, `workflow_execution_ttl_days`, `n8n_workflow_*`
- `infra/terraform/outputs.tf`
  - outputs da tabela de workflow e URLs n8n
- `infra/terraform/terraform.dev.tfvars`
  - valores de `table_workflow_executions`, `workflow_execution_ttl_days`

## 2.3 Documentação fonte de verdade para os dois agents

- `docs/n8n_prompts.md` (prompts dos dois agents)
- `docs/n8n_payloads.md` (contratos de input/output)
- `docs/arquitetura_cv_ats_mvp.md` (fluxos antigos com n8n)

---

## 3) Estado atual do módulo de IA (base inicial para migração)

- `api/src/ai/ai.module.ts` existe e exporta `AiService`.
- `api/src/ai/ai.service.ts` já instancia `GoogleGenerativeAI` com `GEMINI_API_KEY`.
- O serviço contém apenas código comentado de exemplo e **ainda não expõe métodos de domínio** (`extractCvData`, `optimizeResume`, etc.).
- `AiModule` **não está ligado** no `AppModule`.
- `api/package.json` atualmente **não lista** `@google/generative-ai` nas dependências (deve ser validado/adicionado no passo de implementação).

**Conclusão:** já existe um ponto de partida técnico, mas ele precisa virar uma camada de aplicação real para os dois agents.

---

## 4) Proposta de arquitetura (Gemini in-process)

Substituir a orquestração externa por uma camada interna de agents:

1. **ExtractionAgentService** (Gemini)
   - Entrada: conteúdo textual extraído do PDF.
   - Saída: `resume_data` no schema ATS.

2. **OptimizationAgentService** (Gemini)
   - Entrada: `resume_data` + `job_description`.
   - Saída: `resume_data` otimizado para ATS (sem inventar fatos).

3. **AiGatewayService** (facade comum)
   - encapsula chamada ao Gemini, retries, timeout, parse JSON robusto, validação de schema.

4. **PdfTextExtractorService** (interno)
   - extrai texto do PDF localmente (ou via serviço interno).
   - remove dependência do workflow de extração do n8n.

5. **ResumeGenerationOrchestratorService** (novo serviço de domínio)
   - coordena upload, extração, otimização e persistência.
   - substitui o “workflow mental” antes executado no n8n.

---

## 5) Mapeamento funcional n8n → Gemini Agent

### Workflow 1 (n8n): Extração e análise de PDF
**Hoje:** `candidate-profiles.controller` + trigger n8n (comentado) + callback.
**Novo:**
- Após upload em S3, baixar/ler o PDF e extrair texto.
- Enviar texto ao `ExtractionAgentService` usando prompt do `docs/n8n_prompts.md`.
- Persistir resultado em `candidate_profiles.masterData`.

### Workflow 2 (n8n): Otimização ATS
**Hoje:** `resumes.controller` cria workflow + trigger n8n + callback.
**Novo:**
- `POST /resumes/generate` usa `OptimizationAgentService` diretamente.
- Persistir o resultado em `resumes.data`.

### Workflow 3 (n8n): Geração de PDF
**Decisão recomendada para Fase 1:**
- manter fora da migração inicial de agents (foco apenas nos 2 agents citados);
- ou gerar “draft JSON only” na primeira entrega.

---

## 6) Contratos internos propostos (substituindo payloads n8n)

## 6.1 `ExtractCvInput`
- `candidateId: string`
- `sourcePdfKey: string`
- `languageHint?: string`

## 6.2 `ExtractCvOutput`
- `resumeData: Record<string, unknown>` (schema ATS)
- `warnings: string[]`
- `model: string`

## 6.3 `OptimizeResumeInput`
- `candidateId: string`
- `resumeData: Record<string, unknown>`
- `jobDescription: string`

## 6.4 `OptimizeResumeOutput`
- `resumeData: Record<string, unknown>`
- `changesSummary?: string[]`
- `model: string`

---

## 7) Plano de implementação por fases

## Fase 0 — Preparação (sem quebra)
1. Ligar `AiModule` no `AppModule`.
2. Garantir dependência `@google/generative-ai` em `package.json`.
3. Definir envs Gemini:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL_EXTRACT` (ex.: `gemini-1.5-flash`)
   - `GEMINI_MODEL_OPTIMIZE` (ex.: `gemini-1.5-flash`)
4. Criar DTOs e tipos internos para os dois agents.

## Fase 1 — Extractor Agent dentro da API
1. Implementar `ExtractionAgentService` com prompt de `docs/n8n_prompts.md` (seção extractor).
2. Implementar parse robusto de resposta JSON + validação de schema mínimo.
3. Integrar em `candidate-profiles.controller` no upload:
   - manter comentário de legado indicando o que n8n fazia.
4. Persistir `masterData` no profile.

## Fase 2 — Optimizer Agent dentro da API
1. Implementar `OptimizationAgentService` com prompt de `docs/n8n_prompts.md` (seção optimizer).
2. Integrar em `resumes.controller` (`POST /resumes/generate`).
3. Persistir resultado no `resumes`.

## Fase 3 — Desacoplamento do n8n (runtime)
1. Remover imports/injeções de `N8nOrchestrationService` e `WorkflowExecutionsService` de controllers e módulos de negócio.
2. Remover `WorkflowExecutionsModule` do `AppModule` e dashboard.
3. Marcar endpoints `/workflow-executions/*` como legado (ou remover em fase final).

## Fase 4 — Infra e limpeza
1. Remover tabela/variáveis Terraform de workflow/n8n, se não houver mais uso operacional.
2. Atualizar docs arquiteturais para “Gemini in-process”.
3. Manter `docs/n8n_*.md` como legado histórico.

---

## 8) Estratégia de transição segura (feature flags)

Implementar com flags para evitar corte brusco:
- `AI_USE_GEMINI_EXTRACT=true|false`
- `AI_USE_GEMINI_OPTIMIZE=true|false`
- `AI_ENABLE_LEGACY_N8N=false|true`

Com isso, cada fluxo pode ser ativado gradualmente por ambiente.

---

## 9) Riscos e mitigação

1. **Resposta fora de formato JSON**
   - parse robusto + fallback + logs estruturados.
2. **Latência/custo do Gemini**
   - cache por `candidateId` + idempotência por hash de input.
3. **Alucinação de dados**
   - prompts restritivos + validação de consistência + auditoria de mudanças.
4. **Quebra de compatibilidade de API**
   - manter shape de resposta dos endpoints existentes no MVP inicial.

---

## 10) Critérios de aceite por fluxo

## Upload + extração
- dado PDF válido, `masterData` deve ser persistido sem callback n8n.
- nenhuma dependência de `N8N_WORKFLOW_EXTRACT_URL`.

## Geração/otimização
- `POST /resumes/generate` deve criar/atualizar resume com dados otimizados.
- nenhuma dependência de `N8N_WORKFLOW_OPTIMIZE_URL`.

## Observabilidade
- logs com `candidateId`, `operation` (`extract|optimize`), `durationMs`, `model`, `status`.

---

## 11) Backlog técnico sugerido (ordem recomendada)

1. **Criar `AiGatewayService`** (cliente Gemini + retry + timeout + parse).
2. **Criar `ExtractionAgentService`** com prompt atual do n8n.
3. **Criar `OptimizationAgentService`** com prompt atual do n8n.
4. **Integrar no `candidate-profiles.controller`** (upload).
5. **Integrar no `resumes.controller`** (`generate`).
6. **Adicionar testes unitários de parser e validação de schema**.
7. **Adicionar testes de integração para upload/generate**.
8. **Desativar workflow-executions no dashboard**.
9. **Limpar módulos de orquestração n8n do runtime**.

---

## 12) Comentários de legado a manter no código

Nos pontos onde hoje há chamada (ou comentário) de n8n, manter comentário curto padrão:

> "Fluxo legado: este ponto antes registrava `workflow_executions` e disparava webhook n8n para processamento assíncrono. Substituído por Agent Gemini in-process."

Locais prioritários:
- `api/src/core/candidate-profiles/candidate-profiles.controller.ts`
- `api/src/core/resumes/resumes.controller.ts`

---

## 13) Resultado esperado após migração

- API autossuficiente para extração e otimização ATS via Gemini.
- n8n sem papel operacional no runtime.
- documentação legada preservada para contexto histórico.
- menor acoplamento, menor complexidade de callback e debugging.

---

## 14) Próximo passo imediato (implementação)

**Primeiro PR recomendado:**
1. ativar `AiModule` no `AppModule`;
2. implementar `AiGatewayService` + `ExtractionAgentService`;
3. integrar extração no upload de `candidate-profile`;
4. manter comentário de legado onde n8n era chamado.

Esse PR já entrega valor funcional sem quebrar o restante do sistema.
