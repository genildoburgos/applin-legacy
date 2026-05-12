# Applin

Monorepo do Applin, plataforma de geracao e adaptacao de curriculos ATS.

Data de referencia deste README: `2026-05-07`

## Visao Geral

O produto combina:

- ingestao de curriculo por PDF, DOCX ou texto
- adaptacao para uma vaga especifica com Gemini
- preview HTML fiel ao PDF final
- exportacao controlada por creditos e plano

Rota principal da experiencia:

- `/curriculos`

## Arquitetura de alto nivel

```text
Frontend Next.js (/curriculos)
   -> BFF/API routes do front
   -> API NestJS
   -> Gemini in-process
   -> Renderer de templates
   -> Gotenberg (HTML -> PDF)
   -> S3 privado
   -> DynamoDB
```

## Jornada principal do produto

1. usuario informa vaga, arquivo ou texto, e idioma
2. frontend salva draft local
3. autenticacao acontece no meio do fluxo, se necessario
4. backend gera o curriculo ATS
5. frontend entra em revisao
6. preview HTML e renderizado pelo mesmo pipeline do PDF
7. edicoes sao autosalvas
8. creditos e plano sao revalidados antes da exportacao
9. PDF final e gerado e baixado por URL assinada

## Stack

### Backend

- NestJS + TypeScript
- DynamoDB
- S3
- Google Gemini
- Gotenberg

### Frontend

- Next.js
- React
- Zustand

## Modulos ativos do backend

- `ai`
- `core/auth`
- `core/users`
- `core/database`
- `core/candidate-profiles`
- `core/resumes`
- `core/dashboard`
- `aws/s3`
- `storage/files`
- `infrastructure/renderer`

## Pre-requisitos locais

- Node.js 18+
- npm 9+
- Docker + Docker Compose
- Credenciais AWS validas

## Variaveis de ambiente relevantes

`apps/api/.env`:

| Variavel | Obrigatoria | Uso |
|---|---:|---|
| `PORT` | Sim | Porta HTTP da API |
| `NODE_ENV` | Sim | Ambiente |
| `CORS_ORIGINS` | Sim | Origens permitidas |
| `JWT_SECRET` | Sim | Assinatura JWT |
| `ALLOW_PUBLIC_REGISTRATION` | Sim | Cadastro publico |
| `ADMIN_REGISTRATION_SECRET` | Condicional | Cadastro restrito |
| `AWS_REGION` | Sim | Regiao AWS |
| `PROVIDER_BUCKET` | Sim | Bucket S3 privado |
| `PROVIDER_ACCESS_KEY_ID` | Sim | Access key AWS |
| `PROVIDER_SECRET_ACCESS_KEY` | Sim | Secret key AWS |
| `AWS_SESSION_TOKEN` | Sim no estado atual | Token de sessao AWS |
| `TABLE_USERS` | Sim | Tabela de usuarios |
| `TABLE_CANDIDATE_PROFILES` | Sim | Tabela de perfis |
| `TABLE_RESUMES` | Sim | Tabela de curriculos |
| `GEMINI_API_KEY` | Sim | Chave Gemini |
| `GEMINI_MODEL_EXTRACT` | Opcional | Modelo de extracao |
| `GEMINI_MODEL_OPTIMIZE` | Opcional | Modelo de otimizacao |
| `AI_USE_GEMINI_EXTRACT` | Sim | Liga/desliga extracao |
| `GOTENBERG_URL` | Sim | URL do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | Opcional | Timeout de renderizacao |

Exemplo: [apps/api/.env.example](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\apps\api\.env.example)

## Como rodar localmente

### API + Gotenberg

```powershell
Set-Location "C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\apps\api"
npm install
docker compose up -d api gotenberg
```

Servicos esperados:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api`
- Gotenberg: `http://localhost:3333`

### Tunnel opcional

```powershell
Set-Location "C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\apps\api"
docker compose up -d tunnel
```

## Contratos principais da API

Resumo de alto nivel. Os detalhes estao em [api_reference.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\api_reference.md).

### Auth

| Metodo | Rota | Observacao |
|---|---|---|
| `POST` | `/auth/login` | Retorna `access_token`, `user`, `credits`, `accountPlan` |
| `POST` | `/auth/forgot-password` | Inicio da recuperacao |
| `POST` | `/auth/reset-password` | Finaliza redefinicao |
| `GET` | `/auth/me` | Snapshot do usuario com saldo e plano |

### Users

| Metodo | Rota | Observacao |
|---|---|---|
| `POST` | `/users` | Novo usuario inicia com `credits: 1` |
| `GET` | `/users/me/credits` | Saldo e plano |
| `PATCH` | `/users/me` | Atualizacao da conta |
| `GET` | `/users` | Uso administrativo |

### Candidate Profile

| Metodo | Rota | Observacao |
|---|---|---|
| `GET` | `/candidate-profile` | Perfil base |
| `PATCH` | `/candidate-profile` | Atualizacao parcial |

### Resumes

| Metodo | Rota | Observacao |
|---|---|---|
| `POST` | `/resumes` | Variante manual |
| `GET` | `/resumes` | Lista do usuario |
| `GET` | `/resumes/:id` | Resume por ID |
| `PATCH` | `/resumes/:id` | Atualiza `resume.data` e invalida PDF anterior |
| `POST` | `/resumes/generate` | Gera variante ATS a partir de profile existente |
| `POST` | `/resumes/generate-from-file` | Fluxo unificado com arquivo ou texto |
| `POST` | `/resumes/:id/preview-html` | HTML fiel ao renderer do PDF |
| `POST` | `/resumes/:id/pdf` | Gera ou reaproveita PDF final |
| `GET` | `/resumes/:id/download-url` | URL assinada para download |

### Dashboard

| Metodo | Rota | Observacao |
|---|---|---|
| `GET` | `/dashboard` | Dados agregados do usuario |

## Regras de negocio criticas

- `credits` e o saldo oficial
- `FREE` pode escolher `pt`, `en` e `es`
- templates seguem restricao por plano:
  - `FREE`: `minimalist`
  - `CLASSIC`: `minimalist | harvard | professional`
  - `ELITE`: `minimalist | harvard | professional | linkedin | modern`
- preview e PDF final devem permanecer alinhados pelo renderer do backend

## Navegacao principal da documentacao

Documentos de referencia atuais:

- [README.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\README.md)
- [apps/api/README.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\apps\api\README.md)
- [api_reference.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\api_reference.md)
- [fluxo_completo_api_applin.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\fluxo_completo_api_applin.md)
- [land-page.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\land-page.md)
- [jornada_geracao_curriculo_applin.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\jornada_geracao_curriculo_applin.md)
- [terraform_infra.md](C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\terraform_infra.md)

## Integração Contínua (CI)

Os workflows do GitHub Actions garantem a qualidade do código antes do deploy.

### Workflows
- **API CI**: Executa linting, build e testes unitários/e2e para `apps/api`.
- **Front CI**: Executa linting para `apps/front` (o build é validado pelo Vercel).

### Como interpretar falhas:
1. **Lint**: Falha se o código não seguir os padrões de estilo (ESLint). Corrija localmente com `npm run lint` no diretório do app.
2. **Build**: Falha se houver erros de compilação TypeScript ou dependências ausentes.
3. **Test**: Falha se algum teste unitário ou de integração quebrar. Verifique os logs do GitHub Actions para identificar o teste falho.

As pipelines são acionadas apenas por mudanças em seus respectivos diretórios (`apps/api` ou `apps/front`).

Diretriz:

- `docs/legacy` fica fora da navegacao principal
- `docs/features` fica fora da navegacao principal

## Fluxo atual (2026-05-07)

Funil oficial de produto e medicao:

1. `geracao_iniciada`
2. `geracao_concluida`
3. `review_visualizado`
4. `download_clicado`
5. `download_concluido`
6. `checkout_iniciado`
7. `credito_atualizado`

Referencia operacional unica:
- `docs/metricas_checklist_fluxo.md`

## CI atual (2026-05-07)

- `API CI` (`.github/workflows/api-ci.yml`):
  - trigger por mudancas em `apps/api/**`
  - etapas: `npm ci`, `npm run lint`, `npm run build`, `npm run test`
- `Front CI` (`.github/workflows/front-ci.yml`):
  - trigger por mudancas em `apps/front/**`
  - etapas: `npm ci`, `npm run lint`

Regra de release:
- falha de CI bloqueia merge
- validacao manual obrigatoria segue o checklist unico em `docs/metricas_checklist_fluxo.md`
