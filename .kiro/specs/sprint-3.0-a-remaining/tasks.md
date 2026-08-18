# Implementation Plan: Sprint 3.0-A Remaining — Extração + Telemetria

## Overview

Duas evolucões independentes: (1) melhorar o ExtractionAgentService para produzir dados mais ricos e confiáveis, e (2) adicionar telemetria operacional ao KitEngine para rastrear cada geração. Ambas são aditivas e retrocompatíveis.

## Tasks

- [ ] 1. Evolução do Agente de Extração [ST-3.0-05]
  - [ ] 1.1 Ler e analisar o código atual de `extraction-agent.service.ts` e `extract-cv.types.ts` para entender o contrato de entrada/saída existente
    - Identificar o formato atual do output
    - Identificar quais consumidores dependem desse output (OptimizationAgent, Kit agents, AntiHallucinationValidator)
    - _Requirements: 1.6_

  - [ ] 1.2 Evoluir `extract-cv.types.ts` com interface `ExtractedCvData` completa
    - Definir `PersonalInfo` (name, email, phone, city, linkedIn)
    - Definir `ExperienceEntry` (company, role, startDate, endDate, description, achievements)
    - Definir `EducationEntry` (institution, degree, field, startDate, endDate)
    - Definir `CertificationEntry` (name, issuer, date)
    - Definir `LanguageEntry` (language, level)
    - Definir `AlertType` enum: `MISSING_DATA`, `OUTDATED_INFO`, `IMPROVEMENT_TIP`
    - Definir `ExtractionAlert` (type, message)
    - Definir `ExtractionInsights` (profileSummary, alerts, personalizedMessage)
    - Definir `ExtractedCvData` com todos os campos + `extractionConfidence` (0-100) + `insights`
    - Campos ausentes como `null` ou arrays vazios — nunca inventar dados
    - Manter retrocompatibilidade: se interface antiga for diferente, exportar ambas durante transição
    - _Requirements: 1.1, 1.2, 1B.1_

  - [ ] 1.3 Evoluir o system prompt do `ExtractionAgentService`
    - Instruir extração literal: não inferir, deduzir ou inventar dados
    - Manter nomes de empresas, cargos e instituições exatamente como escritos
    - Normalizar datas para `YYYY-MM` quando possível, manter texto original caso contrário
    - Separar skills técnicas de soft skills quando identificável
    - Retornar `extractionConfidence` baseado na legibilidade do documento
    - Idioma principal: PT-BR — não traduzir termos técnicos
    - **Gerar insights na mesma chamada (single-shot):**
      - `profileSummary`: resumo do perfil em 2-3 frases humanas e contextuais
      - `alerts`: identificar dados incompletos (MISSING_DATA), info desatualizada (OUTDATED_INFO) e dicas (IMPROVEMENT_TIP)
      - `personalizedMessage`: mensagem contextual para a checagem do Canvas baseada nos dados reais
    - Se `extractionConfidence < 30`: mensagem genérica e alerts refletindo campos ausentes
    - _Requirements: 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 1B.1, 1B.2, 1B.3, 1B.4, 1B.5, 1B.6, 1B.7_

  - [ ] 1.4 Atualizar o `ExtractionAgentService` para usar a nova interface e o prompt evoluído
    - Utilizar `AiGatewayService` com operation type `'extract'`
    - Parsear JSON retornado para `ExtractedCvData`
    - Para conteúdo ilegível/vazio: retornar estrutura com campos vazios e confidence 0, sem lançar exceção
    - _Requirements: 1.7, 2.4_

  - [ ] 1.5 Atualizar consumidores do ExtractionAgent para usar a nova interface
    - Verificar `OptimizationAgentService` em `infrastructure/ai/optimization-agent/`
    - Verificar agentes em `core/kits/agents/` (ats-report, cover-letter, application-texts, interview-script)
    - Verificar `AntiHallucinationValidator`
    - Ajustar tipagens e acessos de campo conforme nova estrutura
    - _Requirements: 1.6_

  - [ ] 1.6 Executar build, lint e testes para validar compatibilidade
    - `npm run build` em apps/api — exit code 0
    - `npm run lint` em apps/api — exit code 0
    - `npm run test` em apps/api — exit code 0
    - _Requirements: 1.6_

- [ ] 2. Telemetria de Geração de Materiais [ST-3.0-13]
  - [ ] 2.1 Criar interface de telemetria em `src/core/kits/interfaces/telemetry.interfaces.ts`
    - Definir `MaterialTelemetry` (aiModel, durationMs, status, schemaVersion, timestamp, errorCategory?)
    - Definir `TelemetrySummaryResponse` para o endpoint admin
    - _Requirements: 3.1_

  - [ ] 2.2 Estender `MaterialRecord` em `kit.interfaces.ts` com campo opcional `telemetry?: MaterialTelemetry`
    - Manter retrocompatibilidade — campo opcional, Kits antigos não terão
    - _Requirements: 3.2_

  - [ ] 2.3 Verificar se o `AiGatewayService` retorna o modelo utilizado no response
    - Se retorna: usar o campo existente
    - Se não retorna: adicionar campo `modelUsed` ao tipo de retorno do gateway (sem alterar comportamento)
    - _Requirements: 3.4_

  - [ ] 2.4 Implementar wrapper de telemetria no `KitEngine`
    - Criar método `executeWithTelemetry(kitId, materialType, agentFn)` que mede tempo e captura modelo
    - Classificar erros em categorias: `AI_TIMEOUT`, `AI_RATE_LIMIT`, `VALIDATION_FAILED`, `UNKNOWN`
    - Persistir telemetria no DynamoDB junto com atualização de status do material (mesma operação de escrita)
    - Não alterar interface dos agentes — telemetria é responsabilidade do orquestrador
    - _Requirements: 3.1, 3.3, 3.5, 4.1, 4.2, 4.3, 4.4_

  - [ ] 2.5 Atualizar chamadas de geração existentes no KitEngine para usar `executeWithTelemetry`
    - Substituir chamadas diretas aos agentes pelo wrapper
    - Garantir que o fluxo de retry também registre telemetria
    - _Requirements: 4.1, 4.2_

  - [ ] 2.6 Implementar endpoint admin `GET /admin/kits/telemetry`
    - Aceitar query params: `from` (timestamp), `to` (timestamp) para filtro temporal
    - Retornar métricas agregadas: totalGenerations, successRate, avgDurationMs, breakdown por materialType, por modelo, por errorCategory
    - Proteger com `AdminAuthGuard`
    - Implementação: scan da tabela kits com filtro por updatedAt, agregar telemetry de todos materials
    - _Requirements: 3.7_

  - [ ] 2.7 Garantir que telemetria não exponha dados sensíveis do candidato
    - Revisar que nenhum campo de personalInfo, experience ou education apareça na telemetria
    - Apenas métricas operacionais: modelo, duração, status, tipo de material
    - _Requirements: 3.6_

  - [ ] 2.8 Executar build, lint e testes para validar
    - `npm run build` em apps/api — exit code 0
    - `npm run lint` em apps/api — exit code 0
    - `npm run test` em apps/api — exit code 0

## Notes

- As tasks 1.x (Extração) e 2.x (Telemetria) são independentes e podem ser executadas em paralelo
- A task 1.1 é crítica: ler o código existente antes de qualquer alteração
- Se a interface de extração atual for muito diferente, considerar migração gradual (exportar ambas interfaces)
- A telemetria usa o campo `telemetry` dentro do MaterialRecord existente — sem tabela nova
- O endpoint admin de telemetria é para uso interno/operacional apenas
