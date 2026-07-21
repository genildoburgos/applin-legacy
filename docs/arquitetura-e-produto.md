# Documentação do Sistema: Arquitetura e Produto — Applin

## O que é o Applin?
O **Applin** é uma plataforma Micro-SaaS transacional de otimização de currículos para sistemas de recrutamento automatizados (ATS). A plataforma permite que os candidatos adaptem seus perfis profissionais a vagas de emprego específicas em tempo real, utilizando Inteligência Artificial (Google Gemini) para injetar competências e formatar o currículo sem adulterar ou inventar dados factuais.

## Modelo de Negócios (Single-Checkout Transacional)
O Applin opera em um modelo transacional puro por uso (**single-checkout**), reduzindo fricção ao máximo e evitando planos de assinatura ou mensalidades recorrentes:
1.  **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via arquivo PDF/DOCX ou texto) e a descrição da vaga desejada. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto com um score básico de compatibilidade ATS.
2.  **Paywall de Desbloqueio (R$ 19,00):** Detalhes da análise (palavras-chave ausentes, sugestões de melhoria em seções) são exibidos borrados sob um paywall. O usuário realiza um pagamento único configurável (`BILLING_MICRO_SAAS_PRICE`, valor atual R$ 19,00, para Brasil via Mercado Pago; `STRIPE_MICRO_SAAS_PRICE_USD` para Internacional via Stripe). O gateway é selecionado automaticamente pelo frontend via `useBillingRegion`.
3.  **Entrega Automatizada e Régua:** O webhook do Mercado Pago (ou Stripe) valida a assinatura, renderiza o PDF (via Gotenberg), compila o DOCX e faz o upload para um bucket privado S3 (com validade de link assinado por 7 dias), entregando os links ao e-mail do usuário via **Amazon SES**. Caso o usuário não conclua a compra, ele entra em uma régua de e-mails de recuperação de paywall (5 e-mails automatizados).

---

## Sumário
- [Documentação do Sistema: Applin Micro-SaaS Transacional](#documentação-do-sistema-applin-micro-saas-transacional)
- [Fluxo do Canvas — Geração, Preview e Conversão](#fluxo-do-canvas--geração-preview-e-conversão)
- [Segurança, Autenticação e Controle de Acesso](#segurança-autenticação-e-controle-de-acesso)
- [Integração Gemini IA e Arquitetura do Gateway](#integração-gemini-ia-e-arquitetura-do-gateway)
- [Motor de Renderização de Currículos (Gotenberg & S3)](#motor-de-renderização-de-currículos-gotenberg--s3)
- [Gerador de Documentos DOCX (Word)](#gerador-de-documentos-docx-word)
- [Geração de Imagens de Marketing (Instagram/Social)](#geração-de-imagens-de-marketing-instagramsocial)

---

## Arquitetura Central

Documentação do Sistema: Applin Micro-SaaS Transacional

## Documentação do Sistema: Applin Micro-SaaS Transacional

Esta documentação detalha a arquitetura, o modelo de negócios, os endpoints públicos, a estrutura de banco de dados, o monitoramento e o painel administrativo do **Applin Micro-SaaS Transacional**.

---

### 1. Visão Geral e Modelo de Negócio

O Applin Micro-SaaS opera em um modelo **transacional puro por uso (single-checkout)**, projetado para reduzir a fricção e maximizar a taxa de conversão no primeiro contato do usuário:

1. **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via upload de PDF/DOCX ou texto) e a descrição da vaga alvo. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto de um score de alinhamento ATS básico.
2. **Paywall de Desbloqueio (R$ 19,00):** As informações detalhadas da análise ATS (pontos fracos, palavras-chave ausentes e recomendações) são exibidas de forma borrada (paywall de intenção). Para baixar os arquivos e ver o relatório completo, o usuário clica em "Pagar" e realiza um pagamento único via Pix ou Cartão através do checkout integrado do **Mercado Pago**.
3. **Entrega Automatizada:** Confirmado o pagamento, o webhook do backend gera de forma síncrona o PDF oficial e o arquivo DOCX editável, faz o upload para o AWS S3 (gerando URLs assinadas válidas por 7 dias) e envia tudo diretamente para o e-mail informado pelo cliente via **Amazon SES**.

---

### 2. Arquitetura de "Shadow Profiles" (Banco de Dados)

Para contornar a necessidade de um fluxo rígido de registro e login de usuários (evitando quebras nas tabelas do DynamoDB do SaaS original), implementamos a estratégia de **Perfis de Sombra (Shadow Profiles)**:

- **Identificador Único Temporal:** Quando o usuário envia os arquivos no formulário público, o sistema higieniza o e-mail fornecido e cria um registro nas tabelas com o formato `anon_{email_higienizado}` no campo `userId` (Exemplo: `anon_joao.silva@gmail.com`).
- **Persistência Transparente:** As tabelas `TABLE_RESUMES`, `TABLE_RESUME_ANALYSES` e `TABLE_CANDIDATE_PROFILES` continuam sendo alimentadas normalmente. O token de edição pública (`publicEditToken`) garante que apenas o navegador que gerou aquele currículo possa editá-lo antes da compra.
- **Transações Públicas:** A tabela `TABLE_TRANSACTIONS` rastreia os pedidos. Quando um checkout é iniciado, uma transação temporária é criada com o status `PENDING`, vinculando o `userId` anônimo, o `resumeId`, o e-mail de destino e os parâmetros de marketing (UTMs).

---

### 3. Catálogo de Endpoints

#### Geração & Edição Pública

##### 1. Geração Anônima de Currículo com IA
*   **Endpoint:** `POST /resumes/public/generate`
*   **Segurança:** Protegido por Throttling (máximo de 3 requisições por hora por IP).
*   **Payload (Multipart Form):**
    *   `file` (Arquivo PDF/DOCX - opcional se `rawText` for enviado)
    *   `rawText` (Texto bruto do currículo - opcional se `file` for enviado)
    *   `email` (E-mail do candidato para entrega posterior)
    *   `jobDescription` (Descrição da vaga alvo da otimização)
    *   `targetLanguage` (`pt` | `en` | `es`)
    *   `selectedTemplate` (Template padrão, ex: `harvard`)
*   **Resposta (201):**
    ```json
    {
      "candidateId": "cand_uuid",
      "resumeId": "resume_uuid",
      "warnings": [],
      "analysis": {
        "alignmentScore": 85,
        "improvements": [{ "title": "...", "description": "..." }]
      },
      "publicEditToken": "token_secreto_de_edicao",
      "previewData": { "name": "...", "experience": [...] }
    }
    ```

##### 2. Edição Pública do Currículo Otimizado
*   **Endpoint:** `PATCH /resumes/public/:id`
*   **Cabeçalho Requerido:** `x-resume-edit-token: <publicEditToken>`
*   **Payload (JSON):**
    ```json
    {
      "data": { "name": "...", "experience": [...] }
    }
    ```
*   **Resposta (200):** Retorna a entidade de currículo atualizada.

---

#### Faturamento & Webhooks

##### 3. Criação de Checkout (Mercado Pago)
*   **Endpoint:** `POST /billing/public-checkout`
*   **Payload (JSON):**
    ```json
    {
      "email": "joao.silva@gmail.com",
      "resumeId": "resume_uuid",
      "publicEditToken": "token_secreto_de_edicao",
      "returnUrl": "/canvas",
      "billingRegion": "BR",
      "utmSource": "google",
      "utmMedium": "cpc",
      "utmCampaign": "vaga_engenheiro",
      "couponCode": "CUPOM_OPCIONAL",
      "uiLanguage": "pt"
    }
    ```
*   **Seleção de Gateway:** O frontend detecta a região via `useBillingRegion` (timezone/idioma) e envia `billingRegion: 'BR'` (Mercado Pago) ou `'US'` (Stripe). O backend roteia internamente.
*   **Resposta (201):**
    ```json
    {
      "initPoint": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
      "preferenceId": "pref_id_uuid",
      "orderId": "ord_identificador_interno"
    }
    ```

##### 4. Consulta de Status do Pedido
*   **Endpoint:** `GET /billing/public-order/:orderId`
*   **Resposta (200):**
    ```json
    {
      "status": "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED",
      "isMicroSaas": true,
      "productStatus": "READY" | "GENERATING",
      "downloadUrl": "https://s3.amazonaws.com/...signed-pdf-url",
      "docxUrl": "https://s3.amazonaws.com/...signed-docx-url"
    }
    ```

##### 5. Webhook de Confirmação de Pagamento — Mercado Pago
*   **Endpoint:** `POST /billing/webhook`
*   **Segurança:** Validação de assinatura HMAC-SHA256 (`x-signature` + `x-request-id`). Bypass em dev via `BILLING_WEBHOOK_SKIP_SIGNATURE=true`.
*   **Idempotência:** Transação já em `PROCESSING` ou `APPROVED_CREDITED` retorna 200 sem reprocessar.
*   **Retry automático:** Se o pagamento não for encontrado no MP (404), o sistema faz 3 retries com delays progressivos (10s, 30s, 60s).
*   **Funcionamento ao confirmar pagamento:**
    1. Renderização do PDF via Gotenberg.
    2. Geração do DOCX estruturado.
    3. Upload ao bucket S3 privado.
    4. Geração de URLs pré-assinadas (7 dias).
    5. Envio do e-mail de entrega com PDF + DOCX + relatório ATS via Amazon SES.
    6. Cancelamento da régua de recuperação de paywall.
    7. Agendamento da régua pós-venda (5 e-mails).
    8. Notificação no Telegram (bot de vendas).

##### 6. Webhook de Confirmação de Pagamento — Stripe (Internacional)
*   **Endpoint:** `POST /billing/stripe-webhook`
*   **Header requerido:** `stripe-signature`
*   **Segurança:** Validação de assinatura via `STRIPE_WEBHOOK_SECRET`. Bypass em dev via `SKIP_STRIPE_WEBHOOK_SECRET=1`.
*   **Funcionamento:** Idêntico ao fluxo do Mercado Pago ao receber `checkout.session.completed` com `metadata.isMicroSaas === 'true'`.

##### 7. Bypass por Cupom Administrativo
*   Enviando `couponCode` igual ao valor configurado explicitamente em `ADMIN_FREE_COUPON` no checkout, o pagamento é ignorado e a entrega é disparada diretamente (sem cobrança). Útil para testes e casos de suporte.
*   O `orderId` retornado direciona para `/pedido/:orderId` normalmente.

---

### 4. Estratégia de Frontend e Otimização de Conversão (UX)

O frontend foi projetado com uma filosofia de "Zero Fugas" (Zero Leaks), visando a maior taxa de conversão possível.

*   **Arquitetura de Landing Pages Estáticas e Canônicas:** Todas as cópias e seções de marketing são controladas por um dicionário centralizado em `landingPages.ts`. As rotas `/lp/*` são páginas estáticas individuais (uma pasta por variante) que importam o componente `LpPageClient` com a prop `variant` correspondente. As rotas canônicas como `/curriculo-programador-junior` encapsulam as mesmas variantes para SEO orgânico. Para detalhes completos, consulte o arquivo [`marketing-e-distribuicao.md`](marketing-e-distribuicao.md).
*   **Conversão Controlada em Landing Pages:** `LpPageClient` usa `RootHeader` com navegação focada em âncoras internas e CTAs para `/canvas`. Páginas `/lp/*` de campanha preservam a estratégia anti-fuga ao não receber blocos de links internos SEO e ao ficarem fora do sitemap.
*   **Estratégia SEO Técnica:** O domínio canônico público é `https://applin.com.br`; `metadataBase`, canonical, Open Graph, Twitter, JSON-LD, sitemap e robots não devem usar `https://app.applin.com.br`. Rotas operacionais e LPs de campanha usam `noindex, follow`; páginas orgânicas têm title, description, canonical e Open Graph próprios. Para detalhes completos, consulte [`seo-tecnico.md`](seo-tecnico.md).
*   **Destaque do CTA Principal:** O botão "Criar currículo grátis" (ou variantes dinâmicas por LP) utiliza `variant="brand"`. O `<Suspense>` boundary envolve o componente `HeaderCTA` (que usa `useUtmParams`) para não quebrar o build estático do Next.js, permitindo que o Radix UI (Slot via `asChild`) aplique corretamente os estilos do `variant="brand"`.
*   **Links Dinâmicos (`extra_links`):** O sistema substitui o antigo campo fixo de website por uma lista infinita e dinâmica de links (`extra_links`). Isso permite que os candidatos adicionem múltiplos links arbitrários (Lattes, Portfólios, Behance, Medium, etc) via interface limpa, onde a Engine do PDF itera e empilha automaticamente no layout. Dados legados (`website_url`) sofrem migração *zero-downtime* no backend.
*   **Inclusividade via Progressive Disclosure:** Para não intimidar usuários de áreas não-tecnológicas (ex: motoristas, professores) com campos de plataformas nichadas, os blocos de **LinkedIn** e **GitHub** no editor do currículo operam em *Progressive Disclosure*: eles só são renderizados se a IA extrair um valor válido do currículo original. Caso contrário, a interface é mantida limpa e simples, e o usuário pode utilizar o gerador de links genéricos para qualquer outra rede.

---

### 5. Painel Administrativo (`/admin`)

O painel de controle administrativo do Applin fornece monitoramento operacional completo com **11 abas** cobrindo transações, e-mails, funil, candidatos anônimos, logs, IA, VPS, requisições, alertas do Telegram e leads capturados.

> **Nota:** Para documentação técnica detalhada de todas as métricas, filtros, endpoints e regras de mapeamento, consulte: **[`docs/infraestrutura-e-operacoes.md`](docs/infraestrutura-e-operacoes.md)** (seção "Painel de Administração e Métricas").

---

### 6. Logs, Depuração e Telemetria

O ecossistema dispõe de ferramentas de monitoramento ativas tanto no backend quanto no frontend:

#### Depuração no Frontend (Console)
Para debugar o fluxo de dados em produção diretamente do navegador sem poluir o console do cliente padrão:
1. Abra o Console de Desenvolvedor (F12) no navegador.
2. Execute o comando:
   ```javascript
   localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();
   ```
3. A partir deste momento, o logger de interceptação do frontend passará a expor no console todos os payloads enviados e dados retornados de todas as requisições API em tempo real.
4. Para desligar:
   ```javascript
   localStorage.removeItem('APP_DEBUG'); window.location.reload();
   ```

#### Telemetria de Servidor (NestJS)
O backend coleta e expõe dados de telemetria na rota de monitoramento administrativa:
- **Métricas de Sistema:** CPU de múltiplos núcleos ativa, RAM RSS alocada pelo processo Node.js e tempo de atividade (Uptime).
- **Métricas HTTP:** Total de requisições processadas, contagem agregada de códigos HTTP de resposta (200, 201, 400, 429, etc.) e cálculo de tempo médio de latência (p95 e p99).
- **Audit Logs:** Auditoria ativa na tabela global que rastreia os eventos críticos por e-mail e falhas operacionais na otimização de currículos.

---

## Fluxos do Produto

Fluxo do Canvas — Geração, Preview e Conversão

## Fluxo do Canvas — Geração, Preview e Conversão

O `/canvas` é a página central de conversão do Applin. Nela o usuário fornece seus dados, recebe a otimização gratuita com score ATS e, se satisfeito, paga R$ 19,00 para baixar PDF + DOCX + relatório completo.

---

### 1. Visão Geral do Ciclo de Vida

```
[Formulário] → [Geração IA] → [Preview + Score ATS] → [Paywall] → [Checkout MP] → [Entrega por e-mail]
```

O componente `CanvasFlow.tsx` (`apps/front/src/components/canvas/CanvasFlow.tsx`) orquestra todo o fluxo em uma única página SPA sem navegação entre rotas.

---

### 2. Estado do Formulário (Entrada)

O formulário coleta:

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `email` | string | ✅ | E-mail do candidato (validado por regex) |
| `jobDescription` | string | ✅ | Descrição da vaga-alvo (texto livre) |
| `file` | File | ⚠️ | Currículo em PDF/DOCX (ou `rawText`) |
| `rawText` | string | ⚠️ | Texto bruto do currículo (alternativa ao file) |
| `targetLanguage` | `pt` \| `en` \| `es` | ✅ | Idioma de saída (padrão: `pt`) |
| `selectedTemplate` | string | ✅ | Template visual (padrão: `harvard`) |

> O formulário exige **pelo menos um** entre `file` e `rawText`, mais o e-mail e a descrição da vaga.

O componente `GuidedHeroForm` renderiza a interface guiada de preenchimento.

---

### 3. Geração Pública (`POST /resumes/public/generate`)

Ao clicar "Gerar", o frontend envia um `FormData` para o backend:

```typescript
const formData = new FormData();
formData.append('file', file);           // ou rawText
formData.append('email', email);
formData.append('jobDescription', jobDescription);
formData.append('targetLanguage', targetLanguage);
formData.append('selectedTemplate', selectedTemplate);
formData.append('consentGiven', 'true'); // LGPD
```

#### Pipeline no Backend
1. **Throttling:** Limite de 3 requisições por hora por IP.
2. **Shadow Profile:** Cria ou atualiza `candidate_profiles` com `userId = anon_{email_sanitizado}`.
3. **Extração (ExtractionAgentService):** Converte PDF/texto em JSON ATS estruturado.
4. **Otimização e Análise Simultânea (OptimizationAgentService):** Adapta o JSON para a vaga-alvo e calcula `alignmentScore`, melhorias, pontos fortes/fracos simultaneamente em uma única chamada síncrona.
5. **Persistência:** Salva currículo e análise diretamente no DynamoDB com `publicEditToken` único.
6. **Agendamento de E-mails:** Agenda a régua de recuperação de paywall para o e-mail do candidato.

#### Resposta
```typescript
interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;   // JSON ATS otimizado
  analysis: ResumeAnalysis | null;        // Score e melhorias
  publicEditToken: string | null;         // Token para edição
}
```

---

### 4. Preview e Score ATS (Paywall)

Após geração, o Canvas exibe dois painéis:

#### Painel Esquerdo — Análise
- **Compatibilidade com a vaga:** Score 0-100% com barra de progresso.
- **O que foi melhorado:** Lista de 2-3 melhorias estratégicas (título + descrição).
- **Palavras-chave incorporadas:** Primeiras 8 keywords visíveis; restante bloqueado.
- **Relatório completo (bloqueado):** Pontos fortes, lacunas e recomendações só após pagamento.

#### Painel Direito — Preview Visual
- Renderização do currículo via `ResumePreviewCanvas` (iframe HTML do template).
- Troca de template em tempo real (salva no backend via `PATCH /resumes/public/:id`).
- Botão "Editar Informações" abre modal de edição (`EditResumeModal`).

---

### 5. Persistência de Estado (Resiliência)

#### localStorage (24h TTL)
O Canvas persiste automaticamente o estado completo no `localStorage` sob a chave `applin_canvas_resume_state`:

```typescript
interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  analysisData: ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  jobDescription?: string;
  savedAt: number;   // Timestamp para verificar TTL de 24h
}
```

**Cenários cobertos:**
- F5 / Refresh da página → restaura o currículo gerado.
- Navegação para outra página e retorno → restaura.
- Redirect para Mercado Pago e retorno → restaura.
- Após 24h → limpa automaticamente e exige nova geração.

#### sessionStorage (UTMs)
Os parâmetros UTM são capturados no mount e persistidos no `sessionStorage` para o checkout (ver `docs/guia-parametros-utm.md`).

#### Recuperação por Link de E-mail
Nos e-mails de paywall recovery, o link contém `?resumeId=X&token=Y`. O Canvas detecta esses params e faz `GET /resumes/public/:id` com header `x-resume-edit-token` para restaurar a sessão completa.

---

### 6. Edição Pública (Sem Login)

O usuário pode editar o currículo gerado antes de pagar:

- **Header de autorização:** `x-resume-edit-token: <publicEditToken>`
- **Endpoint:** `PATCH /resumes/public/:resumeId` com body `{ data: updatedResumeData }`
- **Troca de template:** Salva automaticamente no backend ao selecionar novo template.
- **Modal de edição:** Permite alterar nome, experiências, skills, etc. Salva no servidor e atualiza localStorage.

---

### 7. Checkout e Experiência de Conversão (Checkout UX)

Para maximizar a conversão no paywall transacional (R$ 19,00), o fluxo de checkout e interface do componente `CanvasFlow.tsx` foi estruturado em **6 zonas focadas (Zero Leaks / Alta Confiança)**:

1. **Lista de Benefícios (Zona 1):** Checklists esteticamente marcantes detalhando o valor do desbloqueio (PDF Profissional Template Harvard, DOCX editável em Word, análise de palavras-chave ATS e recomendações).
2. **Texto de Conversão Dinâmico (Zona 2):** Ao invés de uma mensagem genérica, a interface exibe dinamicamente o score de compatibilidade real do currículo otimizado com a vaga (ex: *"Seu currículo atingiu **85% de compatibilidade** para esta vaga! Otimizamos com base nos termos mais procurados"*).
3. **Botão de Pagamento com Ancoragem de Preço (Zona 3):** Exibe preço antigo riscado (`de R$ 39,90`) ao lado do valor promocional em destaque (`por R$ 19,00`) com ícone de Cartão e Seta para baixo, indicando a conversão.
4. **Selo de Pagamento Seguro Mercado Pago (Zona 4):** Exibe um badge destacado com os métodos Pix e Cartão de Crédito suportados para passar credibilidade. Esta área se esconde de forma animada quando um cupom é aplicado para economizar espaço de tela em dispositivos móveis.
5. **Campo de Cupom de Desconto (Zona 5):** Permite aplicação de cupons, ajustando o valor dinamicamente.
6. **Link de Escape Discreto (Zona 6):** Permite retornar à visualização ou recomeçar de forma limpa.

#### Fluxo Técnico do Checkout
1. Usuário clica no botão de pagamento.
2. Frontend recupera UTMs do `sessionStorage`.
3. Dispara chamada `POST /billing/public-checkout` com: `email`, `resumeId`, `publicEditToken`, `returnUrl`, UTMs.
4. Backend valida a transação, gera a preferência e retorna `{ initPoint, preferenceId, orderId }`.
5. `orderId` é salvo no `localStorage` (chave `applin_pending_order_id`).
6. O navegador redireciona o usuário para o Mercado Pago (`window.location.href = initPoint`).

#### Retorno do Pagamento
Ao retornar do MP, o Canvas detecta `?payment_status=success|pending|failure` e redireciona para `/pedido/:orderId` para tracking limpo. O orderId é recuperado do `localStorage`.

---

### 8. Banner de Pedido Pendente

Se o usuário retorna ao Canvas com um `orderId` no `localStorage` (pagamento em andamento), um banner fixo aparece no rodapé:
- "Você tem um pedido em andamento" com link para `/pedido/:orderId`.
- Pode ser dispensado manualmente (remove do localStorage).

---

### 9. Funcionalidade "Gerar Novo"

O botão "Descartar e gerar novo currículo" limpa:
- `localStorage` (estado do canvas + orderId pendente)
- Todos os estados React (resumeId, previewData, analysis, email)
- Retorna ao formulário vazio.

---

### 10. Tratamento de Erros

| Cenário | Mensagem ao Usuário |
|---------|-------------------|
| Throttling (429) | "Você atingiu o limite de gerações gratuitas por hora. Aguarde alguns minutos." |
| Token expirado (recovery link) | "O link de acesso ao seu currículo expirou. Gere um novo." |
| Falha genérica na API | Mensagem do backend ou fallback genérico |
| Checkout falha | Alert com mensagem do backend |

---

### 11. Integração com Componentes

| Componente | Responsabilidade |
|-----------|-----------------|
| `CanvasFlow.tsx` | Orquestrador principal (estado, lógica, layout) |
| `GuidedHeroForm.tsx` | Formulário guiado de entrada |
| `ResumePreviewCanvas.tsx` | Preview visual do currículo (iframe HTML) |
| `EditResumeModal.tsx` | Modal de edição completa do currículo |
| `canvasRecovery.ts` | Utilitários de persistência e recuperação |

---

### 12. Endpoints Consumidos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/resumes/public/generate` | Gera currículo otimizado (FormData) |
| GET | `/resumes/public/:resumeId` | Recupera sessão por link de e-mail |
| PATCH | `/resumes/public/:resumeId` | Salva edição (com `x-resume-edit-token`) |
| POST | `/resumes/public/:resumeId/preview-html` | Gera HTML para preview |
| POST | `/billing/public-checkout` | Cria preferência de pagamento |

---

Segurança, Autenticação e Controle de Acesso

## Segurança, Autenticação e Controle de Acesso

O Applin opera com um modelo de acesso **híbrido**: administradores usam JWT convencional, enquanto usuários anônimos (candidatos) operam via Shadow Profiles com tokens temporais. Este documento detalha todos os mecanismos de segurança implementados.

---

### 1. Administrador (JWT Bearer)

#### Autenticação
- **Endpoint:** `POST /auth/admin/login`
- **Credenciais:** `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` (bcrypt) definidos no `.env`.
- **Resposta:** JWT assinado com `{ sub: adminUsername, type: 'admin' }`.
- **Expiração:** Configurável via `JWT_EXPIRES_IN` (padrão: **8 horas**).
- **Secret:** `JWT_SECRET` (variável de ambiente obrigatória).

#### Proteção de Rotas
Todas as rotas `/admin/*` são protegidas pelo `AdminAuthGuard`:
- Valida o JWT no header `Authorization: Bearer <token>`.
- Verifica `type === 'admin'` no payload.
- Retorna 401 se expirado ou inválido → frontend redireciona para `/admin/login?expired=true`.

#### Rotas Protegidas
```
GET  /admin/transactions
GET  /admin/candidates
GET  /admin/candidates/stats
GET  /admin/monitoring
GET  /admin/monitoring/ai
POST /admin/monitoring/ai/diagnostics
GET  /admin/notifications/telegram/status
POST /admin/notifications/telegram/test
GET  /admin/notifications/events/recent
GET  /admin/email-campaigns/stats
```

---

### 2. Shadow Profiles (Usuários Anônimos)

#### Conceito
O Applin não exige cadastro nem login. Ao gerar um currículo, o sistema cria automaticamente um "Shadow Profile" no DynamoDB:

```
userId = anon_{email_sanitizado}
```

Exemplo: `anon_joao@gmail.com` → `anon_joao_gmail_com`

#### Ciclo de Vida
1. Usuário informa e-mail no `/canvas`.
2. `POST /resumes/public/generate` cria/atualiza o perfil em `candidate_profiles`.
3. O resume é associado ao `candidateId` do perfil.
4. Um `publicEditToken` único é gerado e retornado ao frontend.
5. Todas as operações subsequentes usam esse token.

#### Sem Senha
Shadow Profiles não possuem senha. A autenticação é feita exclusivamente via `publicEditToken` (próxima seção).

---

### 3. Token de Edição Pública (`publicEditToken`)

#### Geração
- Gerado no backend ao criar o resume (UUID v4 ou hash único).
- Armazenado no registro do resume no DynamoDB.
- Retornado ao frontend na resposta de `/resumes/public/generate`.

#### Uso
O frontend envia o token em todas as operações públicas via header:
```
x-resume-edit-token: <publicEditToken>
```

#### Rotas que Exigem o Token
| Método | Endpoint | Ação |
|--------|----------|------|
| GET | `/resumes/public/:resumeId` | Recuperar sessão (link de e-mail) |
| PATCH | `/resumes/public/:resumeId` | Editar currículo |
| POST | `/resumes/public/:resumeId/preview-html` | Gerar preview HTML |
| POST | `/billing/public-checkout` | Iniciar pagamento |

#### Validação
O backend verifica se o `publicEditToken` fornecido corresponde ao token armazenado no resume. Se não corresponder → 403 Forbidden.

#### Expiração
O token é vinculado ao TTL do resume público (`PUBLIC_RESUME_ACCESS_TTL_MS`, padrão: **7 dias** = 604800000ms). Após esse período, links de recuperação por e-mail retornam erro e o frontend exibe mensagem de expiração.

---

### 4. Webhook do Mercado Pago (HMAC-SHA256)

#### Validação de Assinatura
O endpoint `POST /billing/webhook` valida a autenticidade da notificação:

1. Extrai o header `x-signature` enviado pelo Mercado Pago.
2. Reconstrói o payload para hashing com `BILLING_WEBHOOK_SECRET`.
3. Compara o HMAC-SHA256 calculado com o recebido.
4. Se inválido → retorna 401 (rejeita silenciosamente).

#### Bypass para Desenvolvimento
A variável `BILLING_WEBHOOK_SKIP_SIGNATURE=true` desabilita a validação em ambiente local. **Nunca habilitar em produção.**

#### Idempotência
- O webhook verifica se a transação já está em `PROCESSING` ou `APPROVED_CREDITED`.
- Se já processada → retorna 200 sem reprocessar (idempotente).
- Previne entregas duplicadas em caso de retry do MP.

#### Retry do Mercado Pago
Se o backend retornar 404 (pagamento não encontrado no MP), o sistema faz retry interno com delays progressivos:
- 1ª retry: 10 segundos
- 2ª retry: 30 segundos
- 3ª retry: 60 segundos

---

### 5. Rate Limiting (Throttling)

#### Implementação
O Applin usa `@nestjs/throttler` com configuração por endpoint.

#### Limites Conhecidos

| Endpoint | Limite | Janela | Escopo |
|----------|--------|--------|--------|
| `POST /resumes/public/generate` | 3 requisições | 1 hora | Por IP |

#### Resposta ao Exceder
- Status: `429 Too Many Requests`
- Body: `{ message: "ThrottlerException: Too Many Requests" }`
- Frontend exibe: "Você atingiu o limite de gerações gratuitas por hora."

---

### 6. CORS (Cross-Origin Resource Sharing)

Configurado via variável `CORS_ORIGINS` (lista separada por vírgula):
```
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,https://app.applin.com.br
```

Apenas origens listadas podem fazer requisições à API.

---

### 7. Segurança do S3 (Documentos)

| Medida | Implementação |
|--------|--------------|
| Acesso ao bucket | **Private** (sem ACL público) |
| Download de documentos | Exclusivamente via Presigned URLs |
| Validade das URLs | **7 dias** (604800 segundos) |
| Credenciais | `PROVIDER_ACCESS_KEY_ID` + `PROVIDER_SECRET_ACCESS_KEY` + `AWS_SESSION_TOKEN` |
| Limites de URL | Mínimo 60s, máximo 604800s (enforced no código) |

---

### 8. Segurança do Docker (Produção)

| Medida | Implementação |
|--------|--------------|
| Usuário não-root | Container API roda como `nestjs:nodejs` (UID 1001) |
| Docker Socket | Acessado apenas via proxy readonly (`tecnativa/docker-socket-proxy`) |
| Rede isolada | Todos os containers em bridge `internal-net` |
| Portas expostas | Apenas `127.0.0.1:3000` (localhost) — acesso externo via Cloudflare Tunnel |
| SSL/TLS | Gerenciado pela Cloudflare (zero config no servidor) |

---

### 9. Variáveis de Ambiente de Segurança

| Variável | Descrição |
|----------|-----------|
| `JWT_SECRET` | Secret para assinatura JWT do admin |
| `JWT_EXPIRES_IN` | TTL do token admin (padrão: `8h`) |
| `ADMIN_USERNAME` | Username do administrador |
| `ADMIN_PASSWORD_HASH` | Hash bcrypt da senha admin |
| `BILLING_WEBHOOK_SECRET` | Secret para validação HMAC do MP |
| `BILLING_WEBHOOK_SKIP_SIGNATURE` | Bypass de assinatura (apenas dev) |
| `CORS_ORIGINS` | Origens permitidas para CORS |
| `PUBLIC_RESUME_ACCESS_TTL_MS` | TTL do acesso público ao resume (7 dias) |

---

### 10. Diagrama de Acesso

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  /admin/*  ──── JWT Bearer ────── AdminAuthGuard    │
│                                                     │
│  /canvas   ──── x-resume-edit-token ── Token Match  │
│                                                     │
│  /billing/webhook ── x-signature ── HMAC-SHA256     │
│                                                     │
│  /resumes/public/generate ── IP ── ThrottlerGuard   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

Integração Gemini IA e Arquitetura do Gateway

## Integração Gemini IA e Arquitetura do Gateway

Este documento descreve como o Applin interage com o Google Gemini. O foco do produto é extrair dados brutos de currículos legados, otimizá-los para sistemas de recrutamento robóticos (ATS) e analisar o alinhamento com a vaga-alvo.

---

### 1. Módulo de IA (`AiModule`)

O módulo de IA (`apps/api/src/infrastructure/ai/ai.module.ts`) exporta três serviços (com a unificação e otimização do motor de análise):

| Serviço | Responsabilidade | Modelo Padrão |
|---------|-----------------|---------------|
| `AiGatewayService` | Orquestração, rotação de chaves, fallback de modelos | — |
| `ExtractionAgentService` | Extrai currículo bruto → JSON ATS estruturado | `gemini-2.5-flash` |
| `OptimizationAgentService` | Otimiza currículo e gera análise ATS de compatibilidade de forma síncrona/simultânea | `gemini-2.5-flash` |

---

### 2. O Gateway de Resiliência (`AiGatewayService`)

Para lidar com os rigorosos limites de quota ("Rate Limits") e erros da API do Gemini, implementamos um Gateway de Inteligência Artificial nativo dentro do backend NestJS.

#### Configuração de Chaves
O sistema aceita um array de chaves via `GEMINI_API_KEYS` (separadas por vírgula) ou uma única chave via `GEMINI_API_KEY`. Se nenhuma estiver configurada, o serviço lança `ServiceUnavailableException`.

#### Parâmetros de Resiliência

| Parâmetro | Valor Padrão | Descrição |
|-----------|-------------|-----------|
| `maxAttemptsTotal` | **8** | Máximo de tentativas totais por request |
| `maxKeysPerRequest` | **3** | Máximo de chaves diferentes tentadas por request |
| `maxLatencyMs` | **20.000ms** (20s) | Budget total de latência — aborta se ultrapassar |
| `JSON_GENERATION_TIMEOUT_MS` | **120.000ms** (2min) | Timeout individual por chamada ao Gemini |
| `forbiddenKeyCooldownMs` | **300.000ms** (5min) | Cooldown para chaves com erro 403 |
| `rateLimitCooldownMs` | **60.000ms** (1min) | Cooldown para chaves com erro 429 |

#### Rotação e Bloqueio de Chaves (Cooldown)
Quando ocorre um erro na geração, o Gateway classifica o problema e aplica penalidades na chave específica:
*   **Erro 429 (Rate Limit / Quota Exceeded):** A chave sofre **Cooldown de Rate Limit** (60 segundos padrão, ou o tempo extraído do header `retryDelay` da resposta). O sistema tenta imediatamente gerar com a próxima chave disponível.
*   **Erro 403 (Forbidden / API Key Disabled):** A chave sofre **Cooldown de Punição Severa** (5 minutos). A chave é isolada e o sistema avança para a próxima.
*   **Modelo não encontrado (404):** Não faz retry com a mesma chave no mesmo modelo — avança para o próximo modelo na hierarquia.
*   **Budget de Latência Atingido:** Se o tempo total da request exceder 20s, o Gateway aborta todas as tentativas restantes e retorna erro ao cliente.

#### Fallback Hierárquico de Modelos
Se o modelo primário falhar, o Gateway percorre uma escada de degradação construída dinamicamente:

```
[Modelo da operação] → AI_MODEL_PRIMARY → AI_MODEL_MEDIUM → AI_MODEL_LIGHT
```

Para a operação `optimize`:
1. `GEMINI_MODEL_OPTIMIZE` (padrão: `gemini-2.5-flash`)
2. `AI_MODEL_PRIMARY` (padrão: `gemini-2.5-flash`)
3. `AI_MODEL_MEDIUM` (padrão: `gemini-2.5-flash-lite`)
4. `AI_MODEL_LIGHT` (padrão: `gemini-2.5-flash-lite`)

Para a operação `extract`:
1. `GEMINI_MODEL_EXTRACT` (padrão: `gemini-2.5-flash-lite`)
2. `AI_MODEL_PRIMARY` → `AI_MODEL_MEDIUM` → `AI_MODEL_LIGHT`

Modelos duplicados são automaticamente filtrados (deduplicação).

#### Diagnóstico de Inicialização
Quando a flag `AI_DIAGNOSTIC_ON_STARTUP=true` está ativada no `.env`, o serviço executa `runAccessDiagnostics('optimize')` no boot:
1.  **`checkModelsList`:** Chama `listModels` em cada chave para validar acesso.
2.  **`checkGenerateProbe`:** Simula uma geração básica para verificar se a chave consegue operar.
3.  **Resultado:** Reporta status `ok` | `degraded` | `down` nos logs de boot com sumário de chaves operacionais.

---

### 3. Agente de Extração (`ExtractionAgentService`)

A extração é a etapa onde o currículo "sujo" (texto extraído de PDF ou DOCX) é estruturado em JSON.

#### O Princípio de Ouro da Extração
O motor **NÃO DEVE otimizar nem inventar nada** nesta fase. A regra crítica passada ao Gemini é: *"Extraia informações presentes no texto. Não otimize, não reescreva com marketing e não invente dados."*

#### Schema ATS Obrigatório (JSON Plano na Raiz)
A instrução de sistema (`EXTRACTOR_SYSTEM_PROMPT`) bloqueia o uso de Markdown, wrappers (como `{"resume_data": {...}}`) ou explicações. O modelo retorna um JSON plano com as chaves:

```
template_key, lang, name, title, email, phone_e164, phone_display,
location, linkedin_url, github_url, extra_links, summary, skills,
experience, education, certifications, projects, languages
```

#### Regras Críticas de Integridade
*   Preservar idiomas nativos do documento.
*   Proibido transformar "Projetos" da faculdade em "Experiência Profissional" (são arrays separados no DB).
*   Proibido inferir e inventar datas de conclusão não explícitas no documento original.
*   Proibido criar métricas que não existem.
*   URLs devem começar com `https://` quando válidas.
*   Corrigir apenas problemas de quebra de linha e ordenação causados pela extração do PDF.

#### Pós-processamento e Tipagem
Mesmo que a IA entregue um bom JSON, a camada TypeScript faz validações via `normalizeAtsResumeData()`:
1.  Verifica chaves que deveriam ser Arrays (como `skills` e `experience`).
2.  Valida a propriedade `lang`.
3.  Coleta hints de campos ausentes via `collectMissingAtsFieldHints()`.
4.  Normaliza o schema para gravar nos "Shadow Profiles" do DynamoDB.

---

### 4. Agente de Otimização e Análise Simultânea (`OptimizationAgentService`)

O otimizador adapta o currículo estruturado para a vaga-alvo e gera a análise de compatibilidade ATS de forma **simultânea e síncrona**, eliminando passos intermediários e latência extra.

#### Regras de Otimização e Análise
*   **Fidelidade Factual:** Nunca inventar empresas, datas, competências, certificações ou projetos.
*   **Otimização Contextual:** Reescrever o resumo profissional (`summary` em no máximo 3 frases/550 caracteres), os tópicos de experiência (`bullets`), as competências (`skills`) e tópicos de projetos utilizando verbos de ação e destacando conquistas claras.
*   **Análise ATS integrada:** Avalia a compatibilidade de forma realista de 0 a 100 (`alignmentScore`), além de extrair pontos fortes, pontos de atenção e recomendações estratégicas.
*   **Diretivas de Idioma:** Saída no idioma especificado por `targetLanguage` (`pt`, `en`, `es`).

#### Input / Output
```typescript
interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
  gerar_melhoria?: boolean;
  gerar_ats_score?: boolean;
}

interface OptimizeAndAnalyzeOutput {
  resumeData: AtsResumeData;
  analysis: {
    alignmentScore: number; // 0 a 100
    improvements: Array<{
      title: string;
      description: string;
    }>; // 2 a 3 melhorias
    strengths: string[]; // Máx 3 itens (até 15 palavras cada)
    attentionPoints: string[]; // Máx 2 itens (até 15 palavras cada)
    recommendations: string[]; // Máx 2 itens (até 15 palavras cada)
  };
  warnings: string[];
  model: string;
}
```

---

### 5. Consolidação e Depreciação do Agente de Análise (`AnalysisAgentService`)

Anteriormente, o sistema utilizava um serviço autônomo chamado `AnalysisAgentService` que gerava a análise de compatibilidade ATS em segundo plano (em um padrão de *fire-and-forget* assíncrono).

Para otimizar o tempo de resposta geral e simplificar o fluxo de dados, o `AnalysisAgentService` foi **descontinuado e removido**. O processo de otimização e a análise de compatibilidade ATS agora ocorrem em uma **única chamada síncrona unificada** (`optimize_and_analyze`) orquestrada pelo `OptimizationAgentService`. O resultado da análise é imediatamente persistido no banco de dados e retornado na resposta do endpoint de geração pública, economizando cerca de 7 segundos no fluxo do canvas.

---

### 6. Variáveis de Ambiente

| Variável | Valor Padrão (.env.example) | Descrição |
|----------|----------------------------|-----------|
| `GEMINI_API_KEYS` | — | Array de chaves separadas por vírgula |
| `AI_MODEL_PRIMARY` | `gemini-2.5-flash` | Modelo primário de fallback |
| `AI_MODEL_MEDIUM` | `gemini-2.5-flash-lite` | Modelo intermediário |
| `AI_MODEL_LIGHT` | `gemini-2.5-flash-lite` | Modelo leve (último recurso) |
| `GEMINI_MODEL_EXTRACT` | `gemini-2.5-flash` | Modelo para extração |
| `GEMINI_MODEL_OPTIMIZE` | `gemini-2.5-flash` | Modelo para otimização e análise |
| `AI_DIAGNOSTIC_ON_STARTUP` | `false` | Executa diagnóstico no boot |
| `RESUME_GENERATION_DEBUG` | `false` | Habilita logs detalhados de geração |
| `RESUME_MAX_TEXT_LENGTH` | `20000` | Tamanho máximo do texto de entrada |

---

### 7. Monitoramento e Observabilidade

O `AiGatewayService` emite métricas para o `MonitoringService` (injeção opcional):
*   `trackAiGeneration(durationMs)` — Geração bem-sucedida com tempo de resposta.
*   `trackAiGenerationByModel(modelName, durationMs)` — Sucesso por modelo específico.
*   `trackAiError()` — Contador global de erros de IA.
*   `trackAiErrorByModel(modelName)` — Erros por modelo específico.

Logs estruturados em JSON incluem: `candidateId`, `operation`, `durationMs`, `model`, `status`, `attempt`, `keyIndex`, `category` (para erros).

---

Motor de Renderização de Currículos (Gotenberg & S3)

## Motor de Renderização de Currículos (Gotenberg & S3)

O valor central do Applin é transformar um JSON bruto e otimizado em um documento visualmente profissional, mas que ainda se comporte como texto puro para os robôs recrutadores. Isso é feito combinando o Motor Chromium do Gotenberg com o armazenamento privado na AWS S3.

---

### 1. O Serviço de Renderização (`GotenbergPdfService`)

Localizado em `apps/api/src/infrastructure/renderer/services/gotenberg-pdf.service.ts`, este serviço é responsável por converter HTML em PDF e screenshots.

#### Fluxo de Geração do PDF
1.  A API recebe os dados otimizados do candidato (JSON ATS).
2.  Os dados são injetados num template React/HTML (ex: Harvard).
3.  O template é compilado em uma string HTML pura (server-side).
4.  O HTML é enviado como `FormData` para a rota `/forms/chromium/convert/html` do Gotenberg.
5.  O Gotenberg renderiza o HTML com Chromium e retorna o PDF como Buffer.
6.  O Buffer é enviado diretamente para o S3 (sem salvar em disco na VPS).

#### Estratégia "Anti-Quebra" (Margins & CSS Page Size)
ATS parsers falham quando o layout tem colunas quebradas ou margens do navegador impressas. Para garantir precisão:
1.  **Margin Zero Absoluto:** O backend envia parâmetros forçando margens 0 (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`) ao Gotenberg.
2.  **CSS é a Lei (`preferCssPageSize: true`):** Impede o Chromium de cortar o papel em formato Letter americano. O papel obedece ao CSS interno do HTML gerado (ex: `@page { size: A4; margin: 15mm; }`).

#### Resiliência e Retentativas
O `GotenbergPdfService` implementa um padrão de retry robusto:

| Parâmetro | Valor |
|-----------|-------|
| Tentativas máximas | **3** |
| Timeout base | Configurável via `GOTENBERG_TIMEOUT_MS` (padrão no `.env.example`: **20s**, fallback no código: **45s**) |
| Timeout na 1ª tentativa | `requestTimeoutMs × 1` |
| Timeout na 2ª e 3ª tentativas | `requestTimeoutMs × 1.5` (bônus de tolerância) |
| Intervalo entre tentativas | **1.500ms** |
| Abort via | `AbortController` (cancela fetch se timeout excedido) |

Se todas as tentativas falharem, lança `InternalServerErrorException`.

---

### 2. Metadados Nativos e Propriedades do PDF

Um diferencial do SaaS é entregar o PDF com metadados ocultos nativos. O método `createMetadata(candidateId)` gera um JSON injetado via cabeçalho `metadata` do Gotenberg:

```json
{
  "Author": "<candidateId>",
  "Creator": "applin",
  "Producer": "applin",
  "Title": "resume-<candidateId>",
  "Subject": "Professional Resume",
  "Keywords": "resume, ats, applin",
  "CreateDate": "D:20250608120000",
  "ModDate": "D:20250608120000",
  "PDFVersion": 1.7
}
```

Esses metadados não são visíveis no layout impresso, mas quando softwares como Gupy ou Kenoby leem as propriedades do arquivo em disco, categorizam a procedência e validam a integridade do currículo.

---

### 3. Screenshots para Preview (Paywall)

Na rota `/canvas`, quando o cliente faz o teste gratuito, ele recebe um preview visual do currículo (com blur/paywall). Isso é gerado pelo método `generateScreenshotFromHtml()`:

*   **Rota do Gotenberg:** `/forms/chromium/screenshot`
*   **Dimensão padrão:** 1080×1080 pixels
*   **Conversão para polegadas:** O Gotenberg espera dimensões em polegadas. O código divide os pixels por 96 (DPI padrão do Chromium): `width = (1080 / 96).toString()`.
*   **Formato de saída:** PNG (padrão do Gotenberg para screenshots).
*   **Timeout:** Usa o mesmo `requestTimeoutMs` da configuração, sem retentativas (single attempt).

---

### 4. Nuvem Privada (AWS S3) e Segurança de Entrega

#### Upload
O `S3Service` (`apps/api/src/infrastructure/aws/s3/s3.service.ts`) recebe os Buffers gerados pelo Gotenberg e faz upload direto para o bucket privado:
*   **Método:** `uploadBufferWithKey(buffer, key, contentType)` — envia o Buffer direto em memória para o S3 (sem persistir em disco na VPS).
*   **Bucket:** Configurado via `PROVIDER_BUCKET` (ACL Private, sem acesso público).
*   **Chaves de acesso:** `PROVIDER_ACCESS_KEY_ID`, `PROVIDER_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`.

#### Presigned URLs (Download Seguro)
Para entrega dos documentos ao cliente:
*   **Método:** `getPresignedDownloadUrl(key, expiresInSeconds, disposition)`
*   **Expiração padrão:** **604.800 segundos (7 dias exatos)**.
*   **Limites de segurança:** Mínimo 60s, máximo 604.800s (7 dias, limite da AWS).
*   **Disposition:** `attachment` para downloads (força "Salvar como").
*   **Uso:** Essas URLs são anexadas nos e-mails de entrega (Amazon SES) e retornadas na rota `GET /billing/public-order/:orderId`. Após 7 dias, a URL expira e o arquivo fica inacessível.

#### Fluxo Completo (Webhook → Entrega)
```
[Webhook MP: payment.approved]
       │
       ├─ 1. Marca transação como PROCESSING
       │
       ├─ 2. Renderiza PDF via Gotenberg → Buffer
       │
       ├─ 3. Gera DOCX via DocxGeneratorService → Buffer
       │
       ├─ 4. Upload de ambos para S3 (uploadBufferWithKey)
       │
       ├─ 5. Gera Presigned URLs (7 dias)
       │
       ├─ 6. Envia e-mail de entrega via Amazon SES (com links)
       │
       ├─ 7. Marca transação como APPROVED_CREDITED
       │
       └─ 8. Agenda funil de e-mails pós-venda
```

---

### 5. Configuração do Gotenberg (Docker)

O serviço Gotenberg roda como container Docker com os seguintes parâmetros de produção:

```yaml
gotenberg:
  image: gotenberg/gotenberg:8
  container_name: applin-gotenberg
  command:
    - "gotenberg"
    - "--api-port=3000"
    - "--libreoffice-disable-routes"    # Desativa conversão Office (não usado)
    - "--pdfengines-disable-routes"     # Desativa engines extras
    - "--chromium-clear-cache"          # Limpa cache entre renderizações
    - "--chromium-clear-cookies"        # Limpa cookies (segurança)
    - "--chromium-disable-javascript=false"  # JS habilitado (templates React)
  shm_size: "256m"                      # Shared memory para Chromium
  mem_limit: 512m
  cpus: 1.0
```

---

### 6. Variáveis de Ambiente

| Variável | Valor Padrão | Descrição |
|----------|-------------|-----------|
| `GOTENBERG_URL` | `http://localhost:3333` | URL interna do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | `20000` (no .env.example) | Timeout base para renderização |
| `PROVIDER_BUCKET` | — | Nome do bucket S3 privado |
| `PROVIDER_ACCESS_KEY_ID` | — | AWS Access Key |
| `PROVIDER_SECRET_ACCESS_KEY` | — | AWS Secret Key |
| `AWS_SESSION_TOKEN` | — | Token de sessão AWS (se STS) |
| `AWS_REGION` | `us-east-2` | Região AWS |

---

### 7. Correlação de Requests

O `GotenbergPdfService` propaga o `x-request-id` do contexto HTTP atual (via `RequestContext.getRequestId()`) nos headers de cada chamada ao Gotenberg. Isso permite rastrear uma geração de PDF desde a requisição original do frontend até o log do container Gotenberg.

---

Gerador de Documentos DOCX (Word)

## Gerador de Documentos DOCX (Word)

O `DocxGeneratorService` (`apps/api/src/infrastructure/renderer/services/docx-generator.service.ts`) é responsável por converter o JSON ATS otimizado em um documento Word (.docx) profissional, compatível com parsers de ATS e visualmente coerente com o PDF gerado pelo Gotenberg.

---

### 1. Fluxo de Geração

```
[Resume JSON no DynamoDB]
       │
       ├─ 1. Busca resume por ID (ResumesService.findOne)
       │
       ├─ 2. Normaliza dados (normalizeAtsResumeData)
       │
       ├─ 3. Resolve template e idioma
       │
       ├─ 4. Calcula hash SHA-256 do conteúdo
       │
       ├─ 5. Verifica se DOCX existente está atualizado (hash match)
       │      └─ Se sim → retorna docxKey existente (skip)
       │
       ├─ 6. Monta Document (biblioteca `docx`)
       │
       ├─ 7. Serializa para Buffer (Packer.toBuffer)
       │
       ├─ 8. Upload para S3 (uploadBufferWithKey)
       │
       ├─ 9. Atualiza resume no DynamoDB (attachGeneratedDocx)
       │
       └─ 10. Deleta versão anterior do S3 (se existir)
```

---

### 2. Versionamento e Cache Inteligente

O serviço evita regerar documentos idênticos usando um hash SHA-256:

```typescript
hash = SHA256(JSON.stringify({ templateId, targetLanguage, snapshot }))
```

Se o `docxHash` salvo no DynamoDB é igual ao hash calculado, o DOCX existente no S3 é reutilizado. Isso economiza CPU e chamadas ao S3 em cenários de reprocessamento (ex: webhook retry).

#### Chave de Upload no S3
```
resumes/generated/{candidateId}/{resumeId}/{templateId}/v{version}.docx
```

---

### 3. Templates e Temas

O sistema suporta **5 templates** com configurações visuais independentes:

| Template | Layout | Cor Accent | Sidebar | Uso |
|----------|--------|-----------|---------|-----|
| `harvard` | Single-column | `#D99A00` (amarelo) | ❌ | Clássico, limpo |
| `minimalist` | Single-column | `#333333` (cinza) | ❌ | Ultra-limpo |
| `linkedin` | Two-column (68%/32%) | `#0A66C2` (azul LinkedIn) | ✅ `#EAF4FF` | Social/networking |
| `professional` | Two-column (68%/32%) | `#243B53` (azul escuro) | ✅ `#F3F6F9` | Corporativo |
| `modern` | Two-column (sidebar + header colorido) | `#294A61` (teal) | ✅ `#EEF4F7` | Moderno com destaque |

#### Decisão Arquitetural: Template Forçado para DOCX
Atualmente, o método `resolveTemplateId()` **força o template `harvard`** para todos os DOCX:

```typescript
private resolveTemplateId(...): ResumeTemplateId {
  return 'harvard'; // single-column para compatibilidade com parsers ATS
}
```

**Razão:** Templates com layout two-column usam `Table` do DOCX para simular colunas. Alguns parsers ATS (como Gupy, Kenoby) não leem corretamente tabelas complexas. O `harvard` (single-column) garante parsing 100% linear.

---

### 4. Multi-Idioma

Cada template suporta 3 idiomas com labels localizados:

| Seção | PT | EN | ES |
|-------|----|----|-----|
| Summary | Resumo Profissional | Professional Summary | Resumen Profesional |
| Experience | Experiencia Profissional | Professional Experience | Experiencia Profesional |
| Skills | Habilidades | Skills | Habilidades |
| Projects | Projetos | Projects | Proyectos |
| Education | Formacao Academica | Education | Formacion Academica |
| Certifications | Certificacoes | Certifications | Certificaciones |
| Languages | Idiomas | Languages | Idiomas |

A resolução de idioma segue a hierarquia:
1. Campo `lang` no snapshot do resume (prioridade).
2. `targetLanguage` do registro no DynamoDB.
3. Fallback: `pt`.

---

### 5. Estrutura do Documento Gerado

#### Single-Column (harvard, minimalist)
```
┌─────────────────────────────┐
│       NOME COMPLETO         │
│     TÍTULO PROFISSIONAL     │
│  email | telefone | local   │
├─────────────────────────────┤
│  RESUMO PROFISSIONAL        │
│  (texto em parágrafo)       │
├─────────────────────────────┤
│  EXPERIÊNCIA PROFISSIONAL   │
│  • Cargo - Empresa (local)  │
│    Jan 2020 - Presente      │
│    · Bullet 1               │
│    · Bullet 2               │
├─────────────────────────────┤
│  HABILIDADES                │
│  Frontend: React, Vue, ...  │
│  Backend: Node, NestJS, ... │
├─────────────────────────────┤
│  PROJETOS                   │
├─────────────────────────────┤
│  FORMAÇÃO ACADÊMICA         │
├─────────────────────────────┤
│  CERTIFICAÇÕES              │
├─────────────────────────────┤
│  IDIOMAS                    │
└─────────────────────────────┘
```

#### Two-Column (linkedin, professional)
```
┌─────────────────────────────┐
│  HEADER (nome + título)     │
├──────────────────┬──────────┤
│ MAIN (68%)       │ SIDE(32%)│
│ • Resumo         │ • Contato│
│ • Experiência    │ • Skills │
│ • Projetos       │ • Certs  │
│ • Educação       │ • Idiomas│
└──────────────────┴──────────┘
```

#### Modern (sidebar + header colorido)
```
┌─────────────────────────────┐
│  HEADER (fundo colorido)    │
├──────────────────┬──────────┤
│ MAIN (68%)       │ SIDE(32%)│
│ • Experiência    │ • Resumo │
│ • Projetos       │ • Contato│
│ • Educação       │ • Skills │
│                  │ • Certs  │
│                  │ • Idiomas│
└──────────────────┴──────────┘
```

---

### 6. Formatação e Tipografia

| Elemento | Fonte | Tamanho | Estilo |
|----------|-------|---------|--------|
| Nome | Calibri | 40-44pt | Bold |
| Título | Calibri | 24pt | Normal, uppercase |
| Contato | Calibri | 19pt | Cor muted |
| Section Header | Calibri | 22pt | Bold, uppercase, borda inferior |
| Cargo/Empresa | Calibri | 21pt | Bold |
| Datas | Calibri | 19pt | Itálico |
| Bullets | Calibri | 20pt | Normal |
| Skills | Calibri | 20pt | Grupo bold + itens normal |

Margens da página: 1080 twips (~1.9cm) em todos os lados.

---

### 7. Tratamento de Erros

| Cenário | Comportamento |
|---------|--------------|
| Geração falha | Marca resume com `docxStatus: 'failed'` no DynamoDB |
| S3 upload falha | Propaga exceção (o webhook vai retentar) |
| Deleção do DOCX antigo falha | Loga warning e continua (não bloqueia) |

---

### 8. Integração com o Fluxo de Entrega

O DOCX é gerado no webhook de pagamento (`deliverMicroSaasProduct`):
1. Webhook confirma `APPROVED_CREDITED`.
2. Chama `docxGeneratorService.generateFromResume(resumeId, userId)`.
3. Recebe a `docxKey` do S3.
4. Gera presigned URL (7 dias).
5. Envia no e-mail de entrega junto com o PDF.

---

### 9. Dependências

| Pacote | Versão | Uso |
|--------|--------|-----|
| `docx` | — | Biblioteca de geração de documentos Word |
| `crypto` | Node.js built-in | Hash SHA-256 para versionamento |
| `S3Service` | Interno | Upload e deleção de arquivos |
| `ResumesService` | Interno | Busca e atualização de registros |

---

Geração de Imagens de Marketing (Instagram/Social)

## Geração de Imagens de Marketing (Instagram/Social)

O módulo de Marketing Images (`apps/api/src/core/marketing-images/`) permite gerar criativos visuais programaticamente para uso em redes sociais (Instagram, Stories, etc.) sem depender de ferramentas externas como Canva ou Figma.

---

### 1. Arquitetura

```
[API Request com dados] → [Handlebars Template] → [HTML renderizado] → [Gotenberg Screenshot] → [Buffer PNG]
```

O pipeline reutiliza a infraestrutura do Gotenberg (já disponível para PDFs) para transformar HTML em imagens de alta resolução.

---

### 2. Serviço (`MarketingImagesService`)

Localizado em `apps/api/src/core/marketing-images/marketing-images.service.ts`:

```typescript
@Injectable()
export class MarketingImagesService {
  constructor(private readonly gotenbergService: GotenbergPdfService) {}

  async generateImage(dto: GenerateMarketingImageDto): Promise<Buffer> {
    const html = this.renderTemplate(dto);
    const width = dto.width ?? 1080;
    const height = dto.height ?? 1080;
    return this.gotenbergService.generateScreenshotFromHtml(html, width, height);
  }
}
```

#### Parâmetros de Entrada (`GenerateMarketingImageDto`)

| Campo | Tipo | Padrão | Descrição |
|-------|------|--------|-----------|
| `width` | number | 1080 | Largura em pixels |
| `height` | number | 1080 | Altura em pixels |
| *(campos dinâmicos)* | — | — | Dados injetados no template Handlebars |

#### Saída
- **Formato:** PNG (padrão do Gotenberg para screenshots)
- **Resolução:** Definida pelos parâmetros width/height
- **Entrega:** Buffer em memória (pode ser salvo no S3 ou retornado direto)

---

### 3. Template Engine (Handlebars)

O serviço usa **Handlebars** para compilar templates HTML com dados dinâmicos:

#### Template Ativo
```
apps/api/src/infrastructure/renderer/template-engine/templates/marketing-instagram.template.html
```

#### Compilação
- O template é compilado uma única vez (lazy-loaded em memória).
- Fallback de path para ambiente compilado (`dist/`) vs source (`src/`).
- Se o template não for encontrado em nenhum dos paths → `InternalServerErrorException`.

#### Uso do Handlebars
```typescript
private renderTemplate(dto: GenerateMarketingImageDto): string {
  if (!this.templateDelegate) {
    const source = readFileSync(templatePath, 'utf-8');
    this.templateDelegate = Handlebars.compile(source);
  }
  return this.templateDelegate(dto);  // Injeta dados no HTML
}
```

---

### 4. Integração com Gotenberg

A geração usa o método `generateScreenshotFromHtml()` do `GotenbergPdfService`:

1. O HTML renderizado é enviado como `FormData` para `/forms/chromium/screenshot`.
2. As dimensões em pixels são convertidas para polegadas (÷ 96 DPI).
3. O Gotenberg renderiza com Chromium e retorna o screenshot como buffer.

**Diferenças do PDF:**
- Sem retentativas (single attempt).
- Sem metadados injetados.
- Saída em PNG (não PDF).

---

### 5. Casos de Uso

| Cenário | Dimensão | Descrição |
|---------|----------|-----------|
| Post Instagram (feed) | 1080×1080 | Quadrado padrão para feed |
| Story Instagram | 1080×1920 | Formato vertical 9:16 |
| Thumbnail LinkedIn | 1200×627 | Preview de link compartilhado |
| Banner genérico | Customizável | Qualquer dimensão via DTO |

---

### 6. Fluxo de Uso Típico

```
1. Admin ou automação chama POST /marketing-images/generate
2. Backend renderiza template Handlebars com os dados
3. HTML é enviado ao Gotenberg (screenshot)
4. Buffer PNG é retornado na response
5. Imagem pode ser:
   - Retornada diretamente ao cliente (download)
   - Salva no S3 para uso posterior
   - Enviada por e-mail ou API de redes sociais
```

---

### 7. Dependências

| Componente | Função |
|-----------|--------|
| `Handlebars` | Template engine para HTML dinâmico |
| `GotenbergPdfService` | Renderização de screenshot via Chromium |
| `fs.readFileSync` | Leitura do template do disco |
| Container `applin-gotenberg` | Chromium headless que gera a imagem |

---
