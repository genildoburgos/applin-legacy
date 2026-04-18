# Fluxo Completo da API Applin (Negócio + Técnico)

Este documento descreve o fluxo ponta a ponta da API do Applin com foco em regra de negócio, consumo de créditos e geração/renderização de currículos.

---

## 1) Visão Geral do Produto

O Applin trabalha com:

- **Perfil base do candidato** (`candidate_profile`): fonte principal dos dados do usuário.
- **Variantes de currículo** (`resumes`): snapshots gerados manualmente ou por IA.
- **Créditos** (`credits`): saldo usado para gerar variantes ATS.

Regra central:

- O nome comercial no front pode ser "Applin Coins", mas no backend o campo oficial e único é **`credits`**.
- **Crédito gratuito inicial é mantido** no onboarding (novo usuário inicia com 1 crédito).
- **Marca d’água/selo está obsoleta** e não deve ser aplicada na renderização.
- **Restrições por tier na geração ATS**:
- `FREE`: força `targetLanguage='pt'` e `template_key='minimalist'`.
- `CLASSIC`: `template_key` limitado a `minimalist|harvard|professional` (fallback `harvard`).
- `ELITE`: habilita dicas avançadas na otimização (`atsScore` e `improvementTips`).

---

## 2) Entidades e Estados de Negócio

## Usuário (`users`)

- Mantém autenticação e saldo e plano de conta.
- Campo de saldo: `credits`.
- Campo de tier: `accountPlan` (valores suportados: `FREE` | `CLASSIC` | `ELITE`).
- Novo usuário inicia com `credits: 1` e `accountPlan: 'FREE'`.

## Perfil (`candidate_profiles`)

- Um perfil por usuário.
- Armazena `masterData` estruturado para base de geração.
- É a base para `POST /resumes/generate`.

## Currículo (`resumes`)

- Campos relevantes:
  - `data` (snapshot ATS normalizado)
  - `jobDescription`
  - `targetLanguage`
  - `contentVersion`
  - `pdfKey`
  - `pdfStatus` (`not_generated|ready|stale|failed`)
  - `pdfTemplate`
  - `pdfVersion`
  - `pdfGeneratedAt`
- Campo legado de compatibilidade:
  - `plan` (`FREE|PREMIUM`) para compatibilidade histórica.
- Regras atuais:
  - update de `resume` invalida PDF atual e incrementa `contentVersion`.
  - remoção de `resume` aciona cleanup do artefato PDF no S3.
  - renderização não usa watermark/selo.

---

## 3) Mapa de Endpoints (API)

## App (`/app`)

- `GET /app/config` (público)

## Health (`/`)

- `GET /health` (público)

## Auth (`/auth`)

- `POST /auth/login`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/google`
- `GET /auth/google/callback`
- `GET /auth/me`
- `POST /auth/logout`

## Users (`/users`)

- `POST /users` (cadastro)
- `GET /users/me/credits` (saldo)
- `PATCH /users/me` (atualização perfil do usuário)
- `GET /users` (admin only)

## Candidate Profile (`/candidate-profile`)

- `GET /candidate-profile`
- `PATCH /candidate-profile`

## Resumes (`/resumes`)

- `POST /resumes`
- `GET /resumes?limit=1..50`
- `GET /resumes/:id`
- `PATCH /resumes/:id`
- `DELETE /resumes/:id`
- `POST /resumes/generate`
- `POST /resumes/generate-from-file`
- `GET /resumes/:id/download-url`

## Renderer (`/renderer`)

- `POST /renderer/resume/:id/pdf`
- `GET /renderer/render-png/:id`

## Billing (`/billing`)

- `GET /billing/history`
- `POST /billing/checkout`
- `POST /billing/webhook` (público)

## Dashboard (`/dashboard`)

- `GET /dashboard`

---

## 4) Jornada Completa do Usuário (End-to-End)

## Etapa 0 - Bootstrap de Configuração Remota

Endpoint: `GET /app/config` (público)

Uso:

1. frontend consulta no carregamento da aplicação.
2. backend retorna `supportUrl` (WhatsApp) e `billingPackages` (precificação).
3. front renderiza canais de suporte e planos sem exigir novo deploy para ajustes de ambiente.

Resultado de negócio:

- suporte e pacotes podem ser ajustados por configuração remota do backend.

## Etapa 0.1 - Monitoramento de Saúde do Servidor

Endpoint: `GET /health` (público)

Uso:

1. serviços de uptime consultam o endpoint periodicamente.
2. backend responde status geral da aplicação e estado do DynamoDB.
3. resposta pode vir com cache curto para evitar sobrecarga por alta frequência de probes.

Resultado de negócio:

- visibilidade básica de disponibilidade para operação.

## Etapa A - Cadastro e Login

1. usuário cria conta em `POST /users`.
2. recebe login por:
   - `POST /auth/login` (email/senha), ou
   - OAuth Google (`/auth/google` + callback).
3. se esquecer a senha local, pode iniciar recuperação em `POST /auth/forgot-password` e concluir em `POST /auth/reset-password`.
4. com JWT, consulta `GET /auth/me`.
5. consulta saldo em `GET /users/me/credits`.
6. ao encerrar sessão, chama `POST /auth/logout`.

Resultado de negócio:

- usuário autenticado e com `credits` disponíveis para operar.

## Etapa B - Construir Perfil Base

Opções:

- **Upload de arquivo ou texto + geração em fluxo único**: `POST /resumes/generate-from-file`
  - aceita `file` (PDF/DOCX) ou `rawText`
  - extrai estrutura via IA para preencher `masterData`
  - otimiza para vaga e já cria resume
- **Edição manual**: `PATCH /candidate-profile`
  - revisa e corrige dados estruturados

Resultado de negócio:

- `candidate_profile` pronto e/ou resume já gerado no mesmo fluxo.

## Etapa C - Gerar Variante ATS

Endpoint: `POST /resumes/generate`

Fluxo de negócio:

1. valida ownership do perfil.
2. valida `jobDescription`.
3. consome 1 `credits` atômico.
4. otimiza conteúdo via IA com base no `masterData`.
5. persiste resume.
6. se falhar após consumo, faz refund de crédito.

Resultado de negócio:

- novo resume gerado usando regra única por saldo.

## Etapa D - Renderizar em PDF/PNG

Endpoints:

- `POST /renderer/resume/:id/pdf`
- `GET /renderer/render-png/:id`

Regra de templates:

- `accountPlan: 'FREE'` só pode renderizar com template `minimalist`.
- `accountPlan: 'CLASSIC'` pode renderizar `minimalist|harvard|professional`.
- `accountPlan: 'ELITE'` pode renderizar `minimalist|harvard|professional|linkedin|modern`.

Regra de selo/marca d’água:

- não é aplicada.

Resultado:

- arquivo gerado (ou reaproveitado), armazenado no S3.
- resposta de `POST /renderer/resume/:id/pdf` traz status da geração, sem URL de download.
- download é feito separadamente em `GET /resumes/:id/download-url` (com `expiresInSeconds` opcional).

## Etapa E - Limpeza de Dashboard (Exclusão de Resume)

Endpoint: `DELETE /resumes/:id`

Fluxo:

1. resolve o resume por ID.
2. valida ownership.
3. remove item na tabela `resumes`.
4. retorna `204 No Content`.

Resultado de negócio:

- usuário limpa variantes antigas do dashboard.

## Etapa F - Compra de Créditos

Fluxo Mercado Pago:

1. `POST /billing/checkout` cria preferência com `packageId`.
2. usuário paga no checkout.
3. MP chama `POST /billing/webhook`.
4. backend:
   - valida evento `payment` aprovado
   - resolve quantidade de créditos por metadata/package
   - registra transação idempotente em `Transactions`
   - executa uma transação atômica (`TransactWriteCommand`) que simultaneamente:
     - incrementa `credits` do usuário
     - promove o `accountPlan` (ex: pacote popular promove p/ `CLASSIC` somente se for `FREE`; pacote de elite promove p/ `ELITE` direto sem rebaixar nível)
   - marca status da transação

Resultado de negócio:

- saldo `credits` aumenta para novas gerações e o plano de assinatura transita atomicamente.

---

## 5) Regras de Negócio Críticas

1. **Saldo único**: toda cobrança e crédito passa por `credits`.
2. **Ownership obrigatória**: leitura/edição/render de resume ou profile exige dono autenticado.
3. **Render sem marca d’água**: não há injeção de selo no HTML.
4. **Template no renderer respeita `accountPlan`**:
FREE `minimalist`; CLASSIC `minimalist|harvard|professional`; ELITE `minimalist|harvard|professional|linkedin|modern`.
5. **S3 privado + URL assinada**: arquivos nunca são expostos publicamente.
6. **Fallback e resiliência**:
   - falha de IA após consumo -> refund de crédito
   - webhook duplicado -> tratado por idempotência

---

## 6) Fluxos Rápidos por Objetivo

## "Quero meu primeiro currículo"

1. cadastro/login
2. `POST /resumes/generate-from-file` com arquivo (PDF/DOCX) ou `rawText`
3. revisar profile se necessário
4. renderizar em template suportado (FREE: apenas `minimalist`)
5. baixar arquivo em `GET /resumes/:id/download-url`

## "Quero gerar uma nova versão para outra vaga"

1. conferir saldo em `GET /users/me/credits`
2. chamar `POST /resumes/generate`
3. renderizar PDF/PNG com template desejado (respeitando `accountPlan`)
4. baixar PDF em `GET /resumes/:id/download-url` quando necessário

## "Acabaram meus créditos"

1. `POST /billing/checkout`
2. pagar no MP
3. aguardar webhook creditar saldo
4. repetir geração normalmente

---

## 7) Observações Operacionais

- Throttling aplicado em rotas sensíveis (ex.: login e geração ATS).
- `x-request-id` pode ser propagado para rastreabilidade (geração e billing).
- `dashboard` agrega profile + resumes (sanitizados) para facilitar orquestração no frontend.
- Módulo `renderer` é focado apenas em geração de saída visual (`pdf/png`) a partir de resumes existentes.

---

## 8) Resumo Executivo

O fluxo de negócio do Applin funciona assim:

1. autenticação e criação de identidade,
2. construção do perfil base,
3. geração ATS consumindo `credits`,
4. renderização respeitando `accountPlan` (sem marca d’água),
5. reposição de saldo via billing com webhook idempotente.

Com isso, o sistema mantém previsibilidade de cobrança, segurança de dados e uma jornada simples orientada por saldo de créditos.
