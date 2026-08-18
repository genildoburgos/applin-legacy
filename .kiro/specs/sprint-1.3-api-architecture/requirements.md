# Requirements Document

## Introduction

Sprint 1.3 — Reorganização da Arquitetura da API. Esta sprint revisa e organiza a estrutura interna da API NestJS (`apps/api/src`) separando claramente Módulos de Domínio, Infraestrutura e Agentes de IA. O objetivo é garantir que a estrutura esteja organizada e com responsabilidades bem definidas antes da expansão de funcionalidades das próximas sprints. Não há alteração de comportamento — apenas reorganização estrutural.

## Glossary

- **Core**: Pasta `src/core/` contendo módulos de domínio com lógica de negócio pura (resumes, billing, kits, auth, leads, feedback, etc.).
- **Infrastructure**: Pasta `src/infrastructure/` contendo adaptadores para serviços externos (AI gateway, DynamoDB, S3, SES, Gotenberg).
- **Common**: Pasta `src/common/` contendo concerns transversais (guards, filters, interceptors, middleware, DTOs compartilhados, utilitários puros).
- **Module Boundary**: Cada módulo NestJS deve ser autossuficiente — exporta apenas o necessário e importa explicitamente suas dependências.

## Requirements

### Requisito 1: Separação Clara de Responsabilidades entre Core, Infrastructure e Common

**User Story:** Como desenvolvedor, quero que a estrutura de pastas reflita claramente a separação entre lógica de negócio (core), adaptadores externos (infrastructure) e concerns transversais (common), para navegar e manter o código com facilidade.

#### Critérios de Aceitação

1. WHEN a estrutura de `src/` é avaliada, THE API SHALL manter exatamente 3 pastas de primeiro nível para código: `core/`, `infrastructure/`, `common/`, além de `types/`, `app.module.ts` e `main.ts`.
2. THE API SHALL garantir que nenhum módulo em `core/` importe diretamente clientes de serviço externo (DynamoDB Client, S3 Client, Gemini SDK) — devem importar módulos de `infrastructure/` que expõem serviços abstraídos.
3. THE API SHALL garantir que nenhum módulo em `infrastructure/` contenha lógica de negócio (regras de preço, máquina de estados, validações de domínio).
4. THE API SHALL garantir que `common/` contenha apenas código reutilizável sem dependência de módulos de `core/` ou `infrastructure/`.

---

### Requisito 2: Organização dos Agentes de IA

**User Story:** Como desenvolvedor, quero que os agentes de IA estejam organizados de forma que agentes de infraestrutura (gateway, extração de dados brutos) fiquem em `infrastructure/ai/` e agentes de domínio (geração de materiais do Kit) fiquem em `core/kits/agents/`, para refletir suas responsabilidades distintas.

#### Critérios de Aceitação

1. THE API SHALL manter em `infrastructure/ai/` exclusivamente: o gateway de IA (`ai-gateway.service.ts`), o agente de extração (`extraction-agent/`) e o agente de otimização (`optimization-agent/`), pois são adaptadores de baixo nível que traduzem chamadas para o Gemini.
2. THE API SHALL manter em `core/kits/agents/` os agentes de domínio que orquestram geração de materiais do Kit (ats-report, cover-letter, application-texts, interview-script), pois contêm lógica de negócio sobre o que gerar e como validar.
3. THE API SHALL garantir que agentes em `core/kits/agents/` dependam apenas do `AiGatewayService` (via injeção de dependência) e nunca importem diretamente o SDK do Gemini.
4. THE API SHALL garantir que cada agente tenha um único propósito e não acumule responsabilidades de outros agentes.

---

### Requisito 3: Módulo de Infraestrutura de Email (Mail)

**User Story:** Como desenvolvedor, quero que toda a lógica de envio de e-mail e renderização de templates esteja consolidada em `infrastructure/mail/`, para que módulos de domínio apenas chamem métodos de envio sem conhecer detalhes do SES ou templates HTML.

#### Critérios de Aceitação

1. THE API SHALL manter em `infrastructure/mail/` todo o código de envio de e-mail via SES e renderização de templates HTML.
2. THE API SHALL garantir que módulos de `core/` (billing, kits, email-campaigns, app-auth) importem o `MailModule` e usem o `MailService` sem acessar diretamente o SDK do SES.
3. THE API SHALL garantir que templates de e-mail estejam organizados dentro de `infrastructure/mail/` ou em subpasta dedicada (`templates/`).

---

### Requisito 4: Módulo de Database (DynamoDB)

**User Story:** Como desenvolvedor, quero que o módulo de database exponha apenas o client DynamoDB injetável, para que repositórios nos módulos de domínio realizem queries específicas sem duplicar configuração de conexão.

#### Critérios de Aceitação

1. THE API SHALL manter em `infrastructure/database/` exclusivamente a configuração e provisionamento do client DynamoDB (`DynamoDBModule`, `DynamoDBDocumentClient`).
2. THE API SHALL garantir que repositórios (ex: `kit.repository.ts`, `dlq.repository.ts`) residam dentro de seus respectivos módulos de domínio em `core/`, não em `infrastructure/database/`.
3. THE API SHALL garantir que o `DynamoDBModule` exporte o client para ser injetado em qualquer módulo que precise — sem acoplamento direto a tabelas específicas.

---

### Requisito 5: Validação de Integridade Pós-Reorganização

**User Story:** Como desenvolvedor, quero garantia de que a reorganização não quebrou nenhum fluxo existente, para ter confiança de que o sistema continua funcionando.

#### Critérios de Aceitação

1. WHEN a reorganização é concluída, THE API SHALL compilar sem erros (`npm run build` em apps/api retorna exit code 0).
2. WHEN a reorganização é concluída, THE API SHALL passar lint sem erros (`npm run lint` em apps/api retorna exit code 0).
3. WHEN a reorganização é concluída, THE API SHALL passar todos os testes existentes (`npm run test` em apps/api retorna exit code 0).
4. THE API SHALL não alterar nenhuma interface pública (endpoints, DTOs de request/response, formatos de webhook).
5. THE API SHALL não alterar nenhum comportamento de runtime — apenas reorganizar imports, módulos e localização de arquivos.

---

### Requisito 6: Documentação da Estrutura Atualizada

**User Story:** Como desenvolvedor, quero um arquivo de referência dentro do código que documente a estrutura final da API, para onboarding rápido de novos contextos (agentes IA, desenvolvedores).

#### Critérios de Aceitação

1. THE API SHALL manter ou atualizar um comentário ou documento (`README.md` em `apps/api/` ou seção no AGENTS.md) que descreva a estrutura de pastas e a responsabilidade de cada camada.
2. THE API SHALL garantir que o documento reflita o estado real da estrutura após a reorganização.
