# Spec — Pré-extração do currículo, suporte a imagens e resumo personalizado

## 1. Contexto

Esta evolução parte do fluxo atual do Canvas já integrado à branch `developer` após o merge do PR #127.

Fluxo atual:

```text
Currículo → Vaga + e-mail → /canvas/resultado → POST /resumes/public/generate
```

Hoje:

- o arquivo é salvo no IndexedDB;
- o payload é persistido antes de abrir `/canvas/resultado`;
- a API faz parse, extração, otimização, análise e persistência na mesma requisição;
- o agente extrator só começa depois do clique em `Analisar meu currículo`;
- o parser aceita PDF, DOC e DOCX;
- o OCR de imagem da vaga já existe no frontend com `tesseract.js`;
- a tela de currículo mostra brevemente o botão `Continuar` após um upload novo, embora esse botão deva existir apenas para retomada de rascunho.

## 2. Objetivos

Implementar quatro ajustes:

1. Exibir o botão de avanço manual da etapa de currículo somente em uma retomada real de rascunho.
2. Iniciar a extração estruturada do currículo em segundo plano assim que o currículo for recebido.
3. Aceitar currículos em PNG, JPG e JPEG.
4. Preparar o agente otimizador para retornar um resumo pós-geração personalizado, mantendo fallback estático.

## 3. Princípios

- O novo processamento antecipado não pode bloquear o usuário na etapa do currículo.
- A etapa da vaga deve continuar utilizável enquanto a extração acontece.
- A geração final deve continuar funcionando mesmo se a pré-extração falhar, expirar ou não existir.
- Dados extraídos não devem ser retornados ao navegador antes da geração final.
- Não criar login ou sessão autenticada.
- Não adicionar Redis nesta rodada.
- Não criar uma terceira chamada de IA para o resumo personalizado.
- Manter o endpoint atual de geração como fallback compatível.

---

# 4. Correção do botão `Continuar`

## Problema atual

Após um upload novo, `resumeCompleted` fica verdadeiro imediatamente. O botão `Continuar` é renderizado durante os 800 ms anteriores ao avanço automático.

Esse botão foi criado para o usuário que:

- saiu do Canvas;
- voltou depois;
- teve o arquivo recuperado do IndexedDB;
- precisa retomar manualmente a jornada.

Ele não deve aparecer para um upload realizado na sessão atual.

## Comportamento esperado

### Upload novo

```text
Seleciona arquivo
→ valida arquivo
→ salva no IndexedDB
→ inicia pré-extração
→ mostra estado PRONTO/PROCESSANDO
→ avança automaticamente para Vaga
```

Não renderizar o botão `Continuar`.

### Rascunho recuperado

```text
Canvas monta
→ loadCanvasFormDraft()
→ loadDraftFile()
→ arquivo recuperado
→ etapa Currículo permanece visível
→ botão Continuar é exibido
```

## Estado recomendado

Em `CanvasFlow.tsx`, controlar explicitamente a origem do currículo:

```ts
type ResumeLoadOrigin = 'fresh' | 'restored' | null;

const [resumeLoadOrigin, setResumeLoadOrigin] =
  useState<ResumeLoadOrigin>(null);
```

Regras:

- `handleFileChange(newFile)` define `fresh`;
- `loadDraftFile()` define `restored`;
- reset completo define `null`;
- o botão só aparece quando:

```ts
step === 'resume' &&
resumeCompleted &&
resumeLoadOrigin === 'restored' &&
mounted
```

O avanço automático continua apenas para `fresh`.

Não usar temporização visual para esconder o botão. A regra deve depender da origem real do arquivo.

---

# 5. Pré-extração em segundo plano

## Objetivo

Começar o trabalho do `ExtractionAgentService` assim que o currículo for recebido, enquanto o usuário informa a vaga e o e-mail.

Fluxo esperado:

```text
Upload do currículo
→ parse do documento
→ ExtractionAgentService
→ resultado temporário persistido

Em paralelo:
→ usuário informa vaga e e-mail

Clique em Analisar
→ reutiliza extração concluída
→ executa OptimizationAgentService
→ análise e persistência final
```

## 5.1. Novo recurso temporário

Criar uma entidade temporária de extração.

Nome sugerido:

```text
ResumeExtraction
```

Campos mínimos:

```ts
interface ResumeExtractionEntity {
  id: string;
  tokenHash: string;
  status: 'processing' | 'completed' | 'failed' | 'expired';

  sourceType: 'pdf' | 'doc' | 'docx' | 'png' | 'jpg' | 'jpeg';
  sourceHash: string;
  sourceLanguage?: 'pt' | 'en' | 'es';
  targetLanguage: 'pt' | 'en' | 'es';

  resumeData?: Record<string, unknown>;

  failureType?: string;
  failureMessage?: string;

  parseMs?: number;
  extractMs?: number;

  createdAt: number;
  updatedAt: number;
  expiresAt: number;
}
```

Persistir em DynamoDB com TTL.

Nome sugerido da tabela:

```text
applin-resume-extractions
```

Variável:

```text
TABLE_RESUME_EXTRACTIONS
```

TTL inicial:

```text
24 horas
```

Não salvar a imagem ou o arquivo permanentemente nessa tabela. Persistir apenas:

- hash da origem;
- status;
- JSON extraído;
- metadados técnicos;
- expiração.

## 5.2. Segurança anônima

Como não existe login, criar:

- `extractionId`;
- token aleatório;
- hash do token persistido.

Resposta pública:

```json
{
  "extractionId": "uuid",
  "extractionToken": "token-opaco",
  "status": "processing"
}
```

O token em texto puro deve existir apenas no cliente.

Não retornar `resumeData` no endpoint de status.

## 5.3. Endpoints

### Iniciar extração

```http
POST /resumes/public/extractions
Content-Type: multipart/form-data
```

Entrada:

```text
file
rawText
targetLanguage
sourceLanguage opcional
```

Regras:

- aceitar arquivo ou `rawText`;
- validar tamanho e formato;
- criar registro `processing`;
- iniciar parse e extração;
- retornar rapidamente o identificador;
- não criar perfil de candidato nesta etapa;
- usar `extractionId` como identificador operacional do agente/log.

### Consultar status

```http
GET /resumes/public/extractions/:id/status
x-resume-extraction-token: <token>
```

Resposta:

```json
{
  "status": "processing | completed | failed | expired"
}
```

Não retornar o JSON extraído.

### Geração final

Estender:

```http
POST /resumes/public/generate
```

Novos campos opcionais:

```text
extractionId
extractionToken
```

## 5.4. Regra de reutilização

A geração final reutiliza a extração somente se:

- o ID existir;
- o token for válido;
- o status for `completed`;
- a extração não estiver expirada;
- `sourceHash` corresponder ao arquivo/texto enviado;
- `targetLanguage` for compatível.

Caso contrário, executar o fluxo atual de parse e extração.

## 5.5. Fallback obrigatório

A pré-extração é uma otimização, não uma dependência.

```text
completed
→ reutiliza

processing
→ aguarda por um intervalo curto e controlado
→ se não concluir, usa o fluxo atual

failed
→ usa o fluxo atual

expired
→ usa o fluxo atual

ID/token ausente ou inválido
→ usa o fluxo atual
```

Não impedir a geração por falha da pré-extração.

## 5.6. Cache atual

O `ResumesService` possui cache em memória:

```ts
private readonly extractionCache = new Map(...)
```

Esse cache pode continuar como otimização local, mas não deve ser usado como armazenamento da pré-extração porque:

- é perdido ao reiniciar a API;
- não funciona entre instâncias;
- não permite retomada do navegador;
- não oferece status persistente.

A fonte de verdade da pré-extração deve ser a entidade temporária.

---

# 6. Integração no frontend

## 6.1. Estado

Adicionar ao estado persistido do Canvas:

```ts
interface ExtractionDraftState {
  extractionId?: string;
  extractionToken?: string;
  extractionStatus?: 'idle' | 'processing' | 'completed' | 'failed';
  extractionSourceHash?: string;
}
```

Adicionar os campos necessários a:

```text
CanvasFlow
canvasRecovery
InputPayload
ResultFlow
```

Nunca persistir `resumeData` extraído no navegador.

## 6.2. Início

Após um arquivo válido:

1. persistir o arquivo no IndexedDB;
2. iniciar `POST /resumes/public/extractions`;
3. salvar ID e token;
4. avançar automaticamente para a vaga;
5. não aguardar a conclusão.

## 6.3. Retomada

Ao recuperar um rascunho:

- recuperar arquivo;
- recuperar `extractionId` e token;
- consultar status;
- se expirado ou ausente, reiniciar a extração somente após ação explícita de continuar;
- evitar chamadas duplicadas no mount.

## 6.4. Troca de arquivo

Ao escolher outro currículo:

- invalidar o ID anterior no estado local;
- calcular novo hash;
- iniciar nova extração;
- ignorar respostas tardias da extração anterior;
- usar `AbortController` no frontend quando aplicável.

## 6.5. Resultado

`ResultFlow` deve incluir `extractionId` e `extractionToken` no `FormData` de `/resumes/public/generate`.

O arquivo original continua sendo enviado nesta rodada para permitir fallback seguro.

Após geração concluída:

- remover ID/token temporários do rascunho;
- preservar a limpeza atual do payload;
- não deixar extrações antigas controlarem uma geração futura.

---

# 7. Currículo por imagem

## Formatos aceitos

Adicionar:

```text
.png
.jpg
.jpeg
```

Manter:

```text
.pdf
.doc
.docx
```

Limite inicial:

```text
5 MB por arquivo
1 imagem por currículo
```

Múltiplas imagens ficam fora desta rodada.

## 7.1. Estratégia de OCR

O projeto já possui OCR no frontend com:

```text
apps/front/src/services/ocr.service.ts
apps/front/src/components/canvas/OcrUploadArea.tsx
tesseract.js
```

Reutilizar `ocrService.extractText()` para currículos em imagem.

Fluxo:

```text
PNG/JPG/JPEG
→ OCR no frontend
→ texto normalizado
→ POST /resumes/public/extractions com rawText
→ ExtractionAgentService
```

O OCR apenas converte imagem em texto. A estruturação continua sendo responsabilidade do agente extrator.

Não enviar o texto OCR para a interface de edição nesta etapa.

## 7.2. Idioma do OCR

Não confundir:

- idioma de origem do currículo;
- idioma final da geração.

Para OCR, usar prioritariamente o idioma da interface atual.

Persistir `sourceLanguage`.

O `targetLanguage` continua sendo o idioma escolhido para o currículo final.

Se o OCR produzir texto insuficiente, não avançar como se estivesse válido.

## 7.3. Validação

Frontend:

- validar extensão;
- validar MIME;
- validar tamanho;
- aceitar somente PNG e JPEG;
- não aceitar WebP nesta rodada;
- limpar seleção inválida;
- exibir erro localizado.

Backend:

- não confiar somente na extensão;
- validar MIME;
- validar hash;
- recusar formato inesperado;
- limitar tamanho;
- não registrar imagem ou conteúdo completo em logs.

## 7.4. Qualidade mínima

Após OCR:

```ts
const MIN_RESUME_OCR_CHARS = 120;
```

Se abaixo do mínimo:

```text
Não conseguimos ler informações suficientes desta imagem.
Envie uma imagem mais nítida ou use PDF/DOCX.
```

Não iniciar o agente extrator com conteúdo claramente insuficiente.

## 7.5. Copy

Atualizar o texto de formatos:

```text
PDF, DOCX, PNG ou JPG, até 5 MB
```

Atualizar PT, EN e ES.

---

# 8. Resumo personalizado pós-geração

## Objetivo

Substituir futuramente o texto estático:

```text
A Applin reorganizou suas experiências e destacou competências relevantes para esta vaga, sem inventar informações.
```

por um resumo curto gerado na mesma chamada do agente otimizador.

Não criar um terceiro agente nem uma chamada adicional.

## 8.1. Contrato

Adicionar ao objeto `analysis`:

```ts
resultSummary?: string;
```

Exemplo:

```json
{
  "analysis": {
    "alignmentScore": 78,
    "resultSummary": "Seu currículo foi adaptado para a vaga de Analista de Dados na DataPulse Analytics. Foram priorizadas suas experiências com Python, SQL e automação, além dos projetos mais relevantes para a oportunidade."
  }
}
```

## 8.2. Regras do prompt

O agente deve:

- escrever no idioma de `targetLanguage`;
- usar no máximo duas frases;
- usar no máximo 320 caracteres;
- citar cargo somente se estiver explícito na vaga;
- citar empresa somente se estiver explícita na vaga;
- mencionar no máximo três competências;
- mencionar apenas competências presentes no currículo;
- descrever somente ajustes realmente realizados;
- mencionar diferencial somente quando houver evidência;
- não repetir o Score ATS;
- não prometer entrevista, aprovação ou contratação;
- não inventar empresa, cargo, experiência, métrica ou resultado;
- não usar linguagem promocional genérica.

## 8.3. Validação

No `OptimizationAgentService`:

- aceitar apenas string;
- aplicar `trim`;
- limitar tamanho;
- descartar texto vazio;
- registrar warning se inválido;
- não falhar toda a otimização por causa do resumo.

## 8.4. Persistência e resposta

Adicionar `resultSummary` a:

- tipo de análise;
- entidade persistida da análise;
- `AnalysisService`;
- resposta de geração pública;
- estado persistido do resultado;
- tipo `ResumeAnalysis` no frontend.

## 8.5. Fallback

No frontend:

```ts
analysisData?.resultSummary?.trim()
  ? analysisData.resultSummary
  : t('canvas.resultStaticSummary')
```

Se o agente não retornar um resumo válido, manter o texto atual.

## 8.6. Ordem de entrega

O resumo personalizado pode ser entregue depois da pré-extração e do suporte a imagens.

Não deve bloquear o lançamento das demais melhorias.

---

# 9. Arquivos principais

## Frontend

```text
apps/front/src/components/canvas/CanvasFlow.tsx
apps/front/src/components/canvas/ResultFlow.tsx
apps/front/src/components/canvas/resultTypes.ts
apps/front/src/components/canvas/canvasRecovery.ts
apps/front/src/components/curriculos/GuidedHeroForm.tsx
apps/front/src/services/ocr.service.ts
apps/front/src/i18n/locales/pt.json
apps/front/src/i18n/locales/en.json
apps/front/src/i18n/locales/es.json
```

## API

```text
apps/api/src/core/resumes/resumes.controller.ts
apps/api/src/core/resumes/resumes.service.ts
apps/api/src/core/resumes/resumes.module.ts
apps/api/src/core/resumes/dto/generate-public-resume.dto.ts
apps/api/src/core/resumes/analysis.service.ts
apps/api/src/core/resumes/entities
apps/api/src/infrastructure/renderer/services/resume-parser.service.ts
apps/api/src/infrastructure/ai/extraction-agent
apps/api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts
```

## Infraestrutura

```text
Terraform/CloudFormation da tabela DynamoDB
variáveis de ambiente
documentação de deploy
```

---

# 10. Analytics e observabilidade

Adicionar:

```text
resume_preextraction_started
resume_preextraction_completed
resume_preextraction_failed
resume_preextraction_reused
resume_preextraction_fallback
resume_image_uploaded
resume_image_ocr_completed
resume_image_ocr_failed
```

Propriedades:

```ts
{
  source_type: 'pdf' | 'doc' | 'docx' | 'png' | 'jpg' | 'jpeg',
  parse_ms?: number,
  extract_ms?: number,
  total_ms?: number,
  reused?: boolean,
  fallback_reason?: string,
  locale?: 'pt' | 'en' | 'es',
  persona?: string
}
```

Log estruturado na API:

```text
PUBLIC_RESUME_PREEXTRACTION_TIMING
PUBLIC_RESUME_PREEXTRACTION_REUSED
PUBLIC_RESUME_PREEXTRACTION_FALLBACK
```

Não registrar:

- currículo completo;
- texto OCR completo;
- JSON completo;
- e-mail;
- token.

---

# 11. Testes

## Frontend

- upload novo não renderiza botão `Continuar`;
- upload novo avança automaticamente;
- rascunho recuperado renderiza botão `Continuar`;
- arquivo recuperado não dispara extração duplicada;
- PDF/DOC/DOCX continuam aceitos;
- PNG/JPG/JPEG são aceitos;
- WebP continua rejeitado;
- imagem ilegível não avança;
- troca de arquivo invalida extração anterior;
- `InputPayload` preserva ID/token;
- geração envia ID/token;
- falha da pré-extração não impede geração.

## API

- cria extração temporária;
- token inválido é rejeitado;
- status não retorna `resumeData`;
- TTL expirado não é reutilizado;
- hash diferente não é reutilizado;
- extração concluída é reutilizada;
- extração falha aciona fallback;
- ausência de ID mantém fluxo atual;
- formato inválido é rejeitado;
- resumo personalizado válido é aceito;
- resumo inválido usa fallback sem quebrar geração.

## Regressão

Executar:

```text
lint
testes unitários do frontend
testes unitários da API
build do frontend
build da API
```

---

# 12. Critérios de aceite

- [ ] O botão `Continuar` não pisca após upload novo.
- [ ] O botão aparece ao recuperar um currículo salvo.
- [ ] A extração começa antes do preenchimento da vaga.
- [ ] O usuário pode preencher a vaga enquanto a extração ocorre.
- [ ] A geração reutiliza extração concluída.
- [ ] Qualquer falha usa o pipeline atual como fallback.
- [ ] PNG, JPG e JPEG são aceitos.
- [ ] Imagem ilegível produz mensagem clara.
- [ ] Não há dados extraídos expostos no endpoint de status.
- [ ] Extrações expiram automaticamente.
- [ ] O resumo personalizado não exige nova chamada de IA.
- [ ] O texto estático continua como fallback.
- [ ] PT, EN e ES continuam funcionando.
- [ ] Checkout, editor, preview e analytics atuais não sofrem regressão.

---

# 13. Fora de escopo

Não implementar nesta rodada:

- múltiplas imagens;
- câmera integrada;
- upload de HEIC;
- WebP para currículo;
- login;
- histórico de extrações;
- edição dos dados extraídos antes da vaga;
- fila Redis;
- worker separado;
- SSE ou WebSocket;
- terceiro agente;
- novo plano ou preço;
- alteração do checkout;
- geração sem vaga.
