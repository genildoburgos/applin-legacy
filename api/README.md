# API Applin (NestJS)

Backend central do MVP de otimização de currículos ATS.

## Módulos da aplicação

`AppModule` (`api/src/app.module.ts`) importa:

- `AiModule`
- `UsersModule`
- `DynamoDBModule`
- `AuthModule`
- `AwsModule`
- `CandidateProfilesModule`
- `ResumesModule`
- `DashboardModule`

Além disso, `ThrottlerGuard` é aplicado globalmente.

## Endpoints expostos (alto nível)

| Domínio | Rotas principais |
|---|---|
| Auth | `POST /auth/login`, `GET /auth/me` |
| Users | `POST /users`, `PATCH /users/me`, `GET /users` (admin) |
| Candidate Profile | `GET /candidate-profile`, `PATCH /candidate-profile` |
| Resumes | `POST /resumes`, `GET /resumes?limit=1..50`, `POST /resumes/generate`, `POST /resumes/generate-from-file`, `GET /resumes/:id`, `GET /resumes/:id/download-url` |
| Renderer | `POST /renderer/resume/:id/pdf`, `GET /renderer/render-png/:id` |
| Dashboard | `GET /dashboard` |

## Swagger

- URL de desenvolvimento: `http://localhost:3000/api`
- `Bearer JWT` habilitado por `ApiBearerAuth('JWT')`
- Swagger desabilitado quando `NODE_ENV=production`

## Segurança e governança técnica

- Autenticação JWT + `AuthGuard`
- RBAC com `RolesGuard` para rotas administrativas
- Rate limit global e limites específicos em endpoints sensíveis
- `POST /resumes/generate`: limite rigoroso de 3 req / 60s por usuário/IP
- Upload de arquivo no fluxo de geração (`POST /resumes/generate-from-file`) com validação de MIME e tamanho
- CORS por allowlist (`CORS_ORIGINS`)
- Logs e filtro global de exceções

## Execução local rápida

```powershell
Set-Location "c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api"
npm install
docker compose up -d api gotenberg
```

Swagger: `http://localhost:3000/api`

## Referências

- Contexto arquitetural: `../README.md`
- Infraestrutura AWS/Terraform: `../docs/terraform_infra.md`
- Arquitetura funcional do MVP: `../docs/arquitetura_cv_ats_mvp.md`


