# Jornada de Geracao de Curriculo no Applin

Guia completo da experiencia atual de geracao de curriculos no Applin.

Este documento foi escrito para dois publicos ao mesmo tempo:

- produto, operacao, suporte e negocio
- engenharia, frontend, backend e arquitetura

Data de referencia: `2026-04-24`

---

## 1. O que este fluxo faz

O fluxo de geracao do Applin transforma um curriculo existente em uma versao otimizada para uma vaga especifica.

Na pratica, o usuario:

1. entra em `/curriculos`
2. cola a vaga
3. envia um PDF, DOCX ou texto
4. escolhe o idioma final
5. autentica se necessario
6. recebe uma versao ATS gerada pela API
7. revisa tudo em preview fiel ao PDF
8. faz ajustes
9. exporta o PDF final

Esse fluxo foi desenhado para reduzir perda de contexto, acelerar conversao e aumentar confianca antes da exportacao.

---

## 2. Visao nao tecnica: como o usuario percebe a experiencia

### Entrada

O usuario nao precisa montar um curriculo do zero.

Ele informa:

- a vaga desejada
- o curriculo que ja possui
- o idioma em que quer o resultado

### Analise inicial

O sistema mostra mensagens que explicam o valor da analise:

- ajuste para leitura rapida de recrutadores
- alinhamento com palavras-chave da vaga
- legibilidade para sistemas ATS

### Login no momento certo

Se o usuario ainda nao estiver logado, ele nao perde o que ja digitou.

O sistema:

- salva o rascunho
- abre um modal de autenticacao
- retoma o fluxo automaticamente depois do login

### Revisao antes de baixar

Depois da geracao, o usuario ja ve um preview de alta fidelidade.

Isso permite:

- revisar o conteudo
- trocar template
- ajustar campos manualmente
- ver o resultado visual antes do PDF final

### Exportacao

Antes de liberar o arquivo, o sistema confirma:

- se o usuario ainda tem creditos
- se o template escolhido esta liberado para o plano atual

---

## 3. Visao tecnica resumida

O fluxo atual combina:

- frontend React/Next na rota `/curriculos`
- persistencia local de rascunho
- autenticacao local e Google
- API NestJS para geracao, preview e PDF
- renderer de templates no backend

Sequencia resumida:

1. front salva draft
2. usuario autentica se necessario
3. API gera resume ATS
4. front carrega `resume.data`
5. front pede `preview-html`
6. usuario edita
7. front autosalva com `PATCH`
8. front revalida creditos
9. API gera PDF
10. front busca URL assinada de download

---

## 4. Estados da jornada no frontend

O fluxo de `/curriculos` foi organizado como uma maquina de estados para reduzir inconsistencias.

### `IDLE_DRAFT`

Estado inicial.

Objetivo:

- capturar `jobDescription`
- capturar `file` ou `rawText`
- capturar `targetLanguage`

### `ANALYZING`

Estado intermediario de valor percebido.

Objetivo:

- mostrar progresso
- reforcar a dor do ATS
- preparar possivel interrupcao de auth

### `AUTH_PENDING`

Estado de autenticacao.

Objetivo:

- abrir modal
- nao perder draft
- retornar para o mesmo fluxo apos login

### `RECOVERY_SYNC`

Estado de retomada.

Objetivo:

- recuperar draft local
- sincronizar sessao
- disparar geracao para a API

### `REVIEW_MODE`

Estado de revisao do curriculo.

Objetivo:

- mostrar preview high-fidelity
- permitir edicao
- autosalvar alteracoes

### `FINAL_GEN`

Estado final de exportacao.

Objetivo:

- congelar conteudo
- gerar PDF
- liberar download

---

## 5. Dados capturados no inicio

O front coleta tres insumos principais:

- `jobDescription`
- `resumeFile` ou `rawText`
- `targetLanguage`

Idiomas suportados:

- `pt`
- `en`
- `es`

Importante:

- essa escolha de idioma vale hoje para todos os planos, inclusive `FREE`

---

## 6. Persistencia local e recuperacao

Para evitar perda de dados, o fluxo salva um rascunho local.

### Onde o rascunho fica

- `localStorage` para os dados estruturados do draft
- `IndexedDB` para o arquivo quando o navegador consegue persisti-lo

### O que e salvo

- estado atual da jornada
- descricao da vaga
- idioma
- template selecionado
- texto bruto, quando existir
- metadados do arquivo
- edicoes locais
- sinal de retomada apos autenticacao

### Regra de arquivo

- arquivos pequenos podem ser persistidos no `IndexedDB`
- arquivos grandes podem ficar apenas com metadados
- se o binario nao puder ser recuperado depois, o sistema restaura a vaga e pede reupload

### TTL

- o draft expira para evitar reuso incorreto de dados antigos

---

## 7. Autenticacao dentro do fluxo

O login foi trazido para dentro da experiencia de geracao.

### Quando acontece

Depois do usuario ja informar a vaga e o curriculo, mas antes da geracao protegida.

### Por que isso importa

Porque o usuario ja investiu contexto antes de criar conta. O login passa a funcionar como desbloqueio da entrega, nao como barreira inicial.

### Comportamento tecnico

- o front persiste o draft
- abre modal
- o usuario autentica por email/senha ou Google
- a sessao volta com `user`, `credits` e `accountPlan`
- o fluxo retoma para gerar o curriculo

---

## 8. Endpoints principais usados na jornada

### Cadastro e sessao

- `POST /users`
- `POST /auth/login`
- `GET /auth/me`
- `GET /users/me/credits`

### Geracao

- `POST /resumes/generate-from-file`
- `POST /resumes/generate`
- `GET /resumes/:id`

### Revisao

- `PATCH /resumes/:id`
- `POST /resumes/:id/preview-html`

### Exportacao

- `POST /resumes/:id/pdf`
- `GET /resumes/:id/download-url`

---

## 9. Como a geracao ATS funciona

Existem dois cenarios principais.

### Cenario A - usuario envia arquivo ou texto

O front usa:

- `POST /resumes/generate-from-file`

O backend:

1. recebe o arquivo ou o texto
2. extrai a estrutura do curriculo
3. interpreta a vaga
4. aplica a otimizacao ATS
5. cria um `candidate_profile` e um `resume`

### Cenario B - usuario ja possui perfil base

O front usa:

- `POST /resumes/generate`

O backend:

1. reutiliza `masterData`
2. gera nova variante para a vaga recebida
3. persiste um novo `resume`

### Regras dessa etapa

- consome 1 credito por geracao
- valida ownership
- faz refund em falha apos consumo
- respeita idioma escolhido

---

## 10. O que e o preview high-fidelity

O preview nao e uma aproximacao generica do PDF.

Ele foi desenhado para ser uma representacao fiel do renderer do backend.

### Como funciona

O frontend envia:

- `resumeId`
- `templateId`
- `resumeData` opcional com overrides locais

Para o endpoint:

- `POST /resumes/:id/preview-html`

O backend:

1. aplica a strategy do template
2. usa o mesmo motor visual da geracao final
3. devolve HTML pronto

O frontend:

- injeta esse HTML em `iframe`

### Beneficio

Isso reduz o risco de o usuario aprovar um preview e receber um PDF diferente do que viu.

---

## 11. Como a edicao funciona

O usuario pode editar o curriculo antes da exportacao.

### Tipos de edicao atuais

- nome
- titulo
- resumo
- alteracoes estruturais no JSON completo do curriculo

### Estrategia de estado

O frontend trabalha com:

- `previewData`
- `inlineEdits`
- `selectedTemplate`
- `lastSavedAt`

### Fluxo das alteracoes

1. o usuario altera algo
2. o front aplica no draft local
3. o preview e recalculado
4. um autosave com debounce persiste via `PATCH /resumes/:id`

### Por que isso e importante

- reduz perda de conteudo
- reduz necessidade de botao "Salvar"
- mantem o backend como fonte de verdade antes da exportacao

---

## 12. Como a troca de template funciona

O usuario pode alternar o template durante a revisao.

Templates suportados hoje:

- `harvard`
- `minimalist`
- `professional`
- `linkedin`
- `modern`

### Regra tecnica

A troca de template muda o renderer do preview, nao o conteudo base do curriculo.

Isso significa:

- `resume.data` continua o mesmo
- o layout e a strategy visual mudam

### Regra de negocio

Nem todo template esta liberado para todo plano.

- `FREE`: `minimalist`
- `CLASSIC`: `minimalist`, `harvard`, `professional`
- `ELITE`: todos

---

## 13. Quando o curriculo e "congelado" para o PDF

O ponto de congelamento acontece no clique de exportacao.

Sequencia:

1. o front verifica se existem edicoes pendentes
2. faz flush do autosave
3. revalida saldo e plano
4. resolve o template final permitido
5. chama `POST /resumes/:id/pdf`
6. solicita a URL de download

Esse passo e critico porque garante que:

- o PDF final reflita a ultima versao salva
- o usuario nao exporte algo desatualizado por causa de dirty state local

---

## 14. Como creditos e plano afetam a experiencia

### Creditos

- sem credito, nao ha nova geracao ATS
- a UI deve avisar e direcionar para compra

### Plano

O plano afeta principalmente:

- disponibilidade de templates
- possibilidades premium de uso

### O que nao deve mais ser comunicado como restricao premium

- idioma

Hoje `FREE` pode usar:

- portugues
- ingles
- espanhol

---

## 15. Fluxo tecnico ponta a ponta

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant F as Front /curriculos
    participant S as Draft Storage
    participant API as NestJS API

    U->>F: Preenche vaga, idioma e arquivo/texto
    F->>S: Salva draft local
    F->>F: ANALYZING

    alt Usuario nao autenticado
        F->>F: AUTH_PENDING
        F->>S: Persiste draft
        U->>API: Login
        API-->>F: Sessao + credits + accountPlan
    end

    F->>API: POST /resumes/generate-from-file ou /generate
    API-->>F: candidateId + resumeId
    F->>API: GET /resumes/:id
    API-->>F: resume.data
    F->>F: REVIEW_MODE

    F->>API: POST /resumes/:id/preview-html
    API-->>F: html fiel ao PDF

    U->>F: Edita conteudo
    F->>S: Salva draft
    F->>API: PATCH /resumes/:id

    U->>F: Exportar
    F->>API: GET /users/me/credits
    F->>API: POST /resumes/:id/pdf
    F->>API: GET /resumes/:id/download-url
    API-->>F: url assinada
```

---

## 16. Instrucoes nao tecnicas para operacao e suporte

### Se o usuario disser "perdi meu curriculo ao logar"

Verificar:

- se o rascunho textual voltou
- se o arquivo foi grande demais para ser recuperado
- se o sistema esta pedindo reupload por falta do blob persistido

### Se o usuario disser "o preview nao bate com o PDF"

Verificar:

- se o preview foi gerado por `preview-html`
- se havia edits pendentes antes da exportacao
- se o template escolhido estava permitido para o plano

### Se o usuario disser "nao consigo exportar"

Verificar:

- saldo de creditos
- plano da conta
- template selecionado
- falha de autosave antes do `POST /pdf`

### Se o usuario disser "quero gerar em ingles no plano gratis"

Resposta correta:

- isso e suportado
- a restricao atual do plano gratis esta nos templates, nao no idioma

---

## 17. Instrucoes tecnicas para times de produto e engenharia

### Produto

- nao tratar `/gerar` como pagina principal
- nao comunicar idioma como beneficio premium
- reforcar preview fiel como diferencial
- usar a etapa de auth como desbloqueio de valor, nao como barreira fria

### Frontend

- usar `/curriculos` como jornada principal
- manter o draft persistido
- usar `preview-html` como fonte do preview visual
- flushar autosave antes da exportacao

### Backend

- manter renderer como fonte canonica visual
- manter restricoes de template por plano
- manter refund em falha de geracao
- manter ownership em todos os recursos

### Suporte

- saber distinguir problema de login, de draft, de credito, de template e de exportacao

---

## 18. Checklist rapido de consistencia

- rota principal: `/curriculos`
- `/gerar`: apenas redirect
- `FREE` suporta `pt`, `en`, `es`
- preview high-fidelity via backend
- autosave antes do PDF
- validacao de creditos antes de exportar
- template final depende do plano
- download via URL assinada

---

## 19. Resumo final

O fluxo atual do Applin foi desenhado para equilibrar conversao, seguranca e fidelidade visual.

Do ponto de vista do usuario, a experiencia e simples:

- enviar curriculo
- colar vaga
- revisar
- baixar

Do ponto de vista tecnico, a jornada depende de uma orquestracao precisa:

- draft local
- auth integrada
- geracao ATS
- preview canonicamente renderizado
- autosave
- validacao de plano e credito
- PDF final com download seguro

Esse e o fluxo que deve ser usado como referencia para futuras evolucoes do produto, da landing e da API.
