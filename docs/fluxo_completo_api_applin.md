# Fluxo Completo da API Applin

Documento de referencia tecnica e de negocio para a jornada atual de geracao de curriculos ATS no Applin.

Data de referencia: `2026-04-24`

---

## 1. Visao Geral do Produto

O Applin opera hoje com quatro eixos principais:

- autenticacao e sessao do usuario
- perfil base do candidato (`candidate_profile`)
- variantes de curriculo (`resumes`)
- monetizacao por `credits` e `accountPlan`

Na jornada atual do site, a entrada principal de geracao acontece na rota `/curriculos`, nao em `/gerar`. A rota `/gerar` existe apenas como redirect de compatibilidade.

O fluxo completo combina:

1. captura da vaga e do curriculo no front
2. interrupcao de autenticacao quando necessario
3. geracao ATS no backend
4. preview HTML fiel ao PDF
5. edicao com autosave
6. exportacao final com validacao de plano e creditos

---

## 2. Regras de Negocio Atuais

### 2.1 Creditos

- o campo oficial de saldo no backend e `credits`
- novo usuario inicia com `credits: 1`
- cada geracao ATS consome `1` credito
- se houver falha apos consumo de credito, o backend executa refund

### 2.2 Plano da conta

Campo oficial: `accountPlan`

Valores suportados:

- `FREE`
- `CLASSIC`
- `ELITE`

### 2.3 Idioma

Regra atual:

- `FREE`, `CLASSIC` e `ELITE` podem escolher `pt`, `en` ou `es`
- a antiga regra que forcava `targetLanguage='pt'` para `FREE` nao se aplica mais

### 2.4 Templates por plano

As restricoes de template continuam valendo no preview canonicamente renderizado e no PDF final:

- `FREE`: `minimalist`
- `CLASSIC`: `minimalist | harvard | professional`
- `ELITE`: `minimalist | harvard | professional | linkedin | modern`

### 2.5 Ownership e seguranca

- leitura, edicao, preview, renderizacao e exclusao de curriculos exigem ownership do recurso
- PDFs ficam em storage privado
- download e sempre feito via URL assinada

---

## 3. Entidades Principais

### 3.1 Users

Responsavel por:

- identidade
- credenciais
- saldo (`credits`)
- plano (`accountPlan`)

### 3.2 Candidate Profile

Responsavel por:

- `masterData` estruturado do candidato
- base para geracoes futuras via `POST /resumes/generate`

### 3.3 Resumes

Representa snapshots de curriculo gerados ou editados.

Campos relevantes:

- `data`
- `jobDescription`
- `targetLanguage`
- `contentVersion`
- `pdfStatus`
- `pdfTemplate`
- `pdfVersion`
- `pdfGeneratedAt`

Estados de PDF:

- `not_generated`
- `ready`
- `stale`
- `failed`

Regra importante:

- qualquer alteracao persistida em `resume.data` invalida o PDF atual e marca nova necessidade de renderizacao

---

## 4. Mapa de Endpoints Envolvidos na Jornada

### Auth

- `POST /auth/login`
- `GET /auth/google`
- `GET /auth/google/callback`
- `GET /auth/me`
- `POST /auth/logout`

### Users

- `POST /users`
- `GET /users/me/credits`

### Candidate Profile

- `GET /candidate-profile`
- `PATCH /candidate-profile`

### Resumes

- `POST /resumes/generate`
- `POST /resumes/generate-from-file`
- `GET /resumes/:id`
- `PATCH /resumes/:id`
- `POST /resumes/:id/preview-html`
- `POST /resumes/:id/pdf`
- `GET /resumes/:id/download-url`
- `DELETE /resumes/:id`

### Billing

- `POST /billing/checkout`
- `POST /billing/webhook`
- `GET /billing/history`

---

## 5. Jornada Completa do Usuario e da API

## Etapa 0 - Bootstrap da aplicacao

O frontend pode carregar configuracoes remotas com:

- `GET /app/config`

Objetivo:

- obter `supportUrl`
- obter pacotes e precos configurados no backend

---

## Etapa 1 - Inicio da jornada em `/curriculos`

O usuario acessa a pagina principal de geracao e informa:

- descricao da vaga (`jobDescription`)
- arquivo PDF/DOCX ou texto bruto do curriculo
- idioma alvo (`pt`, `en` ou `es`)

No frontend, esse momento corresponde ao estado de rascunho.

Estados iniciais esperados:

- `IDLE_DRAFT`
- depois `ANALYZING`

Persistencia local:

- `localStorage` para rascunho estruturado
- `IndexedDB` para arquivo quando o navegador consegue manter o blob
- arquivos grandes podem cair em modo `metadata_only`

Resultado de negocio:

- o usuario nao perde o contexto ao entrar, autenticar ou voltar para a rota

---

## Etapa 2 - Interrupcao estrategica para autenticacao

Se o usuario ainda nao estiver autenticado, o fluxo entra em:

- `AUTH_PENDING`

Comportamento esperado:

1. o front salva o rascunho local
2. abre modal de login/cadastro
3. usuario pode autenticar por email/senha ou Google
4. apos autenticacao, o front volta para `/curriculos`
5. o sistema retoma automaticamente a jornada

Importante:

- o login enriquecido ja ajuda a hidratar `user`, `credits` e `accountPlan`
- `GET /auth/me` tambem devolve snapshot de saldo e plano
- o redirect final do fluxo atual precisa apontar para `/curriculos`, nao para `/gerar`

Resultado de negocio:

- a autenticacao funciona como desbloqueio da experiencia, nao como saida do funil

---

## Etapa 3 - Geracao ATS

Existem dois caminhos de backend:

### 3.1 Fluxo unificado com arquivo ou texto

Endpoint:

- `POST /resumes/generate-from-file`

Uso:

- recebe `file` ou `rawText`
- recebe `jobDescription`
- recebe `targetLanguage`
- extrai estrutura
- cria ou atualiza a base necessaria
- gera o resume ATS

### 3.2 Fluxo a partir de perfil existente

Endpoint:

- `POST /resumes/generate`

Uso:

- parte de um `candidate_profile` existente
- reaproveita `masterData`
- gera nova variante para outra vaga

Regras de negocio dessa etapa:

1. ownership e validado
2. a descricao da vaga e obrigatoria
3. 1 credito e consumido por geracao
4. em falha apos consumo, ha refund
5. `FREE` pode gerar em `pt`, `en` e `es`

Resultado de negocio:

- o usuario sai da etapa de entrada com um `resumeId` e um snapshot ATS inicial

---

## Etapa 4 - Carregamento do resume e entrada em revisao

Depois da geracao, o frontend busca o resume persistido:

- `GET /resumes/:id`

O fluxo entra em:

- `REVIEW_MODE`

O frontend passa a trabalhar com:

- `previewData`
- `inlineEdits`
- `selectedTemplate`
- `resumeId`

Resultado de negocio:

- o usuario ve o curriculo gerado antes da exportacao final

---

## Etapa 5 - Preview HTML fiel ao PDF

Este e o ponto mais importante da arquitetura visual atual.

Endpoint:

- `POST /resumes/:id/preview-html`

Objetivo:

- gerar um HTML de preview usando o mesmo pipeline visual do PDF final

O endpoint aceita:

- `templateId`
- `resumeData` opcional como override sem persistencia

Isso permite:

- trocar template no front sem salvar imediatamente
- testar edits locais no preview
- manter alta fidelidade entre preview e PDF final

Motor tecnico:

- strategies de template do backend
- `TemplateRendererService`
- `PdfRendererService.previewHtmlFromResume(...)`

Resultado de negocio:

- o usuario revisa algo visualmente muito proximo do PDF que sera baixado

---

## Etapa 6 - Edicao local com autosave

No modo de revisao, o usuario pode editar:

- campos rapidos como nome, titulo e resumo
- estrutura completa via edicao avancada do `resumeData`

Estrategia atual do frontend:

1. aplica edits primeiro no draft local
2. atualiza o preview visual
3. agenda autosave com debounce
4. persiste via `PATCH /resumes/:id`

Endpoint:

- `PATCH /resumes/:id`

Consequencias tecnicas:

- o backend invalida o PDF antigo
- o resume passa a refletir a nova versao de conteudo

Resultado de negocio:

- o usuario nao precisa clicar manualmente em "salvar" a cada alteracao
- o sistema reduz risco de perda de edicao

---

## Etapa 7 - Validacao de plano e creditos antes da exportacao

Antes de liberar a exportacao final, o sistema precisa validar:

- se o usuario ainda possui `credits`
- se o `templateId` escolhido e permitido para o `accountPlan`

Validacao recomendada no fluxo:

1. verificar snapshot local de `credits`
2. revalidar no backend via `GET /users/me/credits` quando necessario
3. resolver o template final permitido
4. impedir exportacao se o saldo for zero ou se o template nao for permitido

Observacao:

- o frontend pode mostrar preview em template mais rico em alguns contextos de upsell, mas o backend continua sendo a autoridade final para o template de exportacao

---

## Etapa 8 - Congelamento do conteudo e geracao final do PDF

O momento de "congelar" o curriculo para exportacao acontece no clique de exportar.

Sequencia recomendada:

1. flush das edicoes pendentes
2. `PATCH /resumes/:id` se houver dirty state
3. revalidacao de creditos e plano
4. `POST /resumes/:id/pdf`
5. `GET /resumes/:id/download-url`

Endpoint principal:

- `POST /resumes/:id/pdf`

Depois:

- `GET /resumes/:id/download-url`

Resultado de negocio:

- o usuario baixa um PDF coerente com o ultimo estado salvo do curriculo

---

## Etapa 9 - Download do arquivo

O download nao vem na resposta do `POST /pdf`.

O fluxo correto e:

1. gerar ou reaproveitar o PDF
2. solicitar URL assinada
3. abrir o download

Endpoint:

- `GET /resumes/:id/download-url`

Resultado:

- acesso temporario e seguro ao arquivo privado

---

## Etapa 10 - Dashboard e reutilizacao

Depois de criado, o resume passa a integrar o dashboard do usuario.

Usos comuns:

- revisar versoes anteriores
- apagar curriculos antigos
- gerar novas variantes para outras vagas
- exportar novamente quando o PDF ainda estiver valido

---

## Etapa 11 - Compra de creditos e promocao de plano

Quando o usuario fica sem creditos:

1. frontend chama `POST /billing/checkout`
2. usuario paga no gateway
3. gateway chama `POST /billing/webhook`
4. backend credita saldo e atualiza plano de forma atomica

Resultado de negocio:

- saldo e plano sao sincronizados sem risco de dupla aplicacao por eventos repetidos

---

## 6. Fluxo Tecnico Resumido da Jornada Atual

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant F as Front /curriculos
    participant LS as localStorage/IndexedDB
    participant API as Applin API

    U->>F: Preenche vaga + arquivo/texto + idioma
    F->>LS: Salva draft local
    F->>F: ANALYZING

    alt nao autenticado
        F->>F: AUTH_PENDING
        F->>LS: Persiste draft
        U->>API: Login
        API-->>F: Sessao + user + credits + accountPlan
    end

    F->>API: POST /resumes/generate-from-file ou /generate
    API-->>F: candidateId + resumeId
    F->>API: GET /resumes/:id
    API-->>F: resume.data
    F->>F: REVIEW_MODE

    F->>API: POST /resumes/:id/preview-html
    API-->>F: html fiel ao renderer

    U->>F: Edita conteudo
    F->>F: Atualiza draft local
    F->>API: PATCH /resumes/:id

    U->>F: Exportar PDF
    F->>API: GET /users/me/credits
    F->>API: POST /resumes/:id/pdf
    F->>API: GET /resumes/:id/download-url
    API-->>F: URL assinada
```

---

## 7. Riscos e Cuidados Operacionais

- documentacao antiga ainda pode mencionar `/gerar` como rota principal; isso esta desatualizado
- documentacao antiga tambem pode dizer que `FREE` gera apenas em portugues; isso esta incorreto
- se o frontend montar preview em JSX sem passar pelo renderer canonicamente usado no backend, ha risco de divergencia visual com o PDF
- se o autosave falhar silenciosamente, o usuario pode exportar uma versao desatualizada; o fluxo precisa flush antes do `POST /pdf`
- template e credito devem sempre ser validados pelo backend, nao apenas pela UI

---

## 8. Resumo Executivo

O fluxo real do Applin hoje e:

1. o usuario entra em `/curriculos`
2. informa vaga, curriculo e idioma
3. autentica se necessario
4. o backend gera um resume ATS consumindo credito
5. o frontend entra em revisao com preview HTML fiel ao renderer do PDF
6. o usuario edita com autosave
7. o sistema revalida saldo e template
8. o backend gera o PDF final
9. o usuario baixa o arquivo por URL assinada

Esse desenho reduz perda de contexto, melhora a fidelidade visual do preview e mantem o backend como autoridade para monetizacao, ownership e renderizacao final.
