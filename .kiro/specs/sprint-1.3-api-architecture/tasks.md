# Implementation Plan: Sprint 1.3 — Reorganização da Arquitetura da API

## Overview

Auditar e reorganizar a estrutura da API NestJS garantindo separação clara entre Core (domínio), Infrastructure (adaptadores) e Common (transversal). Nenhum comportamento de runtime é alterado — apenas imports, localização de arquivos e documentação.

## Tasks

- [x] 1. Auditoria de Imports Proibidos em Core
  - [x] 1.1 Buscar em `src/core/**/*.ts` qualquer import direto de `@google/generative-ai` — se encontrado, substituir por injeção do `AiGatewayService` via `AiModule`
    - _Requirements: 1.2, 2.3_

  - [x] 1.2 Buscar em `src/core/**/*.ts` qualquer import direto de `@aws-sdk/client-dynamodb` ou `@aws-sdk/lib-dynamodb` — se encontrado, garantir que use o client injetado pelo `DynamoDBModule`
    - _Requirements: 1.2, 4.1_

  - [x] 1.3 Buscar em `src/core/**/*.ts` qualquer import direto de `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` ou `@aws-sdk/client-sesv2` — se encontrado, substituir pelo serviço correspondente de `infrastructure/`
    - _Requirements: 1.2, 3.2_

  - [x] 1.4 Corrigir imports proibidos encontrados, ajustando as dependências nos respectivos `*.module.ts`
    - _Requirements: 1.2_

- [x] 2. Auditoria de Lógica de Negócio em Infrastructure
  - [x] 2.1 Revisar `src/infrastructure/ai/extraction-agent/` e `src/infrastructure/ai/optimization-agent/` — confirmar que contêm apenas lógica de tradução de chamada para o Gemini, sem regras de negócio (preços, estados, validações de domínio)
    - _Requirements: 1.3, 2.1_

  - [x] 2.2 Revisar `src/infrastructure/mail/` — confirmar que contém apenas envio SES e renderização de templates, sem lógica de decisão sobre quando/para quem enviar
    - _Requirements: 1.3, 3.1_

  - [x] 2.3 Revisar `src/infrastructure/aws/s3/` — confirmar que contém apenas operações de upload/download/presign, sem lógica de domínio
    - _Requirements: 1.3_

  - [x] 2.4 Se lógica de negócio for encontrada em `infrastructure/`, extrair para o módulo de domínio correspondente em `core/`
    - _Requirements: 1.3_

- [x] 3. Consolidação de Templates de Email
  - [x] 3.1 Verificar se templates de e-mail HTML estão dispersos em módulos de `core/` (billing, email-campaigns, app-auth, kits)
    - _Requirements: 3.1, 3.3_

  - [x] 3.2 Se templates estiverem fora de `infrastructure/mail/`, mover para `infrastructure/mail/templates/` e ajustar imports no `MailService`
    - _Requirements: 3.1, 3.3_

  - [x] 3.3 Garantir que módulos de `core/` chamem apenas métodos semânticos do `MailService` (ex: `sendKitDeliveryEmail()`, `sendOtpEmail()`) sem construir HTML diretamente
    - _Requirements: 3.2_

- [x] 4. Validação de Repositórios no Domínio
  - [x] 4.1 Confirmar que não existem repositórios (classes que fazem queries DynamoDB) dentro de `infrastructure/database/` — devem estar nos módulos de domínio
    - _Requirements: 4.2_

  - [x] 4.2 Listar todos os repositórios existentes e confirmar localização correta: `core/kits/kit.repository.ts`, `core/kits/dlq.repository.ts`, e quaisquer outros em billing, resumes, leads
    - _Requirements: 4.2_

  - [x] 4.3 Se repositórios estiverem em local incorreto, mover para o módulo de domínio correspondente e ajustar imports
    - _Requirements: 4.2_

- [x] 5. Auditoria de Common
  - [x] 5.1 Verificar que `src/common/shared/` contém apenas utilitários puros (funções sem dependência de módulos NestJS, sem @Injectable)
    - _Requirements: 1.4_

  - [x] 5.2 Se houver utilitários com dependência de módulos NestJS em `common/`, mover para o módulo de domínio correspondente
    - _Requirements: 1.4_

  - [x] 5.3 Verificar que `common/` não importa nada de `core/` ou `infrastructure/`
    - _Requirements: 1.4_

- [x] 6. Validação de Integridade
  - [x] 6.1 Executar `npm run build` em `apps/api` — deve retornar exit code 0
    - _Requirements: 5.1_

  - [x] 6.2 Executar `npm run lint` em `apps/api` — deve retornar exit code 0
    - _Requirements: 5.2_

  - [x] 6.3 Executar `npm run test` em `apps/api` — deve retornar exit code 0
    - _Requirements: 5.3_

- [x] 7. Documentação da Estrutura
  - [x] 7.1 Atualizar `apps/api/README.md` com a estrutura de pastas final e responsabilidade de cada camada (Core, Infrastructure, Common)
    - _Requirements: 6.1, 6.2_

## Notes

- Esta sprint é de baixo risco — não altera comportamento, apenas organiza
- Se a auditoria revelar que a estrutura já está correta (provável dado o estado atual), as tasks se tornam confirmações documentadas
- Priorizar compilação limpa a cada movimentação de arquivo
- Não criar wrappers que não adicionem lógica
- Manter convenção existente: cada módulo com *.module.ts, *.service.ts, *.controller.ts
