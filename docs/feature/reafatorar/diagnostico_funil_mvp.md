# Diagnóstico do Funil MVP Applin

## Objetivo
Mapear o estado atual do funil crítico e apontar lacunas técnicas para execução das próximas etapas:

`gerar -> revisar -> baixar -> pagar -> crédito atualizado`

Data de referência da análise: **05/05/2026**.

## 1) Mapa do fluxo atual (código real)

### Frontend (orquestração de fluxo)
- FSM principal e bootstrap: `front/src/app/app/page.tsx`
- Geração com crédito e chamada de API:
  - `runGeneration` (`front/src/app/app/page.tsx:140`)
  - checagem de créditos antes de gerar (`front/src/app/app/page.tsx:150`)
  - redireciona para paywall sem crédito (`front/src/app/app/page.tsx:153`)
  - geração por arquivo/texto (`front/src/app/app/page.tsx:173`)
  - geração por candidateId (`front/src/app/app/page.tsx:182`)
- Export/download:
  - prepara PDF e URLs (`front/src/app/app/page.tsx:264`)
  - download via `<a>` programático (`front/src/app/app/page.tsx:317`)
- Retorno de checkout:
  - leitura de `payment_status` (`front/src/app/app/page.tsx:353`)
  - remove query param para evitar replay (`front/src/app/app/page.tsx:365`)

### Frontend (componentes críticos de UX)
- Tela de geração: `front/src/components/app/NewGenerationState.tsx`
- Formulário de input vaga/currículo: `front/src/components/curriculos/GuidedHeroForm.tsx`
- Barra de ações no preview:
  - botão export é ícone curto (sem label textual persistente) (`front/src/components/curriculos/PreviewActionBar.tsx:126`)
  - botão em modo compacto (`front/src/components/curriculos/PreviewActionBar.tsx:127`)
- Modal de export:
  - `front/src/components/curriculos/ExportResumeModal.tsx`

### Polling/créditos/checkout
- Polling genérico usa `setInterval` fixo:
  - `front/src/hooks/usePolling.ts:14`
- Paywall faz polling contínuo a cada 5s:
  - `front/src/components/app/PaywallState.tsx:45`
  - intervalo fixo 5000ms (`front/src/components/app/PaywallState.tsx:49`)

### API (resumes)
- Endpoints:
  - `POST /resumes/generate` e `POST /resumes/generate-from-file`: `api/src/core/resumes/resumes.controller.ts`
  - `POST /resumes/:id/preview-html`, `POST /resumes/:id/pdf`, `GET /resumes/:id/download-url`
- Limite de descrição da vaga:
  - `jobDescription` max 4000 em `generate` (`api/src/core/resumes/dto/generate-resume.dto.ts:28`)
  - `jobDescription` max 4000 em `generate-from-file` (`api/src/core/resumes/dto/generate-resume-from-file.dto.ts:27`)
- Consumo/estorno de crédito:
  - consome antes da otimização (`api/src/core/resumes/resumes.service.ts:182`, `:534`)
  - tenta estorno no catch (`api/src/core/resumes/resumes.service.ts:258`, `:704`)
- Parsing de arquivo:
  - parser PDF/DOCX (`api/src/infrastructure/renderer/services/resume-parser.service.ts`)
  - PDF via `pdf-parse` (`api/src/infrastructure/renderer/services/resume-parser.service.ts:13`)
  - erro encapsulado como `BadRequestException` (`api/src/infrastructure/renderer/services/resume-parser.service.ts:30`)

### API (billing/webhook)
- Checkout e webhook:
  - `POST /billing/checkout`, `POST /billing/webhook`: `api/src/core/billing/billing.controller.ts`
- Em `Payment not found`, webhook encerra sem retry:
  - detecta not found (`api/src/core/billing/billing.service.ts:425`)
  - retorna `credited: false` sem reprocessamento (`api/src/core/billing/billing.service.ts:434`)
- Idempotência de webhook já existe:
  - dedupe por `paymentId` (`api/src/core/billing/billing.service.ts:531`)

## 2) Lacunas encontradas

### Instrumentação
- Não há trilha de analytics de produto no frontend (não foi identificado serviço de `track`/`analytics`).
- Eventos de funil recomendados (download/checkout/polling) ainda não estão implementados.
- No backend de billing, há várias chamadas `trace(...)`, porém o método está vazio:
  - `api/src/core/billing/billing.service.ts:886`
  - impacto: logs estruturados prometidos não são emitidos por esse canal.

### Funil pós-geração/download
- CTA principal de download no preview não está explícito como ação primária textual persistente; o gatilho principal é ícone de export.
- Fluxo depende de modal para ação final, o que pode reduzir clareza de “baixar agora”.

### Créditos/polling/autenticação
- Polling fixo de 5s sem backoff em `PaywallState`.
- `usePolling` é agnóstico de status HTTP; não há regra global para parar polling em `401`.

### Input/validação
- Limite de `jobDescription` em 4000 no backend é rígido nos dois DTOs.
- Front mostra mínimo de caracteres, mas não faz normalização robusta de texto longo da vaga antes de enviar.

### Parsing de PDF
- Existe tratamento genérico de erro no parser, mas sem classificação explícita do tipo (ex.: `bad XRef entry`) para telemetria orientada a produto.
- Mensagem técnica é encapsulada e pode variar demais por biblioteca, dificultando UX consistente.

### Checkout/webhook
- Caso transitório de `Payment not found` não é reprocessado com retry progressivo.

## 3) Bugs prováveis (prioridade)

1. **Alta**: queda no preview -> download por CTA pouco explícito no estado de revisão.
2. **Alta**: erros 400 por limite de `jobDescription` em 4000 caracteres.
3. **Alta**: polling contínuo de 5s sem corte por `401`, gerando ruído e chamadas desnecessárias.
4. **Média/Alta**: webhook não resiliente para atraso de sincronização do provedor (`Payment not found` sem retry).
5. **Média**: ausência de eventos de funil impede diagnosticar onde a conversão quebra com precisão.
6. **Média**: `trace` vazio em billing reduz observabilidade operacional.

## 4) Quick wins (execução sugerida)

1. **Download first**:
   - botão textual fixo “Baixar currículo em PDF” no preview.
   - eventos: `botao_download_visualizado`, `clicou_baixar_pdf`, `download_url_gerada`, `download_concluido`, `download_falhou`.
2. **Limite de vaga**:
   - elevar `jobDescription` para 8000/10000 nos dois DTOs e alinhar frontend.
3. **Polling saudável**:
   - parar polling protegido ao receber `401`.
   - aplicar backoff progressivo (5s -> 10s -> 20s -> 30s -> 60s).
4. **Webhook resiliente**:
   - retry controlado para `Payment not found` (10s, 30s, 60s) com idempotência preservada.
5. **Observabilidade mínima**:
   - implementar `trace` real no billing (ou remover/centralizar, mas não deixar no-op).
6. **Parsing UX**:
   - padronizar mensagem ao usuário para PDF inválido/corrompido e manter garantia explícita de não consumo de crédito.

## 5) Riscos e cuidados

- Mudar polling sem cuidado pode quebrar atualização de crédito pós-checkout.
- Aumentar limite de `jobDescription` sem normalização pode ampliar custo de inferência e latência.
- Ajustes em webhook exigem teste de duplicidade para evitar crédito dobrado.
- Alterar UX do preview sem métricas pode mascarar se o ganho veio de CTA ou de outro fator.

## 6) Decisão prática para próxima execução

Executar na sequência:
1. Etapa 1 (CTA/download + eventos).
2. Etapa 2 (confirmação de crédito + limite/normalização de vaga).
3. Etapa 4 e 5 (polling/401 + webhook resiliente).

Isso maximiza impacto no funil antes de mudanças estruturais maiores.
