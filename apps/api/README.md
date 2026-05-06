# API Applin (NestJS)

Backend central da jornada de geracao de curriculos ATS do Applin.

Data de referencia deste documento: `2026-04-24`

## Responsabilidades principais

- autenticacao e sessao
- ownership e autorizacao
- saldo de creditos e plano
- geracao ATS com Gemini
- persistencia de `candidate_profile` e `resumes`
- preview HTML fiel ao PDF
- geracao final de PDF e URL assinada

## Modulos da aplicacao

`AppModule` importa:

- `AiModule`
- `UsersModule`
- `DynamoDBModule`
- `AuthModule`
- `AwsModule`
- `CandidateProfilesModule`
- `ResumesModule`
- `DashboardModule`
- `RendererModule`

Observacao:

- `ThrottlerGuard` e aplicado globalmente

## Endpoints de alto nivel

| Dominio | Rotas principais |
|---|---|
| Auth | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Users | `POST /users`, `GET /users/me/credits`, `PATCH /users/me`, `GET /users` |
| Candidate Profile | `GET /candidate-profile`, `PATCH /candidate-profile` |
| Resumes | `POST /resumes`, `GET /resumes`, `GET /resumes/:id`, `PATCH /resumes/:id`, `POST /resumes/generate`, `POST /resumes/generate-from-file`, `POST /resumes/:id/preview-html`, `POST /resumes/:id/pdf`, `GET /resumes/:id/download-url`, `DELETE /resumes/:id` |
| Billing | `GET /billing/history`, `POST /billing/checkout`, `POST /billing/webhook` |
| Dashboard | `GET /dashboard` |

## Swagger

- desenvolvimento: `http://localhost:3000/api`
- auth: `Bearer JWT`
- desabilitado quando `NODE_ENV=production`

## Regras de negocio que o backend precisa manter

- `credits` e o saldo oficial
- novo usuario inicia com `credits: 1` e `accountPlan: FREE`
- `FREE` pode escolher `pt`, `en` e `es`
- templates por plano:
  - `FREE`: `minimalist`
  - `CLASSIC`: `minimalist | harvard | professional`
  - `ELITE`: `minimalist | harvard | professional | linkedin | modern`
- qualquer alteracao persistida em `resume.data` invalida o PDF atual
- preview HTML e PDF final devem usar o mesmo renderer
- ownership e obrigatoria para leitura, edicao, preview, render e delete

## Endpoints criticos da jornada atual

### Sessao

- `POST /auth/login`
  - retorna `access_token`, `user`, `credits`, `accountPlan`
- `GET /auth/me`
  - retorna snapshot do usuario autenticado com saldo e plano

### Geracao

- `POST /resumes/generate`
- `POST /resumes/generate-from-file`

Regras:

- consome 1 credito por geracao ATS
- em falha apos consumo, deve haver refund

### Revisao visual

- `POST /resumes/:id/preview-html`

Objetivo:

- gerar HTML fiel ao renderer do PDF
- permitir override de `resumeData` sem persistencia

### Persistencia de edicoes

- `PATCH /resumes/:id`

Efeito esperado:

- persistir `resume.data`
- marcar o PDF anterior como stale ou exigir regeneracao

### Exportacao final

- `POST /resumes/:id/pdf`
- `GET /resumes/:id/download-url`

## Execucao local rapida

```powershell
Set-Location "C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\api"
npm install
docker compose up -d api gotenberg
```

Swagger:

- `http://localhost:3000/api`

## Referencias canônicas

- [README.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\README.md)
- [api_reference.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\api_reference.md)
- [fluxo_completo_api_applin.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\fluxo_completo_api_applin.md)
- [jornada_geracao_curriculo_applin.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\jornada_geracao_curriculo_applin.md)
