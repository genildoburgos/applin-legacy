# Resumo do projeto `applin`

Use este texto como contexto para outro agente entender rapidamente a estrutura do repositório.

## API (`api/`)

- Projeto NestJS em `api/src/` com bootstrap em `api/src/main.ts` e composição principal em `api/src/app.module.ts`.
- Módulos centrais em `api/src/core/`:
  - `api/src/core/auth/` para autenticação, guards, roles e DTOs de login.
  - `api/src/core/users/` para usuários, entidade e DTO de criação.
  - `api/src/core/database/` para integração com DynamoDB.
- Módulo AWS em `api/src/aws/s3/` para acesso ao S3.
- Domínio de armazenamento de imagens em `api/src/storage/images/` com controller, service, DTOs e entidade.
- Tipos auxiliares em `api/src/types/` e declarações específicas em `api/src/**/express.d.ts`.
- A API expõe documentação Swagger em `/api` e usa JWT bearer auth.

## Infraestrutura Terraform (`infra/terraform/`)

- Configuração principal em `infra/terraform/main.tf` com backend remoto S3 (`gb-core-tfstate-1`) e lock em DynamoDB (`terraform-lock`).
- Provider AWS em `infra/terraform/providers.tf`, usando `var.aws_region` e tags padrão do projeto.
- Bucket privado em `infra/terraform/s3.tf` com:
  - ownership controls
  - bloqueio de acesso público
  - criptografia SSE-S3
  - versionamento opcional
  - lifecycle para multipart incompleto e versões antigas
- Tabelas DynamoDB em `infra/terraform/dynamodb.tf`:
  - `users`
  - `candidate_profiles`
  - `resumes`
  - `workflow_executions`
- As tabelas usam `PAY_PER_REQUEST`, criptografia, recovery opcional e índices secundários para consultas por e-mail, usuário, candidato e execução do n8n.
- Variáveis em `infra/terraform/variables.tf` controlam região, ambiente, nomes de recursos e flags como PITR/versionamento.
- Saídas úteis em `infra/terraform/outputs.tf` expõem nomes e ARN do bucket e nomes das tabelas.

## Boas práticas da API

- **Modularização:** manter responsabilidades separadas por domínio em `api/src/core/...`, `api/src/aws/...` e `api/src/storage/...`.
- **Validação forte:** usar DTOs, `class-validator` e `class-transformer` em todas as entradas públicas.
- **Autenticação e autorização:** preservar JWT, guards e roles para rotas sensíveis.
- **Fonte única de verdade:** tratar o perfil do candidato como dado canônico e evitar duplicação desnecessária.
- **S3 privado:** expor arquivos apenas por URL pré-assinada e nunca por link público permanente.
- **Orquestração leve:** deixar operações pesadas para n8n e manter a API focada em persistência, validação e coordenação.
- **Consultas por índice:** explorar GSIs do DynamoDB em vez de varreduras completas.
- **Agregação na aplicação:** compor dados no NestJS com consultas paralelas, já que o DynamoDB não oferece `JOIN`.
- **Testabilidade:** manter services pequenos, previsíveis e cobertos por testes unitários e de integração.
- **Observabilidade mínima:** registrar eventos, erros e callbacks de workflows para facilitar auditoria.

## Boas práticas futuras (não implementar no MVP)

- **Rate limiting e proteção de abuso:** limitar upload, callbacks e rotas públicas.
- **Idempotência em callbacks:** impedir duplicidade ao receber respostas do n8n.
- **Filas e eventos:** evoluir para fila/worker quando o volume de geração de currículos crescer.
- **Auditoria e trilha temporal:** armazenar status, progresso e erros das execuções com mais detalhes.
- **Versionamento de domínio:** guardar histórico de currículos e perfis quando deixar de ser só MVP.
- **Configuração tipada:** centralizar variáveis e validações de ambiente para reduzir erro operacional.
- **Segurança reforçada:** revisar expiração de URLs, permissões IAM e políticas de retenção.

## Planejamento de módulos da API

Baseado nas tabelas do Terraform e no que está previsto em `docs/arquitetura_cv_ats_mvp.md`, a evolução natural da API é:

- `api/src/core/candidate-profiles/` → módulo para a tabela `candidate_profiles`, com perfil base, upload e leitura por `userId`.
- `api/src/core/resumes/` → módulo para a tabela `resumes`, com geração, edição, listagem e recuperação de versões do currículo.
- `api/src/core/workflow-executions/` → módulo para a tabela `workflow_executions`, cobrindo status, rastreio, callbacks e monitoramento do n8n.
- `api/src/core/files/` ou `api/src/storage/files/` → módulo para presigned URLs, upload seguro e entrega de arquivos do S3.
- `api/src/core/ai-orchestration/` ou integração equivalente → camada para coordenar chamadas ao n8n sem acoplar regra de negócio ao controller.
- `api/src/core/dashboard/` → agregação dos dados do usuário, perfil, currículos e execuções para a visão consolidada do frontend.

### Relação com a arquitetura do MVP

- **Perfil base:** uma fonte única por usuário, conforme o princípio do documento de arquitetura.
- **Fluxo assíncrono:** upload, extração, otimização ATS e geração de PDF permanecem desacoplados e coordenados por callbacks.
- **Merge na aplicação:** o dashboard e outras visões compostas devem consultar tabelas separadas e unir os dados no backend.
- **Segurança do arquivo:** o bucket continua privado e os arquivos só devem ser acessados por URLs temporárias.
- **Crescimento incremental:** o MVP pode começar com `auth`, `users`, `candidate-profiles`, `resumes` e `workflow-executions`, deixando `dashboard` e `files` como camadas de orquestração/apoio.

## Prompt curto para outro agente

`applin` é um monorepo com uma API NestJS em `api/src/` e infraestrutura AWS em `infra/terraform/`. A API já cobre `core/auth`, `core/users`, `core/database`, `aws/s3` e `storage/images`, com Swagger em `/api` e JWT, e deve evoluir para `candidate-profiles`, `resumes`, `workflow-executions`, `files` e orquestração do dashboard. A infra Terraform cria um bucket S3 privado para CVs e quatro tabelas DynamoDB (`users`, `candidate_profiles`, `resumes`, `workflow_executions`), com backend remoto S3 e lock table DynamoDB. O documento `docs/arquitetura_cv_ats_mvp.md` define o MVP: perfil único, processamento assíncrono com n8n, S3 privado, merge de dados na aplicação e geração ATS-friendly com revisão humana. Foque nos caminhos `api/src/...` e `infra/terraform/...` ao analisar ou modificar o projeto.