# Implementation Plan: Sprint 3.0-A Kit Backend

## Overview

Evolui o backend Applin de um modelo de produto único (currículo otimizado R$19) para um sistema multi-plano baseado em Kits de Carreira. A implementação segue uma abordagem incremental: primeiro os tipos e catálogo (fundação), depois a infraestrutura de estado e persistência, em seguida os agentes de IA, depois a orquestração (KitEngine), integração com billing, endpoints de API, e por fim resiliência (DLQ + cron). O fluxo legado permanece inalterado.

## Tasks

- [ ] 1. Fundação: Catálogo de Planos, Tipos e Interfaces
  - [ ] 1.1 Criar módulo `src/core/kits/` com estrutura de diretórios e `kits.module.ts`
    - Criar diretórios: `catalog/`, `agents/`, `dto/`, `interfaces/`, `test/`
    - Criar `kits.module.ts` vazio (será populado nos próximos passos)
    - _Requirements: 1.1, 1.5_

  - [ ] 1.2 Implementar `src/core/kits/catalog/plan.catalog.ts` com `PLAN_CATALOG`, tipos e funções
    - Definir `PlanId` union type, `MaterialType` enum (14 valores), `PlanCatalogEntry` interface
    - Implementar constante `PLAN_CATALOG` com 3 entradas (CURRICULUM_PRO: 1900, APPLICATION_KIT: 3700, INTERVIEW_KIT: 6700)
    - Implementar `resolvePlanById(planId)` que lança `BadRequestException` para planId desconhecido
    - Implementar `getMaterialsForPlan(planId)` que retorna entitlements do plano
    - Garantir herança cumulativa (APPLICATION_KIT inclui todos de CURRICULUM_PRO, INTERVIEW_KIT inclui todos de APPLICATION_KIT)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 2.4_

  - [ ] 1.3 Implementar `src/core/kits/interfaces/kit.interfaces.ts` com tipos de Kit e Material
    - Definir `KitStatus`, `MaterialStatus` (union literals), `MaterialRecord`, `KitRecord`, `DeliveryFailureRecord`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 17.1_

  - [ ] 1.4 Implementar `src/core/kits/interfaces/agent-output.interfaces.ts` com interfaces de output dos agentes
    - Definir `AtsReportOutput`, `CoverLetterOutput`, `ApplicationTextsOutput`, `InterviewScriptOutput`
    - Definir `AgentInput`, `ValidationResult`
    - _Requirements: 5.2, 6.2, 7.2, 8.2, 9.1_

  - [ ]* 1.5 Write property tests for Plan Catalog (fast-check)
    - **Property 1: Rejeição de planId Inválido** — Para qualquer string não-PlanId, `resolvePlanById` deve lançar BadRequestException
    - **Validates: Requirements 1.6, 11.6**

  - [ ]* 1.6 Write property tests for Entitlement Matrix (fast-check)
    - **Property 2: Herança Cumulativa de Entitlements** — Entitlements de plano inferior são subconjunto dos de plano superior
    - **Property 3: Correção de getMaterialsForPlan** — Retorna exatamente os entitlements definidos no PLAN_CATALOG
    - **Validates: Requirements 2.2, 2.3, 2.4**

- [ ] 2. Máquina de Estados e Persistência DynamoDB
  - [ ] 2.1 Implementar `src/core/kits/kit-state-machine.service.ts`
    - Definir `VALID_KIT_TRANSITIONS` e `VALID_MATERIAL_TRANSITIONS`
    - Implementar `transitionKitStatus(kitId, from, to)` com ConditionExpression no DynamoDB
    - Implementar `transitionMaterialStatus(kitId, materialType, from, to)` com ConditionExpression
    - Implementar `reevaluateKitStatus(kitId)`: se todos COMPLETED → Kit COMPLETED; se ≥1 FAILED e nenhum PROCESSING → Kit FAILED
    - Rejeitar transições inválidas com `BadRequestException`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

  - [ ] 2.2 Implementar repositório DynamoDB para tabela `kits`
    - Criar `src/core/kits/kit.repository.ts` com métodos: `createKit`, `getKit`, `getKitsByUser`, `getKitsByResume`, `updateMaterial`
    - Implementar criação de Kit com PK `kit_{random_hex}`, inicializando `materials` map com base no planId
    - Implementar GSI queries: `UserIndex` (userId) e `ResumeIndex` (resumeId)
    - _Requirements: 3.1, 3.2, 3.5, 3.6, 3.7_

  - [ ] 2.3 Implementar repositório DynamoDB para tabela `delivery_failures`
    - Criar `src/core/kits/dlq.repository.ts` com métodos: `createFailure`, `getFailure`, `updateFailure`, `listPending`
    - PK `dlq_{random_hex}`, campos conforme design (failureId, kitId, orderId, userId, planId, failedMaterials, error, retryCount, status)
    - _Requirements: 17.1, 17.2_

  - [ ]* 2.4 Write property tests for State Machine transitions (fast-check)
    - **Property 5: Transições Válidas e Inválidas** — Transições no mapa são aceitas; fora do mapa lançam BadRequestException
    - **Validates: Requirements 4.1, 4.4, 4.7, 4.8**

  - [ ]* 2.5 Write property tests for Kit status derivation (fast-check)
    - **Property 6: Derivação de Status do Kit a partir dos Materiais** — Todos COMPLETED → Kit COMPLETED; ≥1 FAILED + nenhum PROCESSING → Kit FAILED; algum PROCESSING → Kit PROCESSING
    - **Validates: Requirements 4.2, 4.3**

  - [ ]* 2.6 Write property test for Kit initialization (fast-check)
    - **Property 4: Inicialização de Materiais do Kit** — Kit criado com planId deve ter exatamente os materiais do plano, todos PENDING com s3Key null
    - **Validates: Requirements 3.7**

- [ ] 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Validação Anti-Alucinação
  - [ ] 4.1 Implementar `src/core/kits/anti-hallucination.validator.ts`
    - Receber output JSON do agente, dados estruturados do candidato e materialType
    - Verificar empresas (`experience[].company`), cargos (`experience[].role`), instituições (`education[].institution`), certificações (`certifications[].name`)
    - Verificar competências técnicas rastreáveis a skills/experience/projects
    - Permitir conteúdo genérico de orientação (sem nomes próprios) sem marcar como violação
    - Retornar `{ valid: boolean, violations: string[] }`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [ ]* 4.2 Write property tests for Anti-Hallucination Validator (fast-check)
    - **Property 7: Validação Anti-Alucinação** — Output com entidades não rastreáveis retorna `{ valid: false }`; conteúdo genérico sem nomes próprios é aceito
    - **Validates: Requirements 9.2, 9.3, 9.4, 9.6**

- [ ] 5. Agentes de IA Especializados
  - [ ] 5.1 Implementar `src/core/kits/agents/ats-report-agent.service.ts`
    - Receber dados estruturados do candidato e descrição da vaga
    - Chamar AiGatewayService com operation type `'analysis'`
    - Retornar `AtsReportOutput` tipado (alignmentScore, keywords, strengths, attentionPoints, recommendations)
    - Se vaga não fornecida, gerar relatório genérico sem alucinação de requisitos
    - Validar output com AntiHallucinationValidator antes de retornar
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ] 5.2 Implementar `src/core/kits/agents/cover-letter-agent.service.ts`
    - Receber dados do candidato, descrição da vaga e nome da empresa
    - Chamar AiGatewayService com operation type `'optimize'`
    - Retornar `CoverLetterOutput` tipado (subject, body, tone)
    - Gerar em pt-BR por padrão
    - Validar output com AntiHallucinationValidator
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ] 5.3 Implementar `src/core/kits/agents/application-texts-agent.service.ts`
    - Receber dados do candidato, descrição da vaga e nome da empresa
    - Chamar AiGatewayService com operation type `'optimize'`
    - Retornar `ApplicationTextsOutput` tipado (whatsappMessage max 1000 chars, emailSubject, emailBody)
    - WhatsApp conciso e profissional, sem emojis excessivos
    - Validar output com AntiHallucinationValidator
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ] 5.4 Implementar `src/core/kits/agents/interview-script-agent.service.ts`
    - Receber dados do candidato e descrição da vaga
    - Chamar AiGatewayService com operation type `'optimize'`
    - Retornar `InterviewScriptOutput` tipado (questions 5-10, objections 3-5, pitch30s, pitch60s)
    - Validar output com AntiHallucinationValidator
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [ ]* 5.5 Write unit tests for AI agents
    - Testar cada agente com mocks de AiGatewayService e AntiHallucinationValidator
    - Testar cenário de vaga ausente no AtsReportAgent (relatório genérico)
    - Testar validação de tamanho do WhatsApp message (≤1000 chars)
    - _Requirements: 5.1–5.5, 6.1–6.5, 7.1–7.6, 8.1–8.7_

- [ ] 6. Motor de Geração (KitEngine)
  - [ ] 6.1 Implementar `src/core/kits/kit-engine.service.ts`
    - Implementar `generateKit(kitId)`: consulta entitlements do planId, executa geração paralela com `Promise.allSettled`
    - Agrupar materiais por agente responsável (Otimização Base, Adaptação para Vaga, Textos de Aplicação, Entrevista)
    - Transicionar cada material para PROCESSING antes de gerar, para COMPLETED após sucesso com s3Key e generatedAt
    - Se material individual falha, marcar como FAILED com erro mas continuar os demais
    - Upload de cada material para S3 com chave `kits/{kitId}/{materialType}.{ext}`
    - Reavaliar status do Kit via StateMachine após todas as gerações
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

  - [ ] 6.2 Implementar lógica de upgrade incremental no KitEngine
    - Identificar materiais já existentes no Kit anterior (status COMPLETED)
    - Copiar referências S3 dos materiais reaproveitados para o novo Kit
    - Gerar apenas materiais adicionais do novo plano (delta = entitlements(alvo) - entitlements(atual))
    - _Requirements: 14.6_

  - [ ] 6.3 Implementar retry de material individual no KitEngine
    - Transicionar material de FAILED → PENDING → PROCESSING
    - Executar apenas o agente correspondente ao materialType
    - Reavaliar status do Kit após re-execução bem-sucedida
    - _Requirements: 19.1, 19.2, 19.4_

  - [ ]* 6.4 Write property tests for material isolation and S3 key format (fast-check)
    - **Property 12: Isolamento de Falha de Material** — Se K materiais falham, os N-K restantes devem completar independentemente
    - **Property 13: Formato de Chave S3** — Chave gerada corresponde a `kits/{kitId}/{materialType}.{ext}`
    - **Validates: Requirements 10.7, 15.4**

  - [ ]* 6.5 Write property tests for upgrade delta (fast-check)
    - **Property 9: Delta de Materiais no Upgrade** — Materiais a gerar = entitlements(alvo) - entitlements(atual)
    - **Validates: Requirements 14.6**

  - [ ]* 6.6 Write property test for retry guard (fast-check)
    - **Property 14: Guarda de Retry para Materiais Não-FAILED** — Retry em material com status ≠ FAILED deve lançar BadRequestException
    - **Validates: Requirements 19.3**

- [ ] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Integração com Billing (Checkout Multi-Plano e Webhooks)
  - [ ] 8.1 Estender `BillingService` para aceitar `planId` no checkout
    - Adicionar campo `planId` opcional ao DTO de checkout (default `CURRICULUM_PRO`)
    - Resolver preço via `resolvePlanById(planId)` do novo PlanCatalog
    - Incluir `planId` na metadata do Mercado Pago e Stripe
    - Persistir `planId` na tabela `transactions`
    - Rejeitar `planId` desconhecido com `BadRequestException`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6_

  - [ ] 8.2 Implementar bloqueio de plano duplicado no checkout
    - Consultar tabela `kits` (GSI ResumeIndex) para Kit COMPLETED com mesmo resumeId + planId
    - Se existe Kit COMPLETED para mesmo plano, rejeitar com `BadRequestException`
    - Permitir checkout para plano superior (cenário de upgrade)
    - _Requirements: 13.1, 13.2, 13.3_

  - [ ] 8.3 Implementar cálculo de preço de upgrade
    - Implementar `calculateUpgradePrice(currentPlanId, targetPlanId)`: diferença entre preços em centavos
    - Registrar `upgradeFromPlanId` na transação
    - Aplicar no checkout quando Kit COMPLETED com plano inferior já existir
    - Valores: CURRICULUM_PRO→APPLICATION_KIT=1800, CURRICULUM_PRO→INTERVIEW_KIT=4800, APPLICATION_KIT→INTERVIEW_KIT=3000
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

  - [ ] 8.4 Garantir idempotência de webhook por paymentId
    - Verificar se `mpPaymentId` ou `stripePaymentIntentId` já está no registro
    - Se já processado (status APPROVED_CREDITED ou PROCESSING), retornar `{ received: true, credited: false, duplicate: true }`
    - Usar ConditionExpression para atomicidade
    - Registrar log `BILLING_WEBHOOK_DUPLICATE_DETECTED` com paymentId, orderId, requestId
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

  - [ ]* 8.5 Write property tests for upgrade pricing (fast-check)
    - **Property 8: Cálculo de Preço de Upgrade** — Preço = target.priceInCents - current.priceInCents
    - **Validates: Requirements 14.1, 14.3, 14.4, 14.5**

  - [ ]* 8.6 Write property tests for idempotency and duplicate blocking (fast-check)
    - **Property 10: Idempotência de Webhook** — Transação já processada retorna duplicate: true sem alterar estado
    - **Property 11: Bloqueio de Plano Duplicado** — Kit COMPLETED + mesmo resumeId + planId → rejeitar; planId superior → permitir
    - **Validates: Requirements 12.1, 12.2, 13.1, 13.2, 13.3**

- [ ] 9. Serviço de Entrega (DeliveryService)
  - [ ] 9.1 Implementar `src/core/kits/delivery.service.ts`
    - Implementar `dispatchKitDelivery(order)`: criar Kit com status PENDING, invocar KitEngine
    - Após Kit COMPLETED: enviar e-mail via SES com links para endpoint de download (não presigned URLs diretas)
    - **Não fazer upload de materiais ao S3 aqui** — o upload é responsabilidade do KitEngine (task 6.1); o DeliveryService apenas lê os s3Keys já persistidos no Kit para compor o e-mail
    - Atualizar transação para `APPROVED_CREDITED` após e-mail bem-sucedido
    - Se Kit FAILED completamente: registrar na DLQ_Table e manter transação como `DELIVERY_FAILED`
    - _Requirements: 15.1, 15.2, 15.3, 15.5, 15.6_

  - [ ] 9.2 Integrar DeliveryService no fluxo de webhook
    - Quando pagamento confirmado com `planId` presente: usar DeliveryService (sistema de Kit)
    - Quando pagamento legado (sem `planId`): manter fluxo existente de entrega inalterado
    - _Requirements: 20.2, 20.4_

  - [ ]* 9.3 Write unit tests for DeliveryService
    - Testar criação de Kit e invocação do KitEngine
    - Testar envio de e-mail após Kit COMPLETED
    - Testar registro na DLQ quando Kit FAILED
    - Testar fluxo legado permanece inalterado
    - _Requirements: 15.1–15.6, 20.2, 20.4_

- [ ] 10. Endpoints de API (KitsController)
  - [ ] 10.1 Implementar `src/core/kits/kits.controller.ts` com endpoints do Kit
    - `GET /kits/:kitId` — Status do Kit + materiais (valida ownership via publicEditToken/userId)
    - `GET /kits/:kitId/materials/:materialType/download` — Gera presigned URL on-demand (expiração `KIT_PRESIGNED_URL_EXPIRY_SECONDS` default 3600)
    - `POST /kits/:kitId/materials/:materialType/retry` — Re-executa material FAILED (valida ownership e status FAILED)
    - Retornar 404 se material não existe ou status ≠ COMPLETED (download)
    - Nunca retornar s3Key ao cliente; apenas presigned URL
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 19.1, 19.3, 19.6_

  - [ ] 10.2 Implementar endpoints admin para DLQ
    - `POST /admin/delivery-failures/:failureId/retry` — Re-executa materiais falhos do Kit associado (AdminAuthGuard)
    - `GET /admin/delivery-failures` — Lista registros DLQ (AdminAuthGuard)
    - Quando retry bem-sucedido: atualizar DLQ para RESOLVED com resolvedAt
    - Se retryCount ≥ 3: transicionar para ABANDONED e emitir log operacional error
    - _Requirements: 17.3, 17.4, 17.5_

  - [ ] 10.3 Garantir retrocompatibilidade do endpoint `GET /billing/public-order/:orderId`
    - Manter funcional para transações legadas e novas
    - Formato de resposta compatível: novos campos são aditivos e opcionais
    - Endpoints existentes inalterados
    - _Requirements: 20.3, 20.5_

  - [ ]* 10.4 Write unit tests for KitsController endpoints
    - Testar presigned URL generation com ownership validation
    - Testar retry endpoint rejeita material não-FAILED
    - Testar download retorna 404 para material inexistente ou não COMPLETED
    - Testar endpoints admin com AdminAuthGuard
    - _Requirements: 16.1–16.5, 17.3–17.5, 19.1–19.6_

  - [ ]* 10.5 Write property test for DLQ abandonment threshold (fast-check)
    - **Property 15: Threshold de Abandono da DLQ** — Registro com retryCount ≥ 3 que falha novamente → status ABANDONED + log error
    - **Validates: Requirements 17.5**

- [ ] 11. Resiliência: Cron Job de Recuperação
  - [ ] 11.1 Implementar cron job de recuperação de pagamentos stuck
    - Executar a cada 15 minutos via `@nestjs/schedule`
    - Buscar transações com status `PROCESSING` e `updatedAt` > 10 minutos atrás
    - Limitar a 5 transações por execução
    - Se Kit não existe → criar Kit e iniciar geração
    - Se Kit FAILED → criar DLQ entry + retry materiais falhos
    - Se Kit COMPLETED mas e-mail não enviado → reenviar e-mail
    - Registrar log `DELIVERY_RECOVERY_ATTEMPTED` para cada transação recuperada
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7_

  - [ ]* 11.2 Write unit tests for recovery cron job
    - Testar detecção de transações stuck
    - Testar criação de Kit quando não existe
    - Testar retry de materiais falhos
    - Testar reenvio de e-mail quando Kit COMPLETED
    - Testar limite de 5 transações por execução
    - _Requirements: 18.1–18.7_

- [ ] 12. Wiring: Registrar KitsModule no AppModule e finalizar integração
  - [ ] 12.1 Registrar `KitsModule` no `AppModule` com todas as dependências
    - Importar KitsModule no app.module.ts
    - Injetar dependências: DynamoDB client, AiGatewayService, S3Service, MailService
    - Configurar variáveis de ambiente no .env.example: `KIT_PRESIGNED_URL_EXPIRY_SECONDS`, tabela `kits`, tabela `delivery_failures`
    - _Requirements: 1.1, 3.1, 17.1_

  - [ ] 12.2 Retrocompatibilidade: garantir que fluxo legado sem planId funciona inalterado
    - **⚠️ ATENÇÃO ANTES DE EXECUTAR:** Verifique como o preço do plano legado está sendo lido atualmente no `BillingService` — pode existir um `offers.catalog.ts` ou leitura direta de variável de ambiente (`BILLING_MICRO_SAAS_PRICE`). Identifique o mecanismo antes de alterar qualquer leitura de preço para garantir que o fluxo legado continue usando o valor correto.
    - Checkout sem planId assume `CURRICULUM_PRO` como default (1900 centavos)
    - Transação legada (sem planId) continua usando fluxo existente de entrega (PDF + DOCX + ATS)
    - Não criar Kit para transações legadas
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

  - [ ]* 12.3 Write integration tests for full flow
    - Testar checkout → webhook → geração → entrega (com mocks de AI e S3)
    - Testar retrocompatibilidade com transações legadas
    - Testar upgrade flow end-to-end
    - _Requirements: 11.1–11.6, 15.1–15.6, 20.1–20.5_

- [ ] 13. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties using `fast-check`
- Unit tests validate specific examples and edge cases
- The design uses TypeScript (NestJS) — all implementations follow existing project patterns
- Existing `AiGatewayService`, `S3Service`, `MailService` are reused — no new infrastructure dependencies
- The existing `offers.catalog.ts` remains for the legacy flow; the new `plan.catalog.ts` is used for Kit-based flows
- DynamoDB ConditionExpression is used throughout for atomicity (no Redis/BullMQ needed)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.3", "1.4"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.5", "1.6", "2.1", "2.2", "2.3"] },
    { "id": 3, "tasks": ["2.4", "2.5", "2.6", "4.1"] },
    { "id": 4, "tasks": ["4.2", "5.1", "5.2", "5.3", "5.4"] },
    { "id": 5, "tasks": ["5.5", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 8, "tasks": ["8.5", "8.6", "9.1"] },
    { "id": 9, "tasks": ["9.2", "9.3"] },
    { "id": 10, "tasks": ["10.1", "10.2", "10.3"] },
    { "id": 11, "tasks": ["10.4", "10.5", "11.1"] },
    { "id": 12, "tasks": ["11.2", "12.1", "12.2"] },
    { "id": 13, "tasks": ["12.3"] }
  ]
}
```
