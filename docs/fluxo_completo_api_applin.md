# Fluxo Completo da API Applin (Negocio + Tecnico)

Este documento descreve o fluxo ponta a ponta da API do Applin com foco em regra de negocio, estados de plano, consumo de creditos, unlock e renderizacao dos curriculos.

---

## 1) Visao Geral do Produto

O Applin trabalha com:

- **Perfil base do candidato** (`candidate_profile`): fonte principal dos dados do usuario.
- **Variantes de curriculo** (`resumes`): snapshots gerados manualmente ou por IA.
- **Creditos** (`credits`): saldo usado para gerar variantes e desbloquear FREE para PREMIUM.
- **Planos por curriculo**:
  - `FREE`: demonstracao com selo e restricao de template.
  - `PREMIUM`: sem selo e com templates premium liberados.

Regra central:

- O nome comercial no front pode ser "Applin Coins", mas no backend o campo oficial e unico e **`credits`**.

---

## 2) Entidades e Estados de Negocio

## Usuario (`users`)

- Mantem autenticacao e saldo.
- Campo de saldo: `credits`.
- Novo usuario inicia com `credits: 1` (credito inicial de boas-vindas).
- Campo `freeCreditsUsed` controla se o "primeiro curriculo de demonstracao" ja foi marcado.

## Perfil (`candidate_profiles`)

- Um perfil por usuario.
- Pode conter arquivo original enviado (PDF/DOCX) e `masterData` estruturado pela IA.
- E a base para `POST /resumes/generate`.

## Curriculo (`resumes`)

- Campos relevantes de negocio:
  - `plan: 'FREE' | 'PREMIUM'`
  - `hasApplinSeal: boolean`
  - `data` (snapshot ATS normalizado)
- Regras:
  - primeiro fluxo de boas-vindas gera `FREE + hasApplinSeal=true`
  - depois disso, geracoes normais e unlock geram/manter `PREMIUM + hasApplinSeal=false`

---

## 3) Mapa de Endpoints (API)

## App (`/app`)

- `GET /app/config` (publico)

## Health (`/`)

- `GET /health` (publico)

## Auth (`/auth`)

- `POST /auth/login`
- `GET /auth/google`
- `GET /auth/google/callback`
- `GET /auth/me`
- `POST /auth/logout`

## Users (`/users`)

- `POST /users` (cadastro)
- `GET /users/me/credits` (saldo)
- `PATCH /users/me` (atualizacao perfil do usuario)
- `GET /users` (admin only)

## Candidate Profile (`/candidate-profile`)

- `GET /candidate-profile`
- `PATCH /candidate-profile`
- `POST /candidate-profile/upload`
- `POST /candidate-profile/parse-text`

## Resumes (`/resumes`)

- `POST /resumes`
- `GET /resumes/candidate/:candidateId`
- `GET /resumes/:id`
- `PATCH /resumes/:id`
- `DELETE /resumes/:id`
- `POST /resumes/generate`
- `PATCH /resumes/:resumeId/unlock`

## Renderer (`/renderer`)

- `POST /renderer/resume/:id/pdf`
- `GET /renderer/render-png/:id`
- `POST /renderer/parse-file`
- `POST /renderer/parse-text`

## Billing (`/billing`)

- `POST /billing/checkout`
- `POST /billing/webhook` (publico)

## Files (`/files`)

- `GET /files/:id/presigned-url?source=resume|candidate-profile`

## Dashboard (`/dashboard`)

- `GET /dashboard`

---

## 4) Jornada Completa do Usuario (End-to-End)

## Etapa 0 - Bootstrap de Configuracao Remota

Endpoint: `GET /app/config` (publico)

Uso:

1. frontend consulta no carregamento da aplicacao.
2. backend retorna `supportUrl` (WhatsApp) e `billingPackages` (precificacao).
3. front renderiza canais de suporte e planos sem exigir novo deploy para ajustes de ambiente.

Resultado de negocio:

- suporte e pacotes podem ser ajustados por configuracao remota do backend.

## Etapa 0.1 - Monitoramento de Saude do Servidor

Endpoint: `GET /health` (publico)

Uso:

1. servicos de uptime (ex.: UptimeRobot) consultam o endpoint periodicamente.
2. backend responde status geral da aplicacao e estado do DynamoDB.
3. resposta pode vir com cache curto para evitar sobrecarga por alta frequencia de probes.

Resultado de negocio:

- visibilidade basica de disponibilidade para operacao em servidor caseiro.

## Etapa A - Cadastro e Login

1. Usuario cria conta em `POST /users` (pode depender de `ALLOW_PUBLIC_REGISTRATION` e token admin).
2. Recebe login por:
   - `POST /auth/login` (email/senha), ou
   - OAuth Google (`/auth/google` + callback).
3. Com JWT, consulta `GET /auth/me`.
4. Consulta saldo em `GET /users/me/credits`.
5. Ao encerrar sessao, chama `POST /auth/logout`:
   - se autenticacao via cookie HttpOnly, backend limpa cookie com `Set-Cookie`;
   - se autenticacao via Bearer token, backend retorna `204` e o frontend remove token local.

Resultado de negocio:

- usuario autenticado e com `credits` disponiveis para operar.

## Etapa B - Construir Perfil Base

Opcoes:

- **Upload de arquivo**: `POST /candidate-profile/upload`
  - valida mimetype e assinatura binaria (magic bytes PDF/DOCX)
  - sobe arquivo no S3
  - se IA estiver habilitada (`AI_USE_GEMINI_EXTRACT=true`), extrai texto e estrutura `masterData`
- **Texto colado**: `POST /candidate-profile/parse-text`
  - normaliza texto e extrai via IA para preencher `masterData`
- **Edicao manual**: `PATCH /candidate-profile`
  - revisa e corrige dados estruturados

Resultado de negocio:

- `candidate_profile` pronto para gerar curriculos.

## Etapa C - Gerar Variante ATS

Endpoint: `POST /resumes/generate`

Fluxo de negocio:

1. valida ownership do perfil.
2. valida `jobDescription`.
3. consome 1 `credits` atomico.
4. otimiza conteudo via IA com base no `masterData`.
5. decide plano do resume:
   - se `checkAndMarkFreeCredit` indicar primeiro uso: `plan=FREE` e `hasApplinSeal=true`
   - caso contrario: `plan=PREMIUM` e `hasApplinSeal=false`
6. persiste resume.
7. se falhar apos consumo, faz refund de credito.

Resultado de negocio:

- novo resume gerado com estado FREE ou PREMIUM.

## Etapa D - Renderizar em PDF/PNG

Endpoints:

- `POST /renderer/resume/:id/pdf`
- `GET /renderer/render-png/:id`

Regras de templates por plano:

- `FREE` -> somente `minimalist`
- `PREMIUM` -> `harvard`, `linkedin`, `modern`, `professional`

Regra do selo:

- se `hasApplinSeal=true`, injeta selo de demonstracao no HTML antes de enviar ao Gotenberg.
- se `false`, render limpo.

Resultado:

- arquivo gerado, armazenado no S3, URL assinada retornada.

## Etapa E - Unlock FREE -> PREMIUM

Endpoint: `PATCH /resumes/:resumeId/unlock`

Fluxo:

1. valida ownership do resume.
2. se ja for premium sem selo, retorna sem nova cobranca.
3. executa transacao atomica:
   - decrementa 1 de `credits` (com condicao de saldo >= 1)
   - atualiza resume para `plan=PREMIUM` e `hasApplinSeal=false`

Resultado de negocio:

- usuario "compra" desbloqueio do resume especifico usando saldo interno.

## Etapa E.1 - Limpeza de Dashboard (Exclusao de Resume)

Endpoint: `DELETE /resumes/:id`

Fluxo:

1. resolve o resume por ID.
2. valida ownership: `resume.candidateId` deve pertencer ao `candidate_profile` do usuario autenticado.
3. remove o item da tabela `resumes` no DynamoDB com operacao segura (condicional).
4. retorna `204 No Content` quando a exclusao for concluida.

Resultado de negocio:

- usuario limpa variantes antigas do dashboard sem impactar outros perfis/usuarios.

## Etapa F - Compra de Creditos

Fluxo Mercado Pago:

1. `POST /billing/checkout` cria preferencia com `packageId`.
2. usuario paga no checkout.
3. MP chama `POST /billing/webhook`.
4. backend:
   - valida evento `payment` aprovado
   - resolve quantidade de creditos por metadata/package
   - registra transacao idempotente em `Transactions`
   - incrementa `credits` do usuario
   - marca status da transacao

Resultado de negocio:

- saldo `credits` aumenta para novas geracoes e unlocks.

---

## 5) Regras de Negocio Criticas

1. **Saldo unico**: toda cobranca e credito passa por `credits`.
2. **Ownership obrigatoria**: leitura/edicao/render de resume ou profile exige dono autenticado.
3. **FREE e por resume, nao por conta**: um mesmo usuario pode ter resumes em estados diferentes.
4. **Unlock e atomico**: evita debitar sem atualizar plano, e vice-versa.
5. **S3 privado + URL assinada**: arquivos nunca sao expostos publicamente.
6. **Fallback e resiliencia**:
   - falha de IA apos consumo -> refund de credito
   - webhook duplicado -> tratado por idempotencia

---

## 6) Fluxos Rapidos por Objetivo

## "Quero meu primeiro curriculo"

1. cadastro/login
2. upload CV ou parse-text
3. revisar profile
4. `POST /resumes/generate` (consome 1 credito)
5. primeiro resume tende a sair `FREE` com selo
6. renderizar no template `minimalist`

## "Quero remover selo e liberar templates premium"

1. garantir saldo em `GET /users/me/credits`
2. chamar `PATCH /resumes/:resumeId/unlock`
3. saldo reduz 1
4. resume vira PREMIUM
5. renderizar com `harvard/linkedin/modern/professional`

## "Acabaram meus creditos"

1. `POST /billing/checkout`
2. pagar no MP
3. aguardar webhook creditar saldo
4. repetir geracao/unlock normalmente

---

## 7) Observacoes Operacionais

- Throttling aplicado em rotas sensiveis (ex.: login, upload).
- `x-request-id` pode ser propagado para rastreabilidade (geracao e billing).
- `dashboard` agrega profile + resumes (sanitizados) para facilitar orquestracao no frontend.
- Endpoints `renderer/parse-file` e `renderer/parse-text` servem como utilitarios de parsing, enquanto o fluxo oficial de profile e centralizado em `/candidate-profile/*`.

---

## 8) Resumo Executivo

O fluxo de negocio do Applin hoje funciona assim:

1. autenticacao e criacao de identidade,
2. construcao do perfil base,
3. geracao ATS consumindo `credits`,
4. aplicacao de estado FREE/PREMIUM por resume,
5. renderizacao com controle de template e selo,
6. unlock atomico por resume,
7. reposicao de saldo via billing com webhook idempotente.

Com isso, o sistema garante previsibilidade de cobranca, seguranca de dados e uma jornada clara de conversao de FREE para PREMIUM.
