# Spec técnica — Refatoração arquitetural do Canvas

**Status:** proposta para implementação
**Escopo:** frontend Applin — fluxo `/canvas` e `/canvas/resultado`
**Tipo:** refatoração estrutural sem mudança funcional intencional
**Data:** 2026-08-05

## 1. Resumo executivo

O Canvas atual funciona como o primeiro fluxo de geração e otimização de currículos do Applin. Ele já possui wizard, upload, texto bruto, OCR, persistência de rascunho, recuperação de sessão, geração via API, preview, edição, paywall e checkout.

O problema é de concentração de responsabilidades: `CanvasFlow.tsx` e `ResultFlow.tsx` controlam simultaneamente estado de domínio, navegação, persistência, API, analytics, billing, recuperação, timers e renderização. Esse formato aumenta o custo de manutenção e torna arriscada a adição de novos fluxos, como:

- gerar currículo do zero;
- melhorar um currículo existente;
- perguntas de qualificação e aquecimento de lead;
- checkout dedicado;
- novos produtos e entregáveis;
- novas telas de resultado e pós-compra.

Esta spec define uma migração incremental em seis fases. A migração deve preservar as rotas e contratos existentes, usando uma estratégia de compatibilidade e substituição progressiva dos componentes atuais.

## 2. Objetivos

### 2.1 Objetivos principais

1. Reduzir o tamanho e a responsabilidade dos componentes orquestradores.
2. Separar domínio, estado, persistência, integração e apresentação.
3. Permitir que novos fluxos reutilizem shell, billing, session, analytics e componentes de currículo.
4. Manter o comportamento atual durante toda a migração.
5. Melhorar a testabilidade de cada parte isoladamente.
6. Criar pontos de extensão claros para futuras features sem criar uma abstração genérica excessiva.

### 2.2 Não objetivos

Esta spec não autoriza:

- mudança de endpoint da API;
- alteração de payload sem compatibilidade;
- mudança de preço ou catálogo de ofertas;
- mudança de regra de acesso ao currículo;
- mudança de eventos de analytics sem plano de compatibilidade;
- mudança de copy ou estratégia de conversão;
- criação de novos fluxos de produto;
- migração imediata para um estado global único;
- reescrita completa do `ResumePreviewCanvas` em uma única etapa;
- alteração das URLs `/canvas` e `/canvas/resultado`.

## 3. Fontes de verdade

Durante a implementação, os documentos abaixo continuam sendo normativos:

1. `docs/arquitetura-e-produto.md`
2. `docs/infraestrutura-e-operacoes.md`
3. `docs/marketing-e-distribuicao.md`
4. `docs/seo-tecnico.md`
5. `docs/canvas-wizard-ux-rules.md`
6. `docs/feature/plano-profissionalizacao-canvas-applin.md`
7. `docs/applin-offers-pdf-completo-spec.md`

Em caso de conflito, preservar primeiro os contratos operacionais já existentes e registrar qualquer decisão de produto separadamente. Esta spec trata de arquitetura, não substitui as regras de UX, billing ou SEO.

## 4. Estado atual auditado

### 4.1 Componentes centrais

| Arquivo | Situação atual | Direção |
|---|---|---|
| `apps/front/src/components/canvas/CanvasFlow.tsx` | Orquestra wizard, draft, OCR, geração, analytics e shell | Reduzir para composição de hooks e componentes |
| `apps/front/src/components/canvas/ResultFlow.tsx` | Orquestra geração, recuperação, resultado, preview, edição e checkout | Reduzir para composição da tela de resultado |
| `apps/front/src/components/curriculos/GuidedHeroForm.tsx` | Renderiza todas as etapas e possui lógica local de OCR/upload | Dividir por etapa |
| `apps/front/src/components/curriculos/ResumePreviewCanvas.tsx` | Preview, iframe, zoom, fullscreen, edição, template e idioma | Dividir por capacidades |
| `apps/front/src/components/canvas/canvasRecovery.ts` | LocalStorage, IndexedDB, TTL e payloads | Separar adapters e sessão de domínio |
| `apps/front/src/hooks/useCheckout.ts` | Checkout, estado de cupom, billing, attribution e redirect | Preservar API; separar internamente por responsabilidade |

### 4.2 Métricas estruturais atuais

- `CanvasFlow.tsx`: aproximadamente 1.300 linhas.
- `ResultFlow.tsx`: aproximadamente 1.440 linhas.
- `GuidedHeroForm.tsx`: aproximadamente 1.000 linhas.
- `ResumePreviewCanvas.tsx`: aproximadamente 460 linhas.
- Persistência e chaves de sessão estão distribuídas entre vários arquivos.
- Alguns tipos de API e de sessão são declarados localmente nos componentes.

### 4.3 Problemas já observados

- responsabilidades de domínio e UI misturadas;
- funções assíncronas recriadas durante renderização;
- timers sem uma camada comum de lifecycle;
- `Record<string, unknown>` usado em áreas de domínio do currículo;
- parsing de `localStorage` sem schema runtime;
- header de wizard duplicado entre Canvas e resultado;
- eventos de billing com preço no nome;
- testes de `CanvasFlow` com mock incompleto de `react-i18next`;
- erros e warnings de ESLint em componentes do fluxo;
- textos hardcoded no shell do resultado em uma aplicação multilíngue.

## 5. Princípios de implementação

### 5.1 Refatoração incremental

Cada fase deve gerar uma aplicação compilável e executável. Não iniciar uma fase enquanto a anterior não tiver seus critérios de aceite atendidos.

### 5.2 Compatibilidade antes de limpeza

Durante a migração, preservar:

- rotas;
- nomes de `localStorage` e `sessionStorage`;
- formato de `InputPayload`;
- formato do estado persistido de resultado;
- headers de autorização pública;
- endpoints atuais;
- eventos existentes;
- regras de billing;
- comportamento de recuperação e TTL.

### 5.3 Uma fonte de verdade por domínio

O estado deve possuir uma fonte única. Componentes visuais não devem duplicar estado de formulário, sessão, acesso ou checkout sem sincronização explícita.

### 5.4 Dependências apontam para dentro

Componentes de apresentação não devem importar diretamente `api`, `billingService`, `localStorage`, `sessionStorage` ou `trackEvent`. Essas integrações devem ser consumidas por hooks ou serviços.

### 5.5 Tipos explícitos

Não introduzir `any`. Tipos desconhecidos vindos de API/storage devem passar por normalização e validação antes de chegar à UI.

### 5.6 Sem abstração prematura

Extrair primeiro responsabilidades reais do Canvas. Só criar abstrações compartilhadas quando houver pelo menos dois consumidores claros, como Canvas e resultado ou dois futuros fluxos.

## 6. Arquitetura alvo

A estrutura alvo deve ser orientada à feature, sem exigir a migração de todo o frontend:

```text
apps/front/src/features/canvas/
├── domain/
│   ├── canvas.types.ts
│   ├── canvas.constants.ts
│   ├── canvas.steps.ts
│   ├── canvas.schemas.ts
│   └── canvas-events.ts
├── session/
│   ├── canvas-session.storage.ts
│   ├── canvas-draft.storage.ts
│   ├── canvas-session.service.ts
│   └── canvas-session.types.ts
├── generation/
│   ├── resume-generation.service.ts
│   ├── use-resume-generation.ts
│   └── generation.types.ts
├── extraction/
│   ├── resume-extraction.service.ts
│   ├── use-resume-extraction.ts
│   └── extraction.types.ts
├── wizard/
│   ├── CanvasWizard.tsx
│   ├── CanvasStepRenderer.tsx
│   ├── useCanvasWizard.ts
│   ├── canvas-validation.ts
│   └── steps/
│       ├── ResumeMethodStep.tsx
│       ├── ResumeInputStep.tsx
│       ├── JobMethodStep.tsx
│       ├── JobInputStep.tsx
│       ├── LanguageStep.tsx
│       ├── TemplateStep.tsx
│       ├── GenerationModeStep.tsx
│       └── EmailDeliveryStep.tsx
├── result/
│   ├── CanvasResult.tsx
│   ├── useCanvasResult.ts
│   ├── ResultScore.tsx
│   ├── ResultReport.tsx
│   ├── ResultPreview.tsx
│   ├── ResultMobileReveal.tsx
│   ├── ResultCheckoutBar.tsx
│   └── ResultErrorState.tsx
├── preview/
│   ├── ResumePreview.tsx
│   ├── ResumePreviewFrame.tsx
│   ├── ResumePreviewToolbar.tsx
│   ├── ResumePreviewFullscreen.tsx
│   └── ResumePreviewState.ts
├── shell/
│   ├── CanvasShell.tsx
│   ├── CanvasHeader.tsx
│   ├── CanvasStickyFooter.tsx
│   └── CanvasPageFooter.tsx
└── analytics/
    └── canvasAnalytics.ts
```

Os componentes atuais podem funcionar como fachadas durante a migração:

```text
CanvasFlow  → CanvasWizard
ResultFlow  → CanvasResult
```

As rotas continuam importando as fachadas até a migração estar completa.

## 7. Contratos de compatibilidade

### 7.1 Rotas

Preservar exatamente:

- `/canvas`;
- `/canvas/resultado`;
- `/canvas/resultado?resumeId=...&token=...`;
- `/canvas?new=true`.

### 7.2 Storage

Preservar inicialmente as chaves:

- `applin_canvas_input_payload`;
- `applin_canvas_resume_state`;
- `applin-form-draft`;
- `applin_pending_order_id`;
- chaves do contexto do assistente em `sessionStorage`.

Qualquer novo formato deve possuir leitura compatível com o formato anterior. A migração de schema deve ser versionada:

```ts
interface PersistedEnvelope<T> {
  version: number;
  savedAt: number;
  data: T;
}
```

O formato legado não deve ser apagado automaticamente apenas por não possuir `version`.

### 7.3 API

Preservar:

- `POST /resumes/public/extractions`;
- `GET /resumes/public/extractions/:id/status`;
- `POST /resumes/public/generate`;
- `GET /resumes/public/:id`;
- `PATCH /resumes/public/:id`;
- `GET /resumes/public/:id/access`;
- `POST /billing/public-checkout`.

Os serviços frontend devem encapsular esses endpoints, mas não alterá-los nesta refatoração.

### 7.4 Analytics

Os nomes atuais devem continuar sendo emitidos durante a migração. Novos helpers podem encapsulá-los, mas não devem alterar o contrato sem uma decisão específica.

Eventos prioritários a preservar:

- `canvas_viewed`;
- `canvas_step_viewed`;
- `canvas_step_completed`;
- `canvas_step_back_clicked`;
- `canvas_resume_completed`;
- `canvas_job_completed`;
- `canvas_email_completed`;
- `canvas_form_ready`;
- `cv_optimization_started_form`;
- `cv_optimization_started`;
- `cv_optimization_success`;
- `cv_optimization_failed`;
- `paywall_viewed`;
- `checkout_started`.

Eventos cujo nome contém preço, como `click_complete_1900`, devem continuar temporariamente por compatibilidade, mas novos eventos devem usar `offerCode` e propriedades de preço.

## 8. Fases de implementação

## Fase 1 — Segurança estrutural e contratos internos

### Objetivo

Criar a base de tipos, constantes, schemas, adapters e regras de qualidade sem mudar a experiência do usuário.

### Escopo

1. Criar `features/canvas/domain`.
2. Mover `CanvasStep`, `STEPS_ORDER`, `InputPayload`, `ResultPageStatus`, `RevealSection` e tipos relacionados.
3. Centralizar constantes de TTL, limites de arquivo e nomes de storage.
4. Criar schemas para payloads persistidos e respostas públicas relevantes.
5. Criar tipos de domínio para:
   - currículo público;
   - análise ATS;
   - acesso do currículo;
   - estado de geração;
   - sessão persistida;
   - draft do wizard;
   - payload de checkout.
6. Criar funções puras de validação de etapa.
7. Remover imports, funções e props sem uso.
8. Corrigir erros atuais do ESLint.
9. Corrigir mocks de i18n dos testes.

### Regras

- Não alterar a árvore visual.
- Não alterar endpoints.
- Não alterar nomes de eventos.
- Não substituir todos os `Record<string, unknown>` de uma vez; começar pelas fronteiras de API e storage.

### Entregáveis

- tipos centrais importáveis;
- constantes centralizadas;
- schemas runtime;
- relatório de compatibilidade do formato legado;
- ESLint sem erros na área do Canvas;
- testes existentes passando.

### Critérios de aceite

- `npx tsc --noEmit` passa.
- ESLint passa sem errors em `features/canvas`, `components/canvas` e componentes envolvidos.
- Todos os testes atuais passam.
- Um estado legado sem `version` continua sendo lido.
- Um payload inválido é rejeitado com fallback controlado, sem quebrar a página.
- Nenhuma URL, chave de storage ou endpoint é alterado.

## Fase 2 — Shell compartilhado do Canvas

### Objetivo

Eliminar duplicação estrutural entre `/canvas` e `/canvas/resultado`, mantendo o header, progresso, footer e espaçamento coerentes.

### Componentes

#### `CanvasShell`

Responsável apenas por:

- fundo e layout base;
- header;
- conteúdo;
- footer institucional;
- compensação de áreas fixas.

#### `CanvasHeader`

Props mínimas:

```ts
interface CanvasHeaderProps {
  progress: number;
  action: 'exit' | 'new-analysis';
  onExit?: () => void;
}
```

Regras:

- logo com `shrink-0`;
- barra com `flex-1 min-w-0`;
- ação direita com `shrink-0`;
- sem posicionamento absoluto da barra;
- textos traduzidos;
- `progress` entre 0 e 100, normalizado no componente.

#### `CanvasStickyFooter`

Deve suportar os dois usos atuais:

- CTA de avanço do wizard;
- CTA de checkout do resultado.

Não deve conhecer regras de negócio de geração ou billing. Deve apenas renderizar estados e disparar callbacks.

### Estratégia de migração

1. Criar os componentes novos usando o markup atual.
2. Migrar primeiro `/canvas/resultado`.
3. Comparar visualmente e testar mobile.
4. Migrar `/canvas`.
5. Remover duplicações somente após os dois consumidores estarem estáveis.

### Critérios de aceite

- header visualmente equivalente nas duas rotas;
- progresso correto em todos os passos;
- footer não cobre conteúdo;
- teclado e foco mantidos;
- `/canvas?new=true` continua limpando a sessão;
- `Nova análise` continua levando ao fluxo correto;
- nenhuma mudança de metadata ou indexação.

## Fase 3 — Estado e wizard de coleta

### Objetivo

Separar estado do wizard, validação, draft, OCR e renderização das etapas.

### `useCanvasWizard`

Responsável por:

- passo atual;
- avanço e retorno;
- cálculo de progresso;
- estado de saída;
- validação da etapa ativa;
- analytics de navegação;
- reset do wizard.

Não deve chamar API de geração nem manipular IndexedDB diretamente.

### `useCanvasDraft`

Responsável por:

- carregar draft;
- salvar draft com debounce;
- restaurar passo;
- restaurar dados do formulário;
- limpar draft;
- comunicar falhas de storage sem interromper o fluxo.

O arquivo deve continuar sendo tratado por um adapter separado de IndexedDB.

### `useResumeExtraction`

Responsável por:

- hash do arquivo/texto;
- abortar extração anterior;
- iniciar pre-extração;
- consultar status;
- expor `idle`, `processing`, `completed`, `failed`;
- ignorar resposta de uma fonte que deixou de ser ativa.

### Componentes de etapa

Extrair uma etapa por vez, preservando o contrato atual de props. A ordem deve continuar em `STEPS_ORDER`.

Cada etapa deve receber somente dados necessários, por exemplo:

```ts
interface ResumeMethodStepProps {
  value: ResumeSourceMode | null;
  onChange: (value: ResumeSourceMode) => void;
}
```

O componente não deve conhecer `CanvasFlow`, URL, API ou storage.

### Validação

Mover `isStepValid` para uma função pura:

```ts
function isCanvasStepValid(
  step: CanvasStep,
  state: CanvasWizardState,
): boolean;
```

Manter explicitamente o caso `generation_mode`.

### Pontos de atenção

- validar o comportamento de troca de OCR para texto;
- preservar autoavanço após upload quando aplicável;
- preservar foco e scroll;
- preservar personalização por persona;
- não duplicar `email` dentro da etapa e no orquestrador.

### Critérios de aceite

- cada etapa pode ser testada isoladamente;
- o fluxo completo mantém os mesmos oito passos;
- draft e arquivo continuam restaurando corretamente;
- OCR pode ser cancelado ou substituído sem race condition;
- validações existentes permanecem iguais;
- `CanvasFlow` passa a ser principalmente composição.

## Fase 4 — Geração e recuperação de sessão

### Objetivo

Remover API, timeout, persistência do resultado e recuperação de URL de `ResultFlow`.

### `resume-generation.service.ts`

Responsável por:

- construir `FormData`;
- converter arquivo base64 quando necessário;
- enviar `POST /resumes/public/generate`;
- normalizar resposta;
- classificar erros HTTP;
- respeitar `AbortSignal`.

O serviço não deve atualizar React state, router ou analytics.

### `useResumeGeneration`

Responsável por:

- status `idle`, `loading`, `success`, `error`, `aborted`;
- timeout configurável;
- abort controller;
- duração da geração;
- retry controlado;
- resultado normalizado.

### `canvas-session.service.ts`

Responsável por:

- salvar resultado gerado;
- carregar resultado local;
- recuperar resultado remoto por `resumeId` e token;
- limpar sessão;
- verificar TTL;
- migrar formato legado.

### `useCanvasResultSession`

Responsável por decidir a origem da sessão:

1. parâmetros de recuperação na URL;
2. sessão local válida;
3. payload temporário de geração;
4. redirecionamento para `/canvas`.

Essa ordem deve ser testada explicitamente.

### Reveal

Extrair `useResultReveal` para controlar:

- ordem de seções;
- intervalos;
- cancelamento no unmount;
- estado final `complete`.

Não usar `setTimeout` solto no componente sem cleanup.

### Critérios de aceite

- geração e recuperação produzem o mesmo resultado atual;
- timeout não deixa timers ativos após desmontagem;
- abort de uma geração não sobrescreve uma nova geração;
- sessão local expirada é removida de forma compatível;
- recuperação pública continua aceitando token pelo header correto;
- estado de erro continua exibindo as mesmas ações;
- payload enviado permanece equivalente ao atual.

## Fase 5 — Tela de resultado e conversão

### Objetivo

Dividir `ResultFlow` por responsabilidade visual e de domínio, mantendo o contrato de resultado e checkout.

### `CanvasResult`

Responsável somente por compor:

- `ResultScore`;
- `ResultReport`;
- `ResultPreview`;
- `ResultErrorState`;
- `ResultCheckoutBar`;
- estado mobile de progressive disclosure.

### `ResultScore`

Recebe:

```ts
interface ResultScoreProps {
  analysis: ResumeAnalysis | null;
  status: ResultPageStatus;
  revealed: boolean;
}
```

Não deve iniciar checkout, salvar storage ou chamar API.

### `ResultReport`

Responsável por:

- melhorias;
- palavras-chave;
- relatório completo bloqueado;
- estados skeleton;
- callbacks de feature bloqueada.

O relatório deve receber dados normalizados, não `Record<string, unknown>` bruto.

### `ResultPreview`

Responsável por compor o preview do currículo e seus callbacks de edição. A regra de permissão deve ser recebida via `ResumeAccess`.

### `ResultCheckoutBar`

Responsável somente por:

- CTA COMPLETE;
- downsell PDF_ONLY;
- cupom;
- estados de processamento;
- acessibilidade do footer fixo.

O checkout deve ser fornecido por callback ou hook de domínio, não importado diretamente pela camada visual.

### `useResultActions`

Centralizar ações como:

- editar currículo;
- trocar template;
- trocar idioma;
- clicar em feature bloqueada;
- iniciar oferta.

O hook deve manter os eventos atuais e permitir testar cada ação sem renderizar a tela inteira.

### Critérios de aceite

- resultado continua exibindo score, preview, melhorias, keywords e relatório;
- mobile continua revelando detalhes por scroll ou CTA;
- checkout COMPLETE e PDF_ONLY continuam funcionando;
- cupom continua funcionando apenas na oferta correta;
- permissões de edição e download permanecem iguais;
- eventos atuais continuam com payload equivalente;
- a composição final fica legível e sem lógica assíncrona extensa.

## Fase 6 — Preview e edição do currículo

### Objetivo

Separar o preview visual das capacidades de edição, fullscreen e controles, reduzindo o acoplamento de `ResumePreviewCanvas`.

### Componentes

#### `ResumePreviewFrame`

- iframe;
- carregamento;
- erro e retry;
- altura de página;
- página atual.

#### `ResumePreviewToolbar`

- ações de editar;
- template;
- idioma;
- descrição da vaga;
- download/paywall.

#### `ResumePreviewControls`

- zoom;
- navegação de páginas;
- modo original/otimizado;
- fullscreen.

#### `ResumePreviewFullscreen`

- portal/modal;
- ciclo de vida do iframe fullscreen;
- zoom específico;
- fechamento por teclado.

#### `ResumePreviewState`

Hook ou reducer para:

- `previewMode`;
- `zoom`;
- `fullscreenZoom`;
- `pageCount`;
- `iframeHeight`;
- `isFullscreenOpen`;
- loading e retry.

### Compatibilidade da API pública

Durante a fase de migração, manter a assinatura pública atual de `ResumePreviewCanvas`. Internamente, o componente pode delegar para os componentes menores.

Somente depois de todos os consumidores serem migrados avaliar uma nova API mais específica.

### Critérios de aceite

- preview otimizado e original permanecem equivalentes;
- zoom e fullscreen funcionam em desktop e mobile;
- edição básica continua salvando via token;
- tabs bloqueadas continuam iniciando checkout;
- troca de template respeita `canChangeTemplate`;
- retry de iframe continua funcionando;
- nenhum download ou permissão é ampliado acidentalmente.

## 9. Camada de analytics

Criar um facade em `features/canvas/analytics/canvasAnalytics.ts`.

Exemplo de contrato:

```ts
interface CanvasAnalytics {
  viewStep(step: CanvasStep | 'result', context?: CanvasAnalyticsContext): void;
  completeStep(step: CanvasStep, context?: CanvasAnalyticsContext): void;
  startGeneration(context: GenerationAnalyticsContext): void;
  generationSucceeded(context: GenerationAnalyticsContext): void;
  generationFailed(context: GenerationFailureAnalyticsContext): void;
  startCheckout(context: CheckoutAnalyticsContext): void;
}
```

Regras:

- preservar nomes legados;
- normalizar propriedades comuns;
- não incluir e-mail, token ou conteúdo de currículo;
- não usar preço no nome de novos eventos;
- manter `offerCode`, `billingRegion`, `resumeId` e `atsScore` quando permitidos;
- garantir eventos de etapa idempotentes por visita.

## 10. Camada de billing

O hook `useCheckout` deve permanecer compatível durante as fases 1–5. A refatoração interna recomendada é:

```text
useCheckout
├── useCheckoutState
├── checkout.service
├── checkout.storage
├── checkout.analytics
└── checkout.redirect
```

Não alterar nesta spec:

- seleção de Mercado Pago/Stripe;
- oferta COMPLETE/PDF_ONLY;
- cupom administrativo;
- callback de sessão expirada;
- persistência do pedido pendente;
- URL de retorno.

## 11. Estratégia de testes

### 11.1 Testes de domínio

Adicionar testes puros para:

- ordem de etapas;
- progresso;
- validação de cada etapa;
- classificação de erros;
- TTL;
- migração de storage legado;
- normalização de respostas.

### 11.2 Testes de hooks

Cobrir:

- restauração e salvamento de draft;
- cancelamento de extração;
- geração abortada;
- timeout;
- recuperação local;
- recuperação por URL;
- reveal com cleanup;
- checkout em cada oferta.

### 11.3 Testes de componentes

Cada etapa deve verificar:

- renderização;
- callback de mudança;
- estado selecionado;
- estado de erro;
- acessibilidade básica.

### 11.4 Testes de contrato

Manter testes que confirmem:

- `FormData` enviado ao endpoint;
- headers de edição pública;
- campos de checkout;
- eventos críticos;
- chaves de storage.

### 11.5 Regra de regressão

Nenhuma fase pode ser considerada pronta com teste global quebrado. Warnings de `act()` devem ser tratados progressivamente, mas falhas de suite e erros de lint devem bloquear a conclusão da fase.

## 12. Observabilidade e rollout

Cada fase deve ser implementada atrás de uma migração interna, não necessariamente de feature flag de usuário.

Antes e depois de cada fase registrar:

- build;
- TypeScript;
- ESLint;
- testes unitários;
- testes do Canvas;
- fluxo manual mobile;
- fluxo manual desktop;
- geração com arquivo;
- geração com texto;
- recuperação por refresh;
- recuperação por URL;
- checkout COMPLETE;
- checkout PDF_ONLY.

Se for necessário comparar implementação antiga e nova, utilizar uma flag somente de desenvolvimento ou ambiente de staging. Não adicionar bifurcação permanente na produção sem necessidade.

## 13. Ordem e dependências

```text
Fase 1 — Contratos
        ↓
Fase 2 — Shell compartilhado
        ↓
Fase 3 — Wizard e estado de coleta
        ↓
Fase 4 — Geração e sessão
        ↓
Fase 5 — Resultado e conversão
        ↓
Fase 6 — Preview e edição
```

Dependências:

- Fase 2 depende dos tipos e contratos da Fase 1.
- Fase 3 depende do storage e domínio da Fase 1.
- Fase 4 depende da sessão e dos tipos da Fase 1.
- Fase 5 depende da geração/sessão da Fase 4.
- Fase 6 pode começar parcialmente antes da Fase 5, mas sua integração final depende da nova composição do resultado.

## 14. Definition of Done global

A refatoração será considerada concluída quando:

- `CanvasFlow` não contiver implementação direta de storage, API de geração ou lógica extensa de OCR;
- `ResultFlow` não contiver implementação extensa de geração, recuperação ou markup de todos os blocos do resultado;
- shell de Canvas e resultado for compartilhado;
- cada etapa do wizard possuir componente testável;
- sessão e draft possuírem adapters tipados;
- geração possuir serviço/hook isolado;
- resultado possuir componentes de score, relatório, preview e checkout;
- preview possuir capacidades separadas internamente;
- rotas e contratos públicos forem preservados;
- TypeScript, ESLint, build e testes passarem;
- não existirem regressões nos fluxos de geração, recuperação, edição ou checkout.

## 15. Decisões que exigem aprovação antes da implementação

As decisões abaixo não devem ser inferidas durante a execução:

1. Se a pasta definitiva será `features/canvas` ou `components/canvas` com subpastas.
2. Se os tipos de currículo serão formalizados agora ou em uma fase posterior.
3. Se a migração de eventos com preço será feita nesta refatoração ou em projeto separado.
4. Se o novo shell deve substituir também `CanvasFooter` ou apenas compartilhar header/sticky footer.
5. Se os novos schemas serão implementados com Zod ou outro mecanismo aprovado pelo projeto.
6. Se a futura tela de checkout será parte de `features/billing` ou de uma feature própria.

Até que essas decisões sejam tomadas, a implementação deve usar a opção de menor risco: preservar nomes existentes, adicionar adapters e evitar mudanças de contrato.

## 16. Resultado esperado

Ao final, o Canvas atual continuará sendo o mesmo produto para o usuário, mas a arquitetura passará a permitir que novos fluxos sejam compostos a partir de capacidades existentes:

```text
Fluxo de otimização atual
  ├── CanvasShell
  ├── CanvasWizard
  ├── ResumeExtraction
  ├── ResumeGeneration
  ├── CanvasResult
  ├── ResumePreview
  └── Checkout

Fluxos futuros
  ├── Gerar currículo do zero
  ├── Melhorar currículo
  ├── Perguntas de qualificação
  ├── Checkout dedicado
  └── Novos produtos de carreira
```

O princípio central é reutilizar capacidades, não reutilizar um componente gigante. Cada novo fluxo deve compor apenas o shell, os hooks e os serviços necessários para seu caso.
