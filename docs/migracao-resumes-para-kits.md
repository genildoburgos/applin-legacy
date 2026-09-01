# Migração de `core/resumes` para `core/kits`

Este documento registra o inventário da Etapa 2 e define a ordem segura da
migração. O objetivo é retirar o fluxo de drafts públicos sem perder a
capacidade de extrair, otimizar, analisar e entregar um kit.

## Estado atual

| Área | Local atual | Consumidores | Destino | Classificação |
|---|---|---|---|---|
| Leitura do contexto do candidato | `ResumesService.findOne` | `KitEngineService`, renderer | `KitCandidateService` | Migrado |
| Extração de arquivo/texto | `ResumeExtractionsService` | `ResumesController` | pipeline de candidato em `core/kits` | Reutilizável |
| Parser PDF/DOC/DOCX | `ResumeParserService` | extração pública | infraestrutura compartilhada | Reutilizável |
| Extração por IA | `ExtractionAgentService` | `ResumeExtractionsService`, `ResumesService` | pipeline de candidato em `core/kits` | Reutilizável |
| Normalização ATS | `common/shared/resume-data-normalize` | resumes e agentes | `common/shared` | Manter compartilhado |
| Otimização + análise ATS | `OptimizationAgentService` | `ResumesService` | `core/kits` | Reutilizável |
| Persistência da análise | `AnalysisService` | `ResumesService`, `BillingService` | repositório do kit/candidato | Reutilizável |
| Perfil do candidato | `CandidateProfilesService` | `ResumesService` | contexto de candidato | Reutilizável |
| PDF/DOCX | `PdfRendererService`, `DocxGeneratorService` | billing, kit | porta de artefatos do kit | Reutilizável, mas acoplado |
| Draft público | métodos de `ResumesService` | controller, billing, recovery | remoção | Legado |
| Edição pública/token | `ResumesController` + `ResumesService` | frontend público e billing | compatibilidade temporária | Legado |

## Contratos HTTP existentes

Os endpoints abaixo ainda estão registrados em `ResumesController`:

- `/resumes/public/extractions` e seus endpoints de status/resultado;
- `/resumes/public/generate`;
- `/resumes/public/drafts`;
- `/resumes/public/:id/finalize`;
- `/resumes/public/:id/status`;
- `/resumes/public/:id/recovery`;
- `/resumes/public/:id`;
- `/resumes/public/:id/access`;
- `/resumes/public/:id/preview-html`;
- `/resumes/public/:id` via `PATCH`.

Os endpoints de extração são candidatos à migração para `KitsController`.
Os endpoints de draft, finalize, recovery e token devem permanecer ativos até
o frontend deixar de utilizá-los e o billing deixar de depender deles.

## Dependências que impedem a remoção imediata

1. `BillingService` chama `ResumesService.ensurePaidPublicDraftCompleted` em
   dois caminhos de confirmação/entrega.
2. `KitRecoveryService` chama o mesmo método durante a recuperação de uma
   transação sem kit.
3. `PdfRendererService` e `DocxGeneratorService` recebem `ResumesService`
   para ler o currículo e persistir chaves de artefatos.
4. `BillingService` ainda injeta `AnalysisService` diretamente.
5. O antigo frontend operacional foi removido; os consumidores atuais devem usar os endpoints de kits da API,
   `/resumes/public/:id/finalize`, `/resumes/public/:id/recovery` e as rotas
   públicas de edição/preview usando `x-resume-edit-token`.

## Sequência de migração

### A. Pipeline de candidato

O primeiro núcleo foi criado em `core/kits/kit-candidate-pipeline.service.ts`.
Ele coordena parser, extração, normalização e persistência do snapshot ATS,
sem criar draft, token público ou estado de edição. O retorno mínimo é:

```ts
interface CandidateContext {
  resumeId: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  targetLanguage: 'pt' | 'en' | 'es';
}
```

### B. Otimização e análise

O serviço `KitOptimizationService` agora coordena `OptimizationAgentService`,
atualiza o snapshot ATS persistido e grava a análise na tabela existente.
`ResumesService` ainda mantém o caminho antigo para compatibilidade, mas o kit
já possui uma operação própria para essa capacidade.

### C. Billing/recovery

Foi criada a fronteira `KitPreparationService` e os caminhos de billing e
recovery já a utilizam para validar o snapshot canônico antes da entrega. O
contrato futuro é:

```ts
ensureKitCandidateReady({ orderId, resumeId, planId, offerId })
```

No momento, a operação garante que o contexto exista e deixa a máquina de
estado do kit controlar geração, retry e entrega. A dependência de
`publicEditToken` ainda permanece no checkout/compatibilidade e será removida
após a migração da entrada pública.

### Dependência de entrada pública

Antes da remoção dos drafts, o frontend precisa migrar para um contrato de
kit. O contrato mínimo sugerido é:

```http
POST /kits/public/resumes
Content-Type: multipart/form-data
```

Esse endpoint já foi criado em `KitsPublicController`. Ele é um adaptador
novo e não remove as rotas antigas: cria o snapshot pelo pipeline do kit,
gera o `resumeId` antes da extração, usa o e-mail apenas para entrega e não
cria um kit pago antes da confirmação do pagamento.

O antigo formulário operacional foi removido junto com o frontend `services/`; a lógica de kits permanece na API.
`public-draft.service.ts` permanece somente como alias temporário para reduzir a
superfície de alteração de imports antigos.
`BillingService` também aceita checkout sem `publicEditToken`; quando o token
é enviado, o caminho legado continua sendo usado.

Resposta mínima:

```json
{
  "resumeId": "...",
  "kitId": "...",
  "status": "READY",
  "data": {},
  "analysis": null
}
```

Edições posteriores devem usar `resumeId` com uma credencial de sessão do kit,
sem persistir `publicEditToken` no pedido ou no kit. Até esse contrato existir
no frontend e no backend, as rotas públicas antigas permanecem como adaptador
de compatibilidade.

### D. Artefatos

Extrair uma porta de persistência de artefatos para que o renderer não precise
conhecer `ResumesService`.

### E. Remoção do legado

Somente depois das etapas anteriores:

- remover chamadas de billing/recovery para drafts;
- remover rotas de draft;
- remover DTOs, campos criptografados e métodos de draft;
- reduzir `ResumesService` a compatibilidade de currículo/artefatos;
- remover o módulo quando não houver consumidores.

## Invariantes de segurança

- Nenhum kit pode gerar material sem um contexto de candidato válido.
- Operações de billing devem continuar idempotentes por `orderId`.
- Retry deve reutilizar os mesmos dados do candidato e da vaga.
- PDF/DOCX só podem ser marcados como concluídos após persistência da chave.
- O token público não deve ser copiado para entidades ou materiais do kit.
- Cada etapa deve passar build, lint e testes antes da próxima migração.
## Escopo confirmado

O produto será reduzido ao fluxo:

```text
Serviços → candidato/kit → checkout → pagamento → geração → e-mail
```

Não fazem parte do alvo:

- páginas de pedido;
- recuperação de sessão pública;
- edição pública de currículo;
- preview público;
- tokens públicos de edição;
- endpoints públicos legados de currículo.

Com esse escopo, `core/resumes` pode ser eliminado por completo depois que o
renderer e o billing deixarem de depender dele.
