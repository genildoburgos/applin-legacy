# Plano Geral e Detalhado de Revisão de Segurança (AppSec) — API NestJS

Data da análise: 2026-04-08  
Escopo analisado: `api/src/core/**`, `api/src/aws/**`, `api/src/storage/**`, `api/src/main.ts`, `api/src/app.module.ts`, `api/.env.example`, `api/docker-compose.yml`

## 1) Resumo executivo

### Nível geral de risco
- **Risco geral atual: ALTO**.
- A API possui autenticação JWT funcional, porém com **modelo de autorização incompleto** (roles não aplicadas nas rotas, ausência de validação administrativa real, e endpoints sensíveis sem segmentação por perfil).
- Há também riscos relevantes de **exposição de dados e metadados sensíveis** (URLs/chaves S3, mensagens de erro técnicas, logs com detalhes operacionais).

### Principais problemas encontrados
1. **Ausência de RBAC efetivo**: `RolesGuard` e `@Roles` existem, mas não são usados nas rotas e o JWT não carrega role.
2. **Endpoint de listagem de usuários sem restrição de admin**: `GET /users` exige apenas autenticação.
3. **Cadastro público/sem antifraude**: `POST /users` sem rate limit/captcha/anti-automação.
4. **Fragilidades em upload de arquivos**: validação apenas por `mimetype`, sem assinatura mágica (magic bytes).
5. **Exposição de metadados de storage**: retorno de `pdfKey`, `pdfUrl`, `originalPdfKey`, `originalPdfUrl`.
6. **Riscos de enumeração/exfiltração massiva**: uso de `Scan` sem paginação/limite em usuários.
7. **Proteções de borda ausentes**: sem `helmet`, sem rate limiting global e Swagger público por padrão.

### Módulos mais críticos
- `core/auth`
- `core/users`
- `core/resumes`
- `core/candidate-profiles`
- `storage/files`
- `aws/s3`

### Prioridades imediatas (P0/P1)
- **P0**: Implementar RBAC real (`user`/`admin`) com validação em backend e aplicação de `RolesGuard` nas rotas administrativas.
- **P0**: Restringir `GET /users` para `admin`.
- **P0**: Endurecer upload de PDF (magic bytes, limite de tamanho por rota, antivírus opcional, deny-list de payloads anômalos).
- **P1**: Remover exposição de chaves/URLs internas S3 em respostas públicas.
- **P1**: Adicionar rate limit em `POST /auth/login`, `POST /users`, `POST /candidate-profile/upload`.

---

## 2) Mapa de módulos analisados

| Módulo | Objetivo funcional | Arquivos principais | Superfície de ataque | Criticidade |
|---|---|---|---|---|
| `core/auth` | Login JWT e contexto de usuário autenticado | `api/src/core/auth/auth.controller.ts`, `auth.service.ts`, `guard/auth.guard.ts`, `guard/roles.guard.ts`, `roles.decorator.ts` | `POST /auth/login`, `GET /auth/me`, validação token | Alta |
| `core/users` | Cadastro e listagem de usuários | `api/src/core/users/users.controller.ts`, `users.service.ts`, `dto/create-user.dto.ts` | `POST /users`, `GET /users` | Crítica |
| `core/candidate-profiles` | Perfil base e upload de CV | `api/src/core/candidate-profiles/candidate-profiles.controller.ts`, `candidate-profiles.service.ts` | `GET/PUT /candidate-profile`, `POST /candidate-profile/upload` | Alta |
| `core/resumes` | CRUD parcial, otimização e geração de PDF | `api/src/core/resumes/resumes.controller.ts`, `resumes.service.ts`, `pdf/resume-pdf.service.ts` | `POST/GET/PATCH /resumes`, geração PDF e integração S3 | Alta |
| `core/dashboard` | Agregação de dados do usuário | `api/src/core/dashboard/dashboard.controller.ts`, `dashboard.service.ts` | `GET /dashboard` | Média |
| `storage/files` | Presigned URL para download | `api/src/storage/files/files.controller.ts`, `files.service.ts` | `GET /files/:id/presigned-url` | Alta |
| `aws/s3` | Upload/download/delete no bucket | `api/src/aws/s3/s3.service.ts` | Construção de chaves e URLs, presigned URLs | Alta |
| `core/database` | Cliente DynamoDB | `api/src/core/database/dynamodb.module.ts` | Acesso a dados e credenciais AWS | Média |
| Bootstrap/API | Configuração global e documentação | `api/src/main.ts`, `api/src/app.module.ts` | Validação global, Swagger exposto | Média |

> Observação de escopo: não foi encontrado `api/src/storage/images/**` no workspace atual.

---

## 3) Plano detalhado de auditoria (por fases)

## Fase 1 — Autenticação e autorização
**Objetivo**: validar robustez de autenticação JWT e enforcement de autorização por função/perfil.

**Itens a verificar**
- Fluxo de login, assinatura e validação JWT.
- Presença de `exp`, `iss`, `aud`, algoritmo e rotação de segredo.
- Uso consistente de `@UseGuards(AuthGuard)` e `RolesGuard`.
- Presença de role no token e validação backend (fonte de verdade no banco).

**Arquivos/pastas**
- `api/src/core/auth/**`
- `api/src/core/users/**`
- `api/src/types/express.d.ts`

**Evidências esperadas**
- Rotas admin com `@Roles('admin')` + `RolesGuard` aplicado.
- Token contendo claims mínimas e política de expiração/revogação.

**Riscos típicos**
- Bypass de role, privilege escalation, abuso de rotas administrativas.

**Ações recomendadas**
- Definir enum/const de roles (`user`, `admin`) e persistir role por usuário.
- Incluir role no payload JWT e também validar no backend por usuário ativo.
- Aplicar `@UseGuards(AuthGuard, RolesGuard)` + `@Roles('admin')` em endpoints administrativos.

## Fase 2 — Proteção de rotas
**Objetivo**: garantir cobertura completa de autenticação/autorização por endpoint.

**Itens a verificar**
- Inventário de controllers, métodos e decorators de segurança.
- Endpoints sem guard ou com guard insuficiente.
- Swagger e rotas auxiliares expostas sem controle.

**Arquivos/pastas**
- `api/src/core/**/*controller.ts`
- `api/src/storage/**/*controller.ts`
- `api/src/main.ts`

**Evidências esperadas**
- Matriz rota x proteção x risco x owner.

**Riscos típicos**
- Acesso indevido por usuário autenticado sem privilégio adequado (BFLA).

**Ações recomendadas**
- Corrigir endpoints com proteção insuficiente (`GET /users`).
- Adicionar hardening de borda (rate limit/helmet/CORS restritivo).

## Fase 3 — Vazamento de dados
**Objetivo**: reduzir exposição de dados pessoais, metadados internos e detalhes técnicos.

**Itens a verificar**
- Respostas com dados sensíveis (PII, chaves internas, paths storage).
- Mensagens de erro com detalhes internos.
- Logs que podem conter dados de usuários/documentos.

**Arquivos/pastas**
- `api/src/core/**/*controller.ts`
- `api/src/core/**/*service.ts`
- `api/src/storage/**/*service.ts`
- `api/src/aws/s3/s3.service.ts`

**Evidências esperadas**
- DTOs de saída/sanitização central para respostas públicas.

**Riscos típicos**
- Data leakage, OSINT interno, engenharia reversa da estrutura S3.

**Ações recomendadas**
- Não retornar `pdfKey`, `originalPdfKey`, `pdfUrl`, `originalPdfUrl` diretamente.
- Padronizar erro de negócio sem detalhes internos ao cliente.

## Fase 4 — Storage/S3/Arquivos
**Objetivo**: blindar upload/download e uso de presigned URLs.

**Itens a verificar**
- Validação por extensão + MIME + magic bytes.
- Controle de tamanho e varredura antimalware (opcional, recomendado).
- Prefixo/chave previsível, overwrite e enumeração.
- Exposição pública indevida e TTL de presigned URL.

**Arquivos/pastas**
- `api/src/aws/s3/s3.service.ts`
- `api/src/storage/files/**`
- `api/src/core/candidate-profiles/candidate-profiles.controller.ts`
- `api/src/core/resumes/pdf/resume-pdf.service.ts`

**Evidências esperadas**
- Regras de validação robustas no upload.
- TTL máximo para URL assinada e revogação operacional.

**Riscos típicos**
- Upload malicioso, acesso indevido a arquivos, vazamento por URL longa.

**Ações recomendadas**
- Implementar validação por assinatura do PDF (`%PDF-`).
- Definir `expiresInSeconds` máximo no backend.

## Fase 5 — Validação de entrada e integridade
**Objetivo**: impedir entrada maliciosa, mass assignment e filtros inseguros.

**Itens a verificar**
- Cobertura de `ValidationPipe`, `class-validator`, `whitelist`.
- Campos livres (`Record<string, unknown>`) com escopo excessivo.
- Query params sem DTO dedicado.

**Arquivos/pastas**
- `api/src/main.ts`
- `api/src/core/**/dto/*.ts`
- `api/src/storage/files/dto/*.ts`

**Evidências esperadas**
- DTOs estritos por domínio e validações de limites.

**Riscos típicos**
- Mass assignment lógico, payloads gigantes, degradação/DoS.

**Ações recomendadas**
- Definir schemas mais estritos para `data` e `masterData`.
- Limitar tamanho/profundidade de objetos JSON.

## Fase 6 — Persistência e consultas
**Objetivo**: mitigar enumeração, extração massiva e falhas de escopo no acesso a dados.

**Itens a verificar**
- Uso de `Scan` sem paginação/limite.
- Queries por ownership e escopo mínimo.
- Seleção de atributos sensíveis.

**Arquivos/pastas**
- `api/src/core/users/users.service.ts`
- `api/src/core/candidate-profiles/candidate-profiles.service.ts`
- `api/src/core/resumes/resumes.service.ts`

**Evidências esperadas**
- Paginação obrigatória e limites máximos por endpoint.

**Riscos típicos**
- Enumeração de usuários, exfiltração massiva, custo/DoS em DynamoDB.

**Ações recomendadas**
- Substituir `Scan` por `Query` em índices adequados.
- Expor apenas campos necessários em cada endpoint.

## Fase 8 — Hardening final e testes
**Objetivo**: consolidar baseline de segurança operacional.

**Itens a verificar**
- `helmet`, CORS restritivo, rate-limit, timeout, body-size.
- Testes de autorização (user vs admin), IDOR/BOLA/BFLA.
- Regressão de segurança em CI.

**Arquivos/pastas**
- `api/src/main.ts`
- `api/src/**/test/*.spec.ts`
- pipeline/CI (quando aplicável)

**Evidências esperadas**
- Testes automatizados de segurança por rota crítica.

**Riscos típicos**
- Regressões silenciosas e reintrodução de falhas.

**Ações recomendadas**
- Criar suíte de testes de autorização por endpoint e ownership.
- Criar checklist de release com gates mínimos de AppSec.

---

## 4) Achados de segurança

### ACH-001
- **Título**: RBAC não implementado de forma efetiva
- **Severidade**: Crítica
- **Categoria**: Autorização / BFLA / Privilege Escalation
- **Descrição**: Existe `RolesGuard` e decorator `@Roles`, porém não são aplicados nas rotas e o payload autenticado não contém role.
- **Impacto**: Usuários autenticados compartilham o mesmo nível funcional de acesso.
- **Cenário de exploração**: Usuário comum consome endpoint que deveria ser apenas admin.
- **Evidência técnica**: `RolesGuard` definido mas sem uso em controllers; `AuthGuard` popula apenas `id`, `email`, `nome`; `AuthService.login` não injeta role no JWT.
- **Arquivos afetados**: `auth.module.ts`, `roles.guard.ts`, `roles.decorator.ts`, `auth.guard.ts`, `auth.service.ts`, controllers.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\guard\roles.guard.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\roles.decorator.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\guard\auth.guard.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\auth.service.ts`
- **Recomendação objetiva**: Definir roles no modelo de usuário, incluir role no JWT e validar com `RolesGuard` aplicado nas rotas críticas.
- **Prioridade**: P0

### ACH-002
- **Título**: `GET /users` acessível para qualquer usuário autenticado
- **Severidade**: Alta
- **Categoria**: Autorização / Exposição de dados
- **Descrição**: A listagem de usuários exige apenas `AuthGuard`, sem role admin.
- **Impacto**: Exposição de base de usuários para qualquer conta autenticada.
- **Cenário de exploração**: Conta recém-criada enumera usuários com `GET /users`.
- **Evidência técnica**: `users.controller.ts` usa somente `@UseGuards(AuthGuard)` em `findAll`.
- **Arquivos afetados**: `users.controller.ts`, `users.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.controller.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.service.ts`
- **Recomendação objetiva**: Restringir para `admin` (`@Roles('admin')`) e reduzir payload de retorno.
- **Prioridade**: P0

### ACH-003
- **Título**: Cadastro público sem proteção anti-abuso
- **Severidade**: Alta
- **Categoria**: Autenticação / Abuso de função
- **Descrição**: `POST /users` pode estar público (`ALLOW_PUBLIC_REGISTRATION=true`) sem rate limit/captcha.
- **Impacto**: Criação massiva de contas, custo operacional, enumeração e spam.
- **Cenário de exploração**: Bot automatiza criação de usuários.
- **Evidência técnica**: Fluxo de registro sem throttling em `users.controller.ts`.
- **Arquivos afetados**: `users.controller.ts`, `.env.example`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.controller.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\.env.example`
- **Recomendação objetiva**: Aplicar `ThrottlerGuard` e políticas anti-automação em registro/login.
- **Prioridade**: P0

### ACH-004
- **Título**: Modelo de role inexistente no usuário/JWT
- **Severidade**: Alta
- **Categoria**: Autorização
- **Descrição**: Usuário não possui campo de role persistido e token não carrega claim de role.
- **Impacto**: Impossibilidade de separar capacidades entre perfis.
- **Cenário de exploração**: Funcionalidades futuras de admin ficam sem enforcement robusto.
- **Evidência técnica**: `users.service.ts` grava `id/nome/email/senha`; `auth.service.ts` gera payload com `username/sub/nome`.
- **Arquivos afetados**: `users.service.ts`, `auth.service.ts`, `types/express.d.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\auth.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\types\express.d.ts`
- **Recomendação objetiva**: Incluir `role` em `Users` e no `Request.user`, validando no backend por ID de usuário.
- **Prioridade**: P0

### ACH-005
- **Título**: Exposição de metadados internos de storage em respostas
- **Severidade**: Alta
- **Categoria**: Vazamento de dados
- **Descrição**: Respostas incluem `originalPdfKey`, `originalPdfUrl`, `pdfKey`, `pdfUrl`.
- **Impacto**: Facilita mapeamento interno de bucket/caminhos e engenharia de acesso.
- **Cenário de exploração**: Usuário coleta chaves e estrutura de objetos para tentativa de abuso.
- **Evidência técnica**: entidades retornadas diretamente em dashboard/resume/profile e retorno de geração PDF.
- **Arquivos afetados**: `candidate-profiles.service.ts`, `dashboard.service.ts`, `resume-pdf.service.ts`, `resumes.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\dashboard\dashboard.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\pdf\resume-pdf.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.service.ts`
- **Recomendação objetiva**: Criar DTOs de saída e ocultar chaves/URLs internas; retornar apenas `downloadUrl` curto quando necessário.
- **Prioridade**: P1

### ACH-006
- **Título**: Upload de CV com validação insuficiente de tipo real
- **Severidade**: Alta
- **Categoria**: Upload de arquivos
- **Descrição**: Upload valida tamanho e `mimetype`, mas não valida assinatura binária do PDF.
- **Impacto**: Possível upload de arquivo malicioso disfarçado de PDF.
- **Cenário de exploração**: Envio de payload polyglot com `application/pdf` forjado.
- **Evidência técnica**: `candidate-profiles.controller.ts` verifica apenas `file.mimetype === 'application/pdf'`.
- **Arquivos afetados**: `candidate-profiles.controller.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.controller.ts`
- **Recomendação objetiva**: Validar magic bytes (`%PDF-`), extensão, limite de páginas e sanitização/antivírus.
- **Prioridade**: P0

### ACH-007
- **Título**: Mensagem técnica de erro de extração retornada ao cliente
- **Severidade**: Média
- **Categoria**: Vazamento de informação
- **Descrição**: Em falha de extração, resposta inclui `extractionMessage` com detalhe do erro interno.
- **Impacto**: Pode expor detalhes de implementação e estados internos.
- **Cenário de exploração**: Atacante induz falhas para coletar mensagens técnicas.
- **Evidência técnica**: bloco `catch` em `uploadOriginalCv` retorna `extractionMessage`.
- **Arquivos afetados**: `candidate-profiles.controller.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.controller.ts`
- **Recomendação objetiva**: Retornar erro genérico para cliente e logar detalhe só no backend.
- **Prioridade**: P1

### ACH-008
- **Título**: Logs potencialmente sensíveis e debug residual
- **Severidade**: Média
- **Categoria**: Logging / observabilidade
- **Descrição**: Há `console.log(result.Items)` e logs de erro com detalhes de serviços externos.
- **Impacto**: Exposição de dados em logs e aumento de risco pós-comprometimento.
- **Cenário de exploração**: Vazamento de logs (SIEM/arquivo) revela dados internos.
- **Evidência técnica**: `resumes.service.ts` usa `console.log`; `s3.service.ts`/`gotenberg`/`ai-gateway` logam mensagens detalhadas.
- **Arquivos afetados**: `resumes.service.ts`, `s3.service.ts`, `gotenberg-pdf.service.ts`, `ai-gateway.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\aws\s3\s3.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\pdf\gotenberg-pdf.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\ai\ai-gateway.service.ts`
- **Recomendação objetiva**: Adotar política de logging seguro (masking, níveis, sem payloads sensíveis).
- **Prioridade**: P1

### ACH-009
- **Título**: Scan sem paginação na listagem de usuários
- **Severidade**: Alta
- **Categoria**: Enumeração / Exfiltração massiva
- **Descrição**: `findAll` usa `Scan` sem `Limit`, sem paginação e sem filtros de escopo.
- **Impacto**: Extração de grande volume de dados e custo elevado em DynamoDB.
- **Cenário de exploração**: Usuário autenticado repete chamadas para coletar base inteira.
- **Evidência técnica**: `new ScanCommand({ TableName })` em `users.service.ts`.
- **Arquivos afetados**: `users.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.service.ts`
- **Recomendação objetiva**: Paginação obrigatória (`Limit`, `ExclusiveStartKey`) e autorização estrita.
- **Prioridade**: P0

### ACH-010
- **Título**: Busca de usuário por email via `Scan` com `FilterExpression`
- **Severidade**: Média
- **Categoria**: Persistência / Performance abuse
- **Descrição**: Login faz lookup por email com `Scan` (não indexado diretamente), vulnerável a degradação.
- **Impacto**: Superfície de DoS lógico e aumento de latência em autenticação.
- **Cenário de exploração**: Muitas tentativas de login causam scans repetitivos.
- **Evidência técnica**: `findOneByEmail` usa `ScanCommand` com filtro `email = :email`.
- **Arquivos afetados**: `users.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.service.ts`
- **Recomendação objetiva**: Criar GSI por email e consultar por `Query`.
- **Prioridade**: P1

### ACH-011
- **Título**: Ausência de rate limiting em login
- **Severidade**: Alta
- **Categoria**: Autenticação
- **Descrição**: `POST /auth/login` não possui proteção anti brute-force.
- **Impacto**: Maior risco de credential stuffing e tentativas massivas.
- **Cenário de exploração**: Ataque automatizado contra credenciais conhecidas.
- **Evidência técnica**: inexistência de `ThrottlerGuard`/controle equivalente no `auth.controller.ts`.
- **Arquivos afetados**: `auth.controller.ts`, `main.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\auth.controller.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\main.ts`
- **Recomendação objetiva**: Implementar throttling por IP + fingerprint + lockout progressivo.
- **Prioridade**: P0

### ACH-012
- **Título**: Swagger público sem restrição
- **Severidade**: Média
- **Categoria**: Exposição de superfície
- **Descrição**: Documentação em `/api` exposta sem proteção.
- **Impacto**: Facilita reconhecimento de endpoints por atacante.
- **Cenário de exploração**: Mapeamento completo da API em ambiente público.
- **Evidência técnica**: `SwaggerModule.setup('api', app, document)` sem guarda.
- **Arquivos afetados**: `main.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\main.ts`
- **Recomendação objetiva**: Restringir Swagger por ambiente, IP allowlist, auth básica ou desabilitar em produção.
- **Prioridade**: P1

### ACH-013
- **Título**: Hardening HTTP incompleto (helmet/CORS/rate limit global)
- **Severidade**: Média
- **Categoria**: Segurança de plataforma
- **Descrição**: Não há evidência de `helmet`, política CORS explícita ou throttling global.
- **Impacto**: Aumento de risco de abuso e superfície de ataque web.
- **Cenário de exploração**: abuso de endpoints públicos e exploração de cabeçalhos permissivos.
- **Evidência técnica**: `main.ts` aplica apenas `ValidationPipe` e headers de cache.
- **Arquivos afetados**: `main.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\main.ts`
- **Recomendação objetiva**: Adicionar `helmet`, CORS mínimo necessário e throttling global.
- **Prioridade**: P1

### ACH-014
- **Título**: TTL de presigned URL controlado pelo cliente sem limite máximo
- **Severidade**: Média
- **Categoria**: Storage / autorização temporal
- **Descrição**: `expiresInSeconds` possui mínimo (`@Min(60)`), mas sem máximo de duração.
- **Impacto**: URLs com validade longa podem ampliar janela de compartilhamento indevido.
- **Cenário de exploração**: usuário gera link com expiração excessiva e compartilha externamente.
- **Evidência técnica**: `generate-resume-pdf.dto.ts` não define `@Max`; serviço aceita valor fornecido.
- **Arquivos afetados**: `generate-resume-pdf.dto.ts`, `resume-pdf.service.ts`, `s3.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\dto\generate-resume-pdf.dto.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\pdf\resume-pdf.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\aws\s3\s3.service.ts`
- **Recomendação objetiva**: Definir limite máximo (ex.: 900–3600s) e ignorar valores acima do teto.
- **Prioridade**: P1

### ACH-015
- **Título**: Persistência de URL direta do objeto S3 em vez de acesso mediado
- **Severidade**: Média
- **Categoria**: Dados sensíveis / storage design
- **Descrição**: Serviço salva URL direta do objeto (`https://bucket.s3.region.amazonaws.com/key`).
- **Impacto**: maior exposição de estrutura interna; depende fortemente de política do bucket.
- **Cenário de exploração**: coleta de URLs para tentativa de acesso direto/enumeração.
- **Evidência técnica**: `uploadFile`/`uploadBufferWithKey` retornam e persistem URL direta.
- **Arquivos afetados**: `s3.service.ts`, `candidate-profiles.service.ts`, `resumes.service.ts`.
- **Paths completos**:
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\aws\s3\s3.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.service.ts`
  - `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.service.ts`
- **Recomendação objetiva**: Persistir apenas `key`; entregar acesso só via presigned URL curta e auditável.
- **Prioridade**: P1

---

## 5) Checklist de autorização e roles

- Existe role de `user`? **Não evidenciado no modelo atual**.
- Existe role de `admin`? **Não evidenciado no modelo atual**.
- Onde essas roles são definidas? **Não há definição efetiva de roles por usuário**; só há infra técnica (`roles.decorator.ts`/`roles.guard.ts`).
- Onde são validadas? **Não são validadas em rotas reais**.
- Quais rotas exigem admin? **Nenhuma atualmente**.
- Quais rotas deveriam exigir admin e não exigem?
  - `GET /users`.
  - Qualquer futuro endpoint de gestão global de usuários/perfis.
- Quais rotas aceitam usuário autenticado mas deveriam validar ownership?
  - `GET /users` (não deveria nem estar para usuário comum).
  - Demais rotas de `candidate-profile`, `resumes`, `files` possuem checks de ownership relevantes; manter testes de regressão.
- Há risco de privilege escalation? **Sim**, por ausência de RBAC real e segmentação administrativa.
- Há risco de acesso cruzado entre usuários? **Parcialmente mitigado** em `resumes`, `candidate-profile`, `files`; porém exposição de usuários e ausência de RBAC mantém risco global alto.

---

## 6) Tabela de rotas e proteção

| Rota | Método | Controller | Guard aplicado | Role exigida | Risco identificado | Status | Arquivos envolvidos | Path dos arquivos |
|---|---|---|---|---|---|---|---|---|
| `/auth/login` | POST | `AuthController.login` | Nenhum | Nenhuma | Sem rate limit/bruteforce protection | Atenção | `auth.controller.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\auth.controller.ts` |
| `/auth/me` | GET | `AuthController.me` | `AuthGuard` | Nenhuma | Sem validação de role (ok para perfil próprio) | Seguro | `auth.controller.ts`, `auth.guard.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\auth\auth.controller.ts` |
| `/users` | POST | `UsersController.create` | Nenhum | Nenhuma | Registro público sem antifraude/rate limit | Inseguro | `users.controller.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.controller.ts` |
| `/users` | GET | `UsersController.findAll` | `AuthGuard` | Nenhuma | Deveria ser admin; enumeração de usuários | Inseguro | `users.controller.ts`, `users.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\users\users.controller.ts` |
| `/candidate-profile` | GET | `CandidateProfilesController.getOwnProfile` | `AuthGuard` | Nenhuma | Retorna metadados sensíveis (`originalPdfKey/url`) | Atenção | `candidate-profiles.controller.ts`, `candidate-profiles.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.controller.ts` |
| `/candidate-profile` | PUT | `CandidateProfilesController.upsertOwnProfile` | `AuthGuard` | Nenhuma | `masterData` amplo (`Record<string, unknown>`) | Atenção | `candidate-profiles.controller.ts`, `dto/upsert-candidate-profile.dto.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\dto\upsert-candidate-profile.dto.ts` |
| `/candidate-profile/upload` | POST | `CandidateProfilesController.uploadOriginalCv` | `AuthGuard` | Nenhuma | Validação de arquivo insuficiente; possível leak de erro técnico | Inseguro | `candidate-profiles.controller.ts`, `s3.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\candidate-profiles\candidate-profiles.controller.ts` |
| `/resumes` | POST | `ResumesController.create` | `AuthGuard` | Nenhuma | Ownership validado; sem role admin (não necessário) | Seguro | `resumes.controller.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.controller.ts` |
| `/resumes/:id` | GET | `ResumesController.findOne` | `AuthGuard` | Nenhuma | Ownership validado | Seguro | `resumes.controller.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.controller.ts` |
| `/resumes/candidate/:candidateId` | GET | `ResumesController.findByCandidateId` | `AuthGuard` | Nenhuma | Ownership validado | Seguro | `resumes.controller.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.controller.ts` |
| `/resumes/:id` | PATCH | `ResumesController.update` | `AuthGuard` | Nenhuma | Ownership validado; payload amplo em `data` | Atenção | `resumes.controller.ts`, `dto/update-resume.dto.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\dto\update-resume.dto.ts` |
| `/resumes/generate` | POST | `ResumesController.generate` | `AuthGuard` | Nenhuma | Ownership validado; depende de IA externa | Atenção | `resumes.controller.ts`, `optimization-agent.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\resumes.controller.ts` |
| `/resumes/:id/generate-pdf` | POST | `ResumesController.generatePdf` | `AuthGuard` | Nenhuma | `expiresInSeconds` sem teto máximo | Atenção | `resumes.controller.ts`, `resume-pdf.service.ts`, `generate-resume-pdf.dto.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\resumes\dto\generate-resume-pdf.dto.ts` |
| `/dashboard` | GET | `DashboardController.getUserDashboard` | `AuthGuard` | Nenhuma | Pode retornar metadados sensíveis de profile/resume | Atenção | `dashboard.controller.ts`, `dashboard.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\core\dashboard\dashboard.service.ts` |
| `/files/:id/presigned-url` | GET | `FilesController.getPresignedUrl` | `AuthGuard` | Nenhuma | Bom ownership; sem RBAC; parâmetro `id` ignorado no source `candidate-profile` | Atenção | `files.controller.ts`, `files.service.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\storage\files\files.service.ts` |
| `/api` (Swagger UI) | GET | Bootstrap | Nenhum | Nenhuma | Exposição pública da superfície da API | Atenção | `main.ts` | `c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api\src\main.ts` |

---

## Recomendação de execução (para o próximo agente de correção)

1. **RBAC primeiro (P0)**: criar `role` em usuário, migrar dados, adicionar `@Roles` e `RolesGuard` em endpoints administrativos (`/users`).
2. **Hardening de entrada (P0)**: upload com validação binária real + rate limit login/registro/upload.
3. **Minimização de resposta (P1)**: DTOs de saída para ocultar `key/url` internos.
4. **Persistência segura (P1)**: substituir scans por queries indexadas e paginadas.
5. **Hardening de borda (P1)**: `helmet`, CORS restrito, Swagger protegido por ambiente.
