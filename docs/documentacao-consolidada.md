# Documentação Consolidada - Applin

Este arquivo reúne todos os documentos Markdown da pasta `docs`, organizados por categoria e preservando o conteúdo original.

## Sumário

### Arquitetura Central
- `micro-saas.md` - Documentação do Sistema: Applin Micro-SaaS Transacional

### Fluxos do Produto
- `fluxo-canvas-geracao.md` - Fluxo do Canvas — Geração, Preview e Conversão
- `seguranca-autenticacao.md` - Segurança, Autenticação e Controle de Acesso
- `integracao-gemini-ia.md` - Integração Gemini IA e Arquitetura do Gateway
- `motor-pdf-gotenberg.md` - Motor de Renderização de Currículos (Gotenberg & S3)
- `gerador-docx.md` - Gerador de Documentos DOCX (Word)
- `imagens-marketing.md` - Geração de Imagens de Marketing (Instagram/Social)

### Operação e Infraestrutura
- `guia-deploy-infraestrutura.md` - Guia de Infraestrutura, Deploy e CI/CD
- `monitoramento-metricas.md` - Sistema de Monitoramento e Métricas
- `painel-admin-metricas.md` - Painel de Administração e Métricas (Applin)

### Marketing e Growth
- `landing-pages.md` - Documentação de Landing Pages e Copywriting (Micro-SaaS)
- `guia-analytics-posthog.md` - Guia de Rastreamento & Analytics — GA4 & PostHog
- `guia-parametros-utm.md` - Guia Prático: Como usar parâmetros UTM nos seus links
- `email_marketing_flow.md` - Arquitetura e Fluxo de Email Marketing — Applin

### Ferramentas e Processos
- `tools\padrao_trello_applin_agents.md` - Padrão Trello — Distribuição, Vendas e Validação do Applin

## Arquitetura Central

### Arquivo: `micro-saas.md`

Título original: Documentação do Sistema: Applin Micro-SaaS Transacional

## Documentação do Sistema: Applin Micro-SaaS Transacional

Esta documentação detalha a arquitetura, o modelo de negócios, os endpoints públicos, a estrutura de banco de dados, o monitoramento e o painel administrativo do **Applin Micro-SaaS Transacional**.

---

### 1. Visão Geral e Modelo de Negócio

O Applin Micro-SaaS opera em um modelo **transacional puro por uso (single-checkout)**, projetado para reduzir a fricção e maximizar a taxa de conversão no primeiro contato do usuário:

1. **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via upload de PDF/DOCX ou texto) e a descrição da vaga alvo. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto de um score de alinhamento ATS básico.
2. **Paywall de Desbloqueio (R$ 9,90):** As informações detalhadas da análise ATS (pontos fracos, palavras-chave ausentes e recomendações) são exibidas de forma borrada (paywall de intenção). Para baixar os arquivos e ver o relatório completo, o usuário clica em "Pagar" e realiza um pagamento único via Pix ou Cartão através do checkout integrado do **Mercado Pago**.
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
      "utmSource": "google",
      "utmMedium": "cpc",
      "utmCampaign": "vaga_engenheiro"
    }
    ```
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
      "status": "APPROVED_CREDITED" | "PENDING" | "CREDIT_FAILED",
      "isMicroSaas": true,
      "productStatus": "READY" | "GENERATING",
      "downloadUrl": "https://s3.amazonaws.com/...signed-pdf-url",
      "docxUrl": "https://s3.amazonaws.com/...signed-docx-url"
    }
    ```

##### 5. Webhook de Confirmação de Pagamento
*   **Endpoint:** `POST /billing/webhook`
*   **Segurança:** Validação de assinatura HMAC-SHA256 (`x-signature`) e identificação de requisição (`x-request-id`).
*   **Funcionamento:** Identifica se o pagamento é do Micro-SaaS (através do payload metadata `isMicroSaas: true`). Dispara síncronamente:
    1. Renderização do PDF oficial via Gotenberg (Puppeteer).
    2. Geração da versão DOCX estruturada.
    3. Upload de arquivos ao bucket S3 privado.
    4. Geração de URLs pré-assinadas (expiração em 7 dias).
    5. Envio do e-mail de entrega através do Mail Service (Amazon SES).

---

### 4. Estratégia de Frontend e Otimização de Conversão (UX)

O frontend foi projetado com uma filosofia de "Zero Fugas" (Zero Leaks), visando a maior taxa de conversão possível.

*   **Arquitetura de Landing Pages Estáticas e Canônicas:** Todas as cópias e seções de marketing são controladas por um dicionário centralizado em `landingPages.ts`. As rotas `/lp/*` são páginas estáticas individuais (uma pasta por variante) que importam o componente `LpPageClient` com a prop `variant` correspondente. As rotas canônicas como `/curriculo-programador-junior` encapsulam as mesmas variantes para SEO orgânico. Para detalhes completos, consulte o [Catálogo de Landing Pages](docs/landing-pages.md).
*   **Cabeçalhos Anti-Fuga (Minimal Headers):** O componente `LpMinimalHeader.tsx` é utilizado nas páginas `/lp/*` e nas rotas canônicas de nicho. Ele remove completamente a navegação lateral do site — nenhum link para "Modelos" ou páginas internas.
*   **Logo com Comportamento F5:** A logo principal em ambos os cabeçalhos (`LpMinimalHeader` e `RootHeader`) não direciona para a Home. Ela possui `onClick` com `e.preventDefault(); window.location.reload();`, evitando fugas do funil.
*   **Destaque do CTA Principal:** O botão "Criar currículo grátis" (ou variantes dinâmicas por LP) utiliza `variant="brand"`. O `<Suspense>` boundary envolve o componente `HeaderCTA` (que usa `useUtmParams`) para não quebrar o build estático do Next.js, permitindo que o Radix UI (Slot via `asChild`) aplique corretamente os estilos do `variant="brand"`.
*   **Links Dinâmicos (`extra_links`):** O sistema substitui o antigo campo fixo de website por uma lista infinita e dinâmica de links (`extra_links`). Isso permite que os candidatos adicionem múltiplos links arbitrários (Lattes, Portfólios, Behance, Medium, etc) via interface limpa, onde a Engine do PDF itera e empilha automaticamente no layout. Dados legados (`website_url`) sofrem migração *zero-downtime* no backend.
*   **Inclusividade via Progressive Disclosure:** Para não intimidar usuários de áreas não-tecnológicas (ex: motoristas, professores) com campos de plataformas nichadas, os blocos de **LinkedIn** e **GitHub** no editor do currículo operam em *Progressive Disclosure*: eles só são renderizados se a IA extrair um valor válido do currículo original. Caso contrário, a interface é mantida limpa e simples, e o usuário pode utilizar o gerador de links genéricos para qualquer outra rede.

---

### 5. Painel Administrativo (`/admin`)

O painel de controle administrativo do Applin fornece monitoramento operacional completo com **10 abas** cobrindo transações, e-mails, funil, candidatos anônimos, logs, IA, VPS, requisições e alertas do Telegram.

> **Nota:** Para documentação técnica detalhada de todas as métricas, filtros, endpoints e regras de mapeamento, consulte: **[painel-admin-metricas.md](docs/painel-admin-metricas.md)**.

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

### Arquivo: `fluxo-canvas-geracao.md`

Título original: Fluxo do Canvas — Geração, Preview e Conversão

## Fluxo do Canvas — Geração, Preview e Conversão

O `/canvas` é a página central de conversão do Applin. Nela o usuário fornece seus dados, recebe a otimização gratuita com score ATS e, se satisfeito, paga R$ 9,90 para baixar PDF + DOCX + relatório completo.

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
4. **Otimização (OptimizationAgentService):** Adapta o JSON para a vaga-alvo com Gemini.
5. **Análise (AnalysisAgentService):** Calcula `alignmentScore` (0-100) e identifica melhorias.
6. **Persistência:** Salva resume no DynamoDB com `publicEditToken` único.
7. **Agendamento de E-mails:** Agenda régua de recuperação de paywall (se não pagar).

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

### 7. Checkout (Mercado Pago)

#### Fluxo
1. Usuário clica "Baixar PDF, DOCX e Relatório — R$ 9,90".
2. Frontend recupera UTMs do `sessionStorage`.
3. Chama `POST /billing/public-checkout` com: `email`, `resumeId`, `publicEditToken`, `returnUrl`, UTMs.
4. Backend cria preferência no Mercado Pago e retorna `{ initPoint, preferenceId, orderId }`.
5. `orderId` é salvo no `localStorage` (chave `applin_pending_order_id`) antes do redirect.
6. `window.location.href = data.initPoint` redireciona ao Mercado Pago.
7. Fallback de 8 segundos: se a navegação não ocorrer, libera o botão novamente.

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

### Arquivo: `seguranca-autenticacao.md`

Título original: Segurança, Autenticação e Controle de Acesso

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

### Arquivo: `integracao-gemini-ia.md`

Título original: Integração Gemini IA e Arquitetura do Gateway

## Integração Gemini IA e Arquitetura do Gateway

Este documento descreve como o Applin interage com o Google Gemini. O foco do produto é extrair dados brutos de currículos legados, otimizá-los para sistemas de recrutamento robóticos (ATS) e analisar o alinhamento com a vaga-alvo.

---

### 1. Módulo de IA (`AiModule`)

O módulo de IA (`apps/api/src/infrastructure/ai/ai.module.ts`) exporta quatro serviços:

| Serviço | Responsabilidade | Modelo Padrão |
|---------|-----------------|---------------|
| `AiGatewayService` | Orquestração, rotação de chaves, fallback de modelos | — |
| `ExtractionAgentService` | Extrai currículo bruto → JSON ATS estruturado | `gemini-2.5-flash-lite` |
| `OptimizationAgentService` | Otimiza currículo para a vaga específica | `gemini-2.5-flash` |
| `AnalysisAgentService` | Analisa alinhamento currículo × vaga, gera score e melhorias | `gemini-2.5-flash` |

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

### 4. Agente de Otimização (`OptimizationAgentService`)

O otimizador adapta o currículo estruturado para a vaga-alvo, mantendo fidelidade aos fatos.

#### Regras de Otimização
*   Preservar fatos: empresas, datas, certificações, instituições, métricas, links e títulos de projeto.
*   Usar palavras-chave da vaga **apenas quando houver evidência** no currículo base.
*   Reescrever bullets com verbos de ação, objetivos curtos e verificáveis.
*   Summary: máximo 3 frases / 550 caracteres, direto e aderente à vaga.
*   Suporte a idiomas: `pt` (brasileiro), `en` (EUA/UK), `es` (espanhol neutro) — definido por `targetLanguage`.

#### Input/Output
```typescript
interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
}

interface OptimizeResumeOutput {
  resumeData: AtsResumeData;
  warnings: string[];
  model: string; // modelo que efetivamente gerou
}
```

---

### 5. Agente de Análise (`AnalysisAgentService`)

Analisa o alinhamento entre o currículo otimizado e a descrição da vaga, identificando melhorias realizadas em relação ao currículo original.

#### Output do Agente
```typescript
interface AnalyzeAlignmentOutput {
  alignmentScore: number;       // 0-100 (% de requisitos atendidos)
  improvements: Array<{         // 2-3 melhorias estratégicas feitas
    title: string;
    description: string;
  }>;
  strengths: string[];          // 3-4 pontos fortes (max 15 palavras cada)
  attentionPoints: string[];    // 2-3 lacunas identificadas
  recommendations: string[];   // 2-3 sugestões práticas
}
```

#### Fallbacks de Segurança
Se a IA retornar arrays vazios ou inválidos, o agente aplica valores de fallback:
*   `improvements`: "Otimização Estratégica — Adaptamos seu currículo com foco nos requisitos principais da vaga."
*   `strengths`: "Currículo enviado com sucesso"
*   `attentionPoints`: "Revise o currículo antes de enviar"
*   `recommendations`: "Revise o alinhamento com a vaga"

---

### 6. Variáveis de Ambiente

| Variável | Valor Padrão (.env.example) | Descrição |
|----------|----------------------------|-----------|
| `GEMINI_API_KEYS` | — | Array de chaves separadas por vírgula |
| `AI_MODEL_PRIMARY` | `gemini-2.5-flash` | Modelo primário de fallback |
| `AI_MODEL_MEDIUM` | `gemini-2.5-flash-lite` | Modelo intermediário |
| `AI_MODEL_LIGHT` | `gemini-2.5-flash-lite` | Modelo leve (último recurso) |
| `GEMINI_MODEL_EXTRACT` | `gemini-2.5-flash-lite` | Modelo para extração |
| `GEMINI_MODEL_OPTIMIZE` | `gemini-2.5-flash` | Modelo para otimização |
| `GEMINI_MODEL_ANALYSIS` | `gemini-2.5-flash` | Modelo para análise de alinhamento |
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

### Arquivo: `motor-pdf-gotenberg.md`

Título original: Motor de Renderização de Currículos (Gotenberg & S3)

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

### Arquivo: `gerador-docx.md`

Título original: Gerador de Documentos DOCX (Word)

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

### Arquivo: `imagens-marketing.md`

Título original: Geração de Imagens de Marketing (Instagram/Social)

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

## Operação e Infraestrutura

### Arquivo: `guia-deploy-infraestrutura.md`

Título original: Guia de Infraestrutura, Deploy e CI/CD

## Guia de Infraestrutura, Deploy e CI/CD

O ecossistema do Applin é 100% conteinerizado usando Docker. Isso garante que o motor backend (composto da API, Renderizador de PDF e Túnel de rede) rode exatamente do mesmo jeito na máquina do desenvolvedor e no servidor de produção (VPS).

### 1. Topologia do Ambiente

A infraestrutura é definida pelas configurações orquestradas via `docker-compose.yml`. Ambos os ambientes (local e produção) possuem **quatro serviços** isolados interagindo numa rede de ponte fechada (`internal-net`):

| # | Serviço | Container (Produção) | Imagem | Função |
|---|---------|---------------------|--------|--------|
| 1 | API Core | `applin-api` | `genildodocker/applin-api:latest` | Backend NestJS (Node 20 Alpine) |
| 2 | Gotenberg | `applin-gotenberg` | `gotenberg/gotenberg:8` | Chromium headless para renderização PDF |
| 3 | Docker Proxy | `applin-docker-proxy` | `tecnativa/docker-socket-proxy` | Proxy readonly do Docker socket |
| 4 | Cloudflare Tunnel | `applin-cloudflared` | `cloudflare/cloudflared:latest` | Túnel criptografado (substitui Nginx/SSL) |

#### Detalhes dos Serviços

1.  **API Core (`applin-api`)**: Roda a imagem Node 20 Alpine (multi-stage build) via registro Docker Hub (`genildodocker/applin-api`). Configurada com limite de `384MB RAM` e `0.75 CPU`. Healthcheck via requisição HTTP a `/api` a cada 30s.
2.  **Gotenberg (`applin-gotenberg`)**: Servidor Chromium headless (versão 8) para renderização de currículos. Flags de configuração:
    - `--chromium-clear-cache` e `--chromium-clear-cookies` — anti-vazamento de memória entre renderizações
    - `--chromium-disable-javascript=false` — JavaScript **habilitado** (necessário para renderizar templates React)
    - `--libreoffice-disable-routes` e `--pdfengines-disable-routes` — desativa rotas não utilizadas
    - Configurado com `256MB` de shared memory (`shm_size`) e limite de `512MB RAM` / `1.0 CPU`
3.  **Docker Proxy (`applin-docker-proxy`)**: Proxy readonly do Docker Socket (imagem `tecnativa/docker-socket-proxy`). Expõe apenas informações de containers (`CONTAINERS=1`). Permite que a API leia métricas de infraestrutura sem acesso direto ao socket. Limite de `48MB RAM` / `0.15 CPU`.
4.  **Cloudflare Tunnel (`applin-cloudflared`)**: Em vez de expor portas (`80/443`) ou gerenciar SSL/Nginx na VPS, este container abre um túnel criptografado direto com a rede da Cloudflare, que atua como Firewall, Cache e CDN de borda. Depende do healthcheck da API para iniciar (`service_healthy`). Limite de `96MB RAM` / `0.25 CPU`.

#### Rede e Isolamento

Todos os serviços se comunicam exclusivamente pela rede bridge interna `internal-net`. A API acessa o Gotenberg via hostname interno (`gotenberg:3000`) e o Docker Proxy via `docker-proxy:2375` (ou `applin-docker-proxy:2375` em produção). Nenhuma porta é exposta publicamente além do túnel Cloudflare.

---

### 2. Fluxo de CI/CD (Integração e Entrega Contínuas)

O pipeline é definido em `.github/workflows/api-ci.yml` e automatiza lint, build, testes e push da imagem Docker.

#### Etapas do Pipeline

| Etapa | Trigger | Ação |
|-------|---------|------|
| **build-and-test** | Push ou PR em `main`/`developer` (paths: `apps/api/**`) | `npm ci` → `npm run lint` → `npm run build` → `npm run test` |
| **push_to_registry** | Push (merge) em `main` ou `developer` (somente) | Build multi-arch (QEMU/Buildx) → Push para Docker Hub |

#### Regras de Tagging

*   **Branch `main` → Tag `latest`:** Qualquer merge na branch principal gera a imagem de **Produção Estável**.
*   **Branch `developer` → Tag `dev`:** Commits na área de homologação geram a tag `dev` para staging.
*   **Todas as branches → Tag `sha-<commit>`:** Toda build também recebe uma tag com o SHA do commit para rastreabilidade.
*   **Feature Branches (Ex: `micro-saas`):** Não disparam push automatizado — devem passar via Pull Request.

#### Dockerfile (Multi-Stage Build)

```dockerfile
## Stage 1: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

## Stage 2: Production
FROM node:20-alpine
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001 -G nodejs
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
RUN chown -R nestjs:nodejs /app
USER nestjs
EXPOSE 3000
CMD ["node", "dist/main"]
```

---

### 3. Arquivos de Configuração

| Arquivo | Ambiente | Descrição |
|---------|----------|-----------|
| `deploy/api/docker-compose.yml` | Local (Dev) | Builda a API localmente + levanta Gotenberg, Tunnel e Proxy |
| `deploy/api/image/docker-compose.yml` | Produção (VPS) | Puxa imagem do Docker Hub (`genildodocker/applin-api:${API_TAG:-latest}`) |
| `apps/api/Dockerfile` | Build | Multi-stage build da API NestJS |
| `.github/workflows/api-ci.yml` | CI/CD | Pipeline GitHub Actions |

---

### 4. Comandos Práticos do Dia-a-Dia

#### A. Para Desenvolver Localmente
Para simular a arquitetura backend em sua própria máquina, execute (na raiz do projeto):
```bash
docker compose -f deploy/api/docker-compose.yml up -d --build
```
Isto builda a API com as dependências Node locais e levanta os 4 serviços. O frontend se conecta em `localhost:3000`.

#### B. Para Atualizar o Servidor de Produção (VPS)
Sempre que uma nova build finalizar no Docker Hub (merge em `main`), entre no terminal da VPS e rode:
```bash
docker compose -f deploy/api/image/docker-compose.yml pull && docker compose -f deploy/api/image/docker-compose.yml up -d
```
O `pull` garante o download forçado da nova tag `latest`, enquanto o `up -d` reinicia os microserviços em background com downtime quase invisível.

#### C. Para Verificar Saúde dos Containers
```bash
docker compose -f deploy/api/image/docker-compose.yml ps
docker logs applin-api --tail 50
```

---

### 5. Variáveis de Ambiente Relevantes à Infraestrutura

| Variável | Valor Padrão | Descrição |
|----------|-------------|-----------|
| `GOTENBERG_URL` | `http://localhost:3333` | URL interna do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | `20000` | Timeout base para renderização PDF |
| `GOTENBERG_IMAGE` | `gotenberg/gotenberg:8` | Imagem Docker do Gotenberg |
| `TUNNEL_TOKEN` | — | Token do Cloudflare Tunnel |
| `CLOUDFLARED_IMAGE` | `cloudflare/cloudflared:latest` | Imagem Docker do Cloudflared |
| `API_TAG` | `latest` | Tag da imagem da API no Docker Hub |
| `DOCKER_PROXY_URL` | `http://docker-proxy:2375` | URL do proxy Docker socket |

---

### Arquivo: `monitoramento-metricas.md`

Título original: Sistema de Monitoramento e Métricas

## Sistema de Monitoramento e Métricas

O `MonitoringService` (`apps/api/src/core/monitoring/monitoring.service.ts`) é o serviço central de observabilidade do Applin. Ele coleta métricas de sistema, requisições HTTP, e-mails, currículos, billing e IA — disponibilizando tudo para o painel admin via snapshot JSON.

---

### 1. Arquitetura de Coleta

O sistema opera em **duas camadas** de persistência:

| Camada | Armazenamento | Escopo | Sobrevive Restart? |
|--------|--------------|--------|:-----------------:|
| Memória (in-process) | Variáveis do NestJS | Sessão do processo | ❌ |
| DynamoDB (persistido) | Tabela `applin-global-metrics` | Histórico acumulativo | ✅ |

#### Quando cada camada é usada
- **Memória:** Métricas de alta frequência (response times, RPM, requests recentes).
- **DynamoDB:** Contadores acumulativos (total de e-mails, gerações, pagamentos, receita, erros de IA).

---

### 2. Categorias de Métricas

#### 2.1 Sistema (Hardware/Runtime)
Coletado via `os` e `process` do Node.js:

| Métrica | Descrição |
|---------|-----------|
| `uptime` | Segundos desde o boot do processo |
| `cpuUsage` | % média de uso dos cores |
| `cpuCores` | Número de cores disponíveis |
| `loadAvg` | Load average (1, 5, 15 min) |
| `memoryTotal/Free/Used` | RAM da máquina |
| `memoryUsedPercent` | % de RAM usada |
| `processMemory` | RSS, heap total/used, external (V8) |
| `platform/arch/nodeVersion` | Ambiente de runtime |
| `hostname` | `HOST_MACHINE_NAME` ou hostname do OS |

#### 2.2 Requisições HTTP
Alimentado pelo `HttpLoggingInterceptor` a cada request:

| Métrica | Descrição |
|---------|-----------|
| `totalRequests` | Contador total de requests |
| `statusCodes` | Mapa de contagem por status (200, 404, 500...) |
| `avgResponseTime` | Média de latência (ms) |
| `p95ResponseTime` | Percentil 95 de latência |
| `p99ResponseTime` | Percentil 99 de latência |
| `topEndpoints` | Top 15 endpoints por volume |
| `requestsPerMinute` | Array dos últimos 60 minutos (RPM) |
| `recentRequests` | Últimas 100 requisições (path, timestamp, duration, status) |

**Limites de memória:**
- Máximo 1000 response times retidos (sliding window).
- Máximo 60 entradas de RPM (1 hora de histórico).
- Máximo 100 requests recentes.

#### 2.3 E-mails
Rastreamento por tipo de e-mail:

| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `sent` (por tipo) | `trackEmailSent(type)` | DynamoDB (`emails_sent_{type}`) |
| `failed` (por tipo) | `trackEmailFailed(type)` | DynamoDB (`emails_failed_{type}`) |
| `totalSent` | Soma de todos os tipos | DynamoDB |
| `totalFailed` | Soma de todos os tipos | DynamoDB |

#### 2.4 Currículos
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `totalGenerated` | `trackResumeGenerated(lang, template)` | DynamoDB |
| `totalFailed` | `trackResumeFailed()` | DynamoDB |
| `byLanguage` | Contagem por idioma | DynamoDB (`resumes_lang_{lang}`) |
| `byTemplate` | Contagem por template | DynamoDB (`resumes_template_{tpl}`) |
| `lastGeneratedAt` | Timestamp da última geração | Memória |

#### 2.5 Billing
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `checkoutsCreated` | `trackCheckoutCreated()` | DynamoDB |
| `paymentsApproved` | `trackPaymentApproved(amount)` | DynamoDB |
| `paymentsFailed` | `trackPaymentFailed()` | DynamoDB |
| `totalRevenue` | Soma acumulativa (centavos) | DynamoDB |

#### 2.6 Inteligência Artificial
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `successCount` | `trackAiGeneration(duration)` | DynamoDB |
| `errorsCount` | `trackAiError()` | DynamoDB |
| `avgDurationMs` | `time_sum / success_count` | Calculado |
| `byModel` | Por modelo: success, errors, avgDuration | DynamoDB (`ai_model_{name}_*`) |

#### 2.7 VPS e Containers
Coletado via Docker Socket Proxy (`DOCKER_PROXY_URL`):

| Métrica | Descrição |
|---------|-----------|
| `containers[].name` | Nome do container |
| `containers[].state` | running, exited, etc. |
| `containers[].status` | Status textual (ex: "Up 3 days") |
| `containers[].restarts` | Contagem de restarts |
| `containers[].memoryUsageBytes` | RAM usada (excluindo cache) |
| `containers[].memoryLimitBytes` | Limite configurado |
| `containers[].memoryPercent` | % de RAM usada |
| `containers[].cpuPercent` | % de CPU |
| `disk.totalGb` | Disco total (via `df`) |
| `disk.usedGb` | Disco usado |
| `disk.percent` | % de uso |

**Filtro:** Apenas containers com "applin" no nome são retornados.

---

### 3. Endpoints de Acesso

| Método | Endpoint | Proteção | Retorno |
|--------|----------|----------|---------|
| GET | `/admin/monitoring` | JWT Admin | `MonitoringSnapshot` completo |
| GET | `/admin/monitoring/ai` | JWT Admin | Status do gateway IA + diagnósticos |
| POST | `/admin/monitoring/ai/diagnostics` | JWT Admin | Executa probe em todas as chaves |

---

### 4. Persistência no DynamoDB

#### Tabela: `applin-global-metrics`
- **PK:** `id = 'global_metrics'` (registro único)
- **Operação:** `UpdateCommand` com `ADD` atômico (increment)
- **Padrão de chaves:**
  - `emails_sent_{type}` / `emails_failed_{type}`
  - `resumes_totalGenerated` / `resumes_totalFailed`
  - `resumes_lang_{lang}` / `resumes_template_{template}`
  - `billing_checkoutsCreated` / `billing_paymentsApproved` / `billing_paymentsFailed` / `billing_totalRevenue`
  - `ai_generation_success_count` / `ai_errors_count` / `ai_generation_time_sum`
  - `ai_model_{safeName}_success` / `ai_model_{safeName}_errors` / `ai_model_{safeName}_time_sum`

#### Leitura
`getPersistedMetrics()` faz `GetCommand` no registro `global_metrics` e retorna todas as chaves como `Record<string, number>`.

---

### 5. Integração com Outros Serviços

| Serviço Chamador | Método do Monitoring | Quando |
|-----------------|---------------------|--------|
| `HttpLoggingInterceptor` | `trackRequest(path, status, durationMs)` | A cada request HTTP |
| `EmailCampaignsService` | `trackEmailSent(type)` / `trackEmailFailed(type)` | Envio/falha de e-mail |
| `ResumesService` | `trackResumeGenerated(lang, tpl)` / `trackResumeFailed()` | Geração de currículo |
| `BillingService` | `trackCheckoutCreated()` / `trackPaymentApproved(amt)` / `trackPaymentFailed()` | Checkout e webhook |
| `AiGatewayService` | `trackAiGeneration(ms)` / `trackAiError()` / `trackAi*ByModel()` | Chamadas ao Gemini |

---

### 6. Métricas do Docker (Detalhes Técnicos)

A comunicação com o Docker usa HTTP via socket proxy:

```typescript
// Produção: via proxy TCP
http.request({ hostname: 'applin-docker-proxy', port: 2375, path: '/containers/json?all=true' })

// Dev (fallback): via unix socket
http.request({ socketPath: '/var/run/docker.sock', path: '/containers/json?all=true' })
```

Para cada container, o serviço faz 2 chamadas adicionais:
1. `/containers/{id}/json` → RestartCount
2. `/containers/{id}/stats?stream=false` → CPU e memória em tempo real

**Timeout:** 2s por chamada (5s para stats). Se falhar, retorna array vazio sem erro.

---

### Arquivo: `painel-admin-metricas.md`

Título original: Painel de Administração e Métricas (Applin)

## Painel de Administração e Métricas (Applin)

O Painel Administrativo, acessível na rota `/admin`, é a central de comando do Applin. Ele se conecta diretamente à API NestJS para consolidar métricas transacionais, operacionais e de marketing, permitindo gestão em tempo real sem a necessidade de acessar o banco de dados (DynamoDB) ou a infraestrutura da AWS.

**Autenticação:** O acesso é protegido por login em `/admin/login`. Tokens expirados resultam em redirecionamento automático com flag `?expired=true`.

---

### 1. Estrutura de Abas

O painel é organizado em **10 abas** independentes, cada uma com carregamento sob demanda (lazy loading):

| # | Aba | ID Interno | Descrição |
|---|-----|-----------|-----------|
| 1 | Geral | `general` | Health checks, Telegram, configurações do sistema |
| 2 | Transações | `transactions` | Vendas, faturamento, filtros e UTM analytics |
| 3 | E-mails | `emails` | Campanhas de e-mail agendadas/enviadas/canceladas |
| 4 | Funil de Conversão | `funnel` | Métricas do funil (visualização → checkout → pagamento) |
| 5 | Gerações Anônimas | `candidates` | Shadow Profiles (`anon_{email}`) criados pelo sistema |
| 6 | Logs de Eventos | `logs` | Eventos operacionais com filtro por nível (info/warn/error) |
| 7 | IA & Modelos | `ai` | Gateway de IA, status de chaves, cooldowns, diagnósticos |
| 8 | VPS & Containers | `vps` | Status da infraestrutura (ACTIVE/MAINTENANCE) |
| 9 | Requisições | `requests` | Monitoramento de requisições HTTP ao backend |
| 10 | Canais de Alerta | `notifications` | Status e teste do Telegram bot |
| 11 | Leads Capturados | `leads` | Monitoramento da base de leads capturados (Estratégia PLG) |

---

### 2. Aba "Geral" — Saúde do Sistema e Configurações

A aba padrão ao abrir o painel. Consome os seguintes endpoints:

#### Métricas Operacionais (Health Checks)
*   **Endpoint:** `GET /admin/monitoring`
*   **Status do Banco de Dados (DynamoDB):** Verifica se a API tem permissão de leitura/gravação nas tabelas core.
*   **Integração do Telegram:** Status retornado por `GET /admin/notifications/telegram/status`:
    - `enabled` — Se o bot de vendas está habilitado
    - `tokenConfigured` / `chatIdConfigured` — Configuração do bot principal
    - `alertBotEnabled` / `alertBotTokenConfigured` / `alertBotChatIdConfigured` — Bot de alertas de falha
*   **Teste de Telegram:** Botão que dispara `POST /admin/notifications/telegram/test` e retorna `{ sent: boolean, messageId: number | null }`.
*   **Parâmetros de Faturamento:** Lê variáveis de ambiente do servidor, como `BILLING_MICRO_SAAS_PRICE` (valor praticado: R$ 9,90).

#### Links e Configurações Dinâmicas
*   **Suporte via WhatsApp:** Exibe e permite validar o número configurado (`NEXT_PUBLIC_WHATSAPP_SUPPORT_URL`), garantindo que os clientes sejam direcionados para o atendente correto.

---

### 3. Aba "Transações" — Gestão de Vendas e Métricas de Marketing

Consome `GET /admin/transactions?limit=50&cursor={cursor}` com paginação baseada em cursor.

#### Indicadores Agregados (Cards Superiores)
O painel calcula no frontend a partir dos dados carregados:
*   **Total de Vendas Aprovadas:** Soma do campo `amount` de todas as transações com status `APPROVED_CREDITED`.
*   **Transações Pendentes:** Contagem de transações no status `PENDING`.
*   **Desempenho por UTM Source:** Ranking das origens de tráfego que mais convertem. Agrupa apenas transações aprovadas por `utmSource`, exibindo receita total e quantidade de vendas por origem. Origens sem UTM são exibidas como "Direto / Orgânico".

#### Tabela Inteligente de Transações
Uma tabela interativa lista todas as intenções de compra.

*   **Status possíveis:** `APPROVED_CREDITED`, `PENDING`, `PROCESSING`, `CREDIT_FAILED`.
*   **Filtros de Pesquisa:** Busca por e-mail do usuário, `paymentId` ou `mpPaymentId` (ID do Mercado Pago).
*   **Filtro por Status:** Dropdown que filtra por qualquer um dos 4 status acima.
*   **Mapeamento Retrocompatível:** O sistema mantém o histórico financeiro intacto. Pacotes legados gerados antes do pivô para Micro-SaaS são calculados com seus preços originais:
    - `pack_trial` → R$ 9,90
    - `pack_popular` → R$ 19,90
    - `pack_elite` → R$ 29,90
*   **Coluna de Marketing (UTM):** Cada transação exibe os campos `utmSource`, `utmMedium` e `utmCampaign`. Esses valores são capturados no frontend (via `sessionStorage`) e enviados no payload de `POST /billing/public-checkout`.

#### Campos da Transação (Interface `AdminTransaction`)
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `paymentId` | string | ID interno do pagamento (Preference ID do MP) |
| `mpPaymentId` | string | ID real do pagamento confirmado pelo MP |
| `email` | string | E-mail do comprador |
| `status` | string | Status da transação |
| `amount` | number | Valor em reais |
| `resumeId` | string | Currículo associado |
| `isMicroSaas` | boolean | Flag de transação Micro-SaaS vs legado |
| `utmSource` | string | Origem do tráfego |
| `utmMedium` | string | Meio de aquisição |
| `utmCampaign` | string | Campanha específica |
| `createdAt` | number | Timestamp de criação |

---

### 4. Aba "E-mails" — Campanhas Pós-Venda

Consome `GET /admin/email-campaigns/stats` e exibe:
*   **Scheduled:** E-mails agendados para envio futuro.
*   **Sent:** E-mails já disparados com sucesso.
*   **Cancelled:** Campanhas canceladas manualmente.
*   **Cancelled by Payment:** Canceladas porque o pagamento não foi confirmado.
*   **Failed:** E-mails que falharam no envio (bounce, reject, etc.).

---

### 5. Aba "Gerações Anônimas" — Shadow Profiles

Consome `GET /admin/candidates?limit=50&cursor={cursor}` e `GET /admin/candidates/stats`.

Lista todos os perfis anônimos (Shadow Profiles) criados automaticamente pelo sistema no formato `anon_{email_sanitizado}`. Permite visualizar:
*   Nome, e-mail, telefone (E.164) e localização do candidato.
*   Data de criação e última atualização.
*   Busca por nome, e-mail, telefone ou localização.
*   Estatísticas agregadas (total de perfis, crescimento).

---

### 6. Aba "Logs de Eventos" — Eventos Operacionais

Consome `GET /admin/notifications/events/recent` e exibe logs do sistema com:
*   **Filtro por nível:** `info`, `warn`, `error` ou todos.
*   **Busca textual:** Por mensagem, nome do evento ou userId.
*   **Campos exibidos:** `event`, `message`, `level`, `userId`, timestamp.

---

### 7. Aba "Leads Capturados" — Estratégia PLG (Isca Digital)

Consome `GET /leads/admin` e varre a tabela `TABLE_LEADS` no DynamoDB (operação _Scan_).

Lista todos os usuários que consumiram materiais gratuitos no funil do Applin, como o envio da página `/lp/template-gratis`.
*   A tabela de exibição contém: **Email do Lead**, **Data de Captação** e **Origem (Source)**.
*   A lista é ordenada automaticamente de forma cronológica decrescente (do lead mais recente para o mais antigo).
*   Métrica fundamental para o rastreio da eficiência do tráfego topo de funil na aquisição de e-mails para remarketing.

---

### 8. Aba "IA & Modelos" — Gateway de Inteligência Artificial

Consome `GET /admin/monitoring/ai` e permite executar diagnósticos via `POST /admin/monitoring/ai/diagnostics`.

*   **Status do Gateway:** Mostra quais chaves de API (Google Gemini) estão ativas, em cooldown ou expiradas.
*   **Cooldown Timer:** Countdown local em tempo real para cada chave em cooldown.
*   **Diagnóstico sob demanda:** Testa conectividade e latência de cada chave configurada.
*   **Configuração ambiental:** Exibe o modelo ativo e parâmetros de rotação de chaves.

---

### 8. Integração com Alertas do Telegram

Para garantir que o gestor não precise ficar com a página `/admin` aberta o tempo todo, a API backend dispara notificações assíncronas para o Telegram em cenários críticos:

1.  **Conversão Aprovada:** Sempre que a rota `POST /billing/webhook` confirma o status `APPROVED_CREDITED`, o bot do Telegram envia uma mensagem formatada com valor e origem UTM.
2.  **Falha de Entrega (Logs Críticos):** Se a geração do PDF/DOCX falhar (erro no Gotenberg) ou se o Amazon SES rejeitar o e-mail (Bounced/Spam), o bot de alertas emite uma notificação para atuação imediata, minimizando chargebacks ou reclamações.

#### Dois Bots Independentes
O sistema opera com **dois bots** separados no Telegram:
*   **Bot de Vendas:** Notifica sobre transações aprovadas (configurado via `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
*   **Bot de Alertas:** Notifica sobre falhas operacionais (configurado via `TELEGRAM_ALERT_BOT_TOKEN` + `TELEGRAM_ALERT_CHAT_ID`).

---

### 9. Endpoints da API Consumidos pelo Painel

| Método | Endpoint | Aba | Descrição |
|--------|----------|-----|-----------|
| GET | `/admin/monitoring` | Geral | Health check e métricas do sistema |
| GET | `/admin/notifications/telegram/status` | Geral / Notificações | Status dos bots |
| POST | `/admin/notifications/telegram/test` | Geral / Notificações | Envia mensagem de teste |
| GET | `/admin/notifications/events/recent` | Logs | Eventos operacionais recentes |
| GET | `/admin/transactions?limit=50&cursor=X` | Transações | Lista paginada de transações |
| GET | `/admin/candidates?limit=50&cursor=X` | Gerações Anônimas | Lista de shadow profiles |
| GET | `/admin/candidates/stats` | Gerações Anônimas | Estatísticas agregadas |
| GET | `/admin/email-campaigns/stats` | E-mails | Stats de campanhas de e-mail |
| GET | `/admin/monitoring/ai` | IA & Modelos | Status do gateway de IA |
| POST | `/admin/monitoring/ai/diagnostics` | IA & Modelos | Executa diagnóstico das chaves |
| GET | `/leads/admin` | Leads Capturados | Retorna a lista completa de leads capturados ordenados por data |

---

## Marketing e Growth

### Arquivo: `landing-pages.md`

Título original: Documentação de Landing Pages e Copywriting (Micro-SaaS)

## Documentação de Landing Pages e Copywriting (Micro-SaaS)

Este documento é o **repositório central de copywriting e estruturação** de todas as páginas de conversão (Landing Pages) do Applin Micro-SaaS. Ele dita as regras de como cada página aborda um público diferente para maximizar a conversão.

---

### 1. Arquitetura de Roteamento (Next.js App Router)

A arquitetura do Applin utiliza duas abordagens de roteamento para as Landing Pages para balancear flexibilidade de marketing e SEO (Search Engine Optimization):

#### A. Rotas Estáticas de Aquisição de Tráfego (`/lp/*`)
Páginas individuais criadas fisicamente na pasta `apps/front/src/app/lp/` (uma por variante). Cada arquivo `page.tsx` importa o componente `LpPageClient` passando a prop `variant` correspondente, que lê o copywriting do dicionário centralizado `landingPages.ts`.
*   **Vantagem:** Permite criar novas páginas para campanhas de Ads adicionando uma pasta e uma entrada no registry. As rotas são estáticas (pré-renderizáveis), evitando problemas com variantes inválidas.
*   **Cabeçalho utilizado:** `LpMinimalHeader.tsx` (anti-fuga, sem navegação).
*   **URLs ativas:**
    - `/lp/instagram`
    - `/lp/whatsapp`
    - `/lp/google`
    - `/lp/facebook`
    - `/lp/reddit`
    - `/lp/linkedin`
    - `/lp/template-gratis` (Isca Digital - PLG)

#### B. Rotas Canônicas (Foco em SEO)
Páginas criadas fisicamente na pasta `app/` para capturar tráfego de pesquisa orgânica no Google com URLs ricas em palavras-chave. Possuem metadados estáticos de SEO fortes (`metadata` com `canonical`, `openGraph`, etc.).

| Rota | Componente Interno | Variante | Cabeçalho |
|------|-------------------|----------|-----------|
| `/curriculo-com-ia` | `LandingPageClient` (local) | N/A (landing completa própria) | `RootHeader` |
| `/curriculo-programador-junior` | `LpPageClient` | `junior` | `LpMinimalHeader` |
| `/curriculo-para-estagio` | `LpPageClient` | `estagio` | `LpMinimalHeader` |
| `/curriculo-ats-gupy` | `LpPageClient` | `gupy` | `LpMinimalHeader` |

> **Nota:** A rota `/curriculo-com-ia` é um caso especial. Ela **não** utiliza o `LpPageClient` nem lê do `landingPagesRegistry`. Possui um componente `LandingPageClient.tsx` próprio com estrutura de seções expandida (14 seções incluindo BeforeAfter, AudienceSection, InterviewConversion, MessageReinforcement, CtaFinal) e usa o `RootHeader` com navegação completa (link para "Modelos").

> **Nota 2:** As variantes de nicho (`estagio`, `junior`, `gupy`) **não possuem** rotas em `/lp/`. Elas existem apenas como rotas canônicas de SEO. O registry `landingPages.ts` contém seus dados para que o `LpPageClient` as renderize corretamente.

---

### 2. Estratégia de Cabeçalhos e Conversão

#### `LpMinimalHeader.tsx` — Páginas de Tráfego Pago
Utilizado em todas as páginas `/lp/*` e nas rotas canônicas de nicho (`/curriculo-programador-junior`, `/curriculo-para-estagio`, `/curriculo-ats-gupy`).
*   **Estratégia Anti-Fuga:** A logo do Applin **não direciona para a home**. Ela possui um `onClick` com `e.preventDefault(); window.location.reload();`, funcionando como um "F5". O único botão de saída é o CTA de conversão (`variant="brand"`).
*   **Propagação de UTMs:** O hook `useUtmParams()` constrói a URL do CTA com os parâmetros UTM da página atual, garantindo que o usuário leve as tags até o `/canvas`.
*   **Sem navegação lateral:** Nenhum link para "Modelos", "Preços" ou "Sobre".

#### `RootHeader.tsx` — Landing Principal (`/curriculo-com-ia`)
Utilizado na rota canônica principal de SEO.
*   **Comportamento da Logo:** Mesmo padrão F5 (reload ao clicar).
*   **Navegação:** Exibe link para "Modelos".
*   **CTA encapsulado em `<Suspense>`:** O componente `HeaderCTA` usa `useUtmParams()` (que depende de `useSearchParams`), exigindo um boundary `<Suspense>` para não quebrar o build estático do Next.js.
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

---

### 3. Componente `LpPageClient` — Renderização Condicional de Seções

O `LpPageClient` (`apps/front/src/components/landing/LpPageClient.tsx`) é o motor que monta as páginas de campanha. Ele:
1.  Recebe a `variant` como prop.
2.  Busca a configuração no `landingPagesRegistry[variant]` (fallback para `google`).
3.  Renderiza **condicionalmente** as seções com base no array `sections` da variante.
4.  Injeta analytics (`trackEvent('visitou_lp_segmentada', { variant, ...utmParams })`).
5.  Adiciona um CTA Final fixo em todas as variantes: "Teste grátis. Pague só se gostar."

**Seções disponíveis:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.

---

### 4. Catálogo de Variantes (Copywriting Completo)

Todas as cópias abaixo estão centralizadas no arquivo fonte `apps/front/src/config/landingPages.ts`. O preço é dinâmico via `MICRO_SAAS_PRICE_LABEL` (atualmente R$ 9,90). Qualquer agente ou copywriter deve utilizar estes textos como base para criar e-mails, anúncios e criativos.

#### 📱 Tráfego: Instagram (`/lp/instagram`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 📲 Viu no Instagram?
*   **Headline:** Seu currículo pode estar travando suas entrevistas.
*   **Subheadline:** Cole a vaga, envie seu currículo e a IA adapta tudo em menos de 3 minutos — com score ATS, palavras-chave e PDF profissional. Grátis para testar.
*   **CTA Principal:** Testar grátis agora
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 9,90 se gostar.
*   **Bullets de Valor:**
    1. Score ATS grátis antes de pagar
    2. Sem cadastro ou senha
    3. PDF + DOCX no seu e-mail

#### 💬 Tráfego: WhatsApp (`/lp/whatsapp`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** 💬 Recebeu esse link?
*   **Headline:** Currículo pronto para essa vaga. Sem cadastro.
*   **Subheadline:** Envie seu currículo, cole a descrição da vaga e receba uma versão adaptada em minutos. Veja o resultado antes de pagar qualquer coisa.
*   **CTA Principal:** Adaptar meu currículo
*   **Trust Line:** Grátis para testar. R$ 9,90 para baixar PDF + DOCX.
*   **Bullets de Valor:**
    1. Resultado em menos de 3 minutos
    2. Pague só se gostar do resultado
    3. Sem assinatura ou mensalidade
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — foco direto para conversão rápida em contexto de mensagem pessoal.

#### 🎁 Isca Digital (PLG): Template Grátis (`/lp/template-gratis`)
*   **Estratégia:** Product-Led Growth (PLG) para capturar topo de funil com alto volume e custo por lead reduzido.
*   **Mecânica:** O usuário cadastra apenas o e-mail em troca do envio automático do template "Modelo de Currículo ATS" (DOCX).
*   **Conversão Imediata (Upsell):** Após o cadastro, o usuário é redirecionado para a página de obrigado (`/lp/template-gratis-obrigado`) que já realiza o pitch para a ferramenta completa de IA.
*   **E-mail de Marketing (Captura de Lead):** O e-mail disparado pelo Amazon SES via `LeadsService` não possui anexos pesados; ele injeta uma *Presigned URL* segura válida por 7 dias, baixando o modelo estático do S3. No mesmo e-mail, há um botão de conversão (CTA) com UTMs embarcadas apontando para o `/canvas`.
*   **Segurança:** A rota de captura (`POST /leads/capture`) possui `Throttler` (3 requisições por hora por IP) e proteção de Idempotência (bloqueia tentativas repetidas do mesmo e-mail dentro de 24h retornando status 429), impedindo esgotamento de cotas do Amazon SES e *mail-bombing*.

#### 🔍 Tráfego: Google (`/lp/google`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Currículo otimizado para ATS
*   **Headline:** Score ATS grátis. Download por R$ 9,90.
*   **Subheadline:** A IA analisa a vaga, identifica palavras-chave críticas e adapta seu currículo para passar na triagem automática (ATS). Veja o score completo antes de pagar.
*   **CTA Principal:** Ver meu Score ATS grátis
*   **Trust Line:** Preview 100% gratuito. Pague R$ 9,90 apenas para baixar.
*   **Bullets de Valor:**
    1. Score ATS com detalhes completos
    2. Pagamento único, sem assinatura
    3. Entrega por e-mail em minutos

#### 🛡️ Tráfego: Facebook Ads (`/lp/facebook`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔒 Seguro e Garantido
*   **Headline:** Chega de ser ignorado pelo RH. Adapte seu currículo.
*   **Subheadline:** Seu currículo antigo não passa nos robôs modernos. Nossa Inteligência Artificial reescreve seu currículo para a vaga exata que você quer. Pague só se gostar.
*   **CTA Principal:** Refazer meu currículo agora
*   **Trust Line:** Satisfação garantida ou seu dinheiro de volta. Apenas R$ 9,90.
*   **Bullets de Valor:**
    1. Garantia incondicional de 7 dias
    2. Pagamento seguro via Mercado Pago
    3. Sem assinaturas ou surpresas

#### 👾 Tráfego: Reddit (`/lp/reddit`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** ⚡ Bypass ATS Bots
*   **Headline:** Otimize seu CV contra sistemas ATS burros.
*   **Subheadline:** Suba o PDF, cole a Job Description e a IA injeta as keywords corretas com o contexto ideal para furar o bloqueio dos ATS. Preview grátis.
*   **CTA Principal:** Hackear meu CV
*   **Trust Line:** No bullshit. Você testa de graça e paga R$ 9,90 no download.
*   **Bullets de Valor:**
    1. Keyword injection automatizada
    2. Preview HTML imediato sem login
    3. Exportação limpa em PDF e DOCX
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — linguagem direta e técnica para o público Reddit.

#### 🔵 Tráfego: LinkedIn (`/lp/linkedin`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔵 Viu essa vaga no LinkedIn?
*   **Headline:** Você vê vagas incríveis no LinkedIn. Mas o ATS não vê você.
*   **Subheadline:** Cole a vaga que você viu no LinkedIn, envie seu currículo atual e a IA identifica exatamente por que você não está sendo chamado — e reescreve seu CV para passar na triagem automática. Score ATS completo. Grátis para testar.
*   **CTA Principal:** Analisar meu currículo grátis
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 9,90 se quiser o PDF + DOCX profissional.
*   **Bullets de Valor:**
    1. Score ATS detalhado: veja onde seu currículo perde pontos
    2. Reescrita baseada nas keywords da vaga que você viu
    3. Sem assinatura — pagamento único só se decidir baixar

#### 🎓 Nicho: Estágio (`/curriculo-para-estagio`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎓 Oportunidade: Estágio
*   **Headline:** Sem experiência? Destaque seu potencial no currículo.
*   **Subheadline:** Nossa IA sabe exatamente como traduzir projetos acadêmicos e habilidades comportamentais na linguagem que o RH procura para vagas de estágio e trainee.
*   **CTA Principal:** Criar currículo de estágio
*   **Trust Line:** Otimize e veja o resultado de graça. Pague apenas R$ 9,90 para baixar.
*   **Bullets de Valor:**
    1. Foco em habilidades e potencial
    2. Realce de projetos da faculdade
    3. Sem necessidade de experiência prévia

#### 💻 Nicho: Programador Júnior (`/curriculo-programador-junior`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 💻 Vagas Junior e Pleno
*   **Headline:** O currículo tech perfeito para furar a bolha Junior.
*   **Subheadline:** Destacar as stacks corretas é o que te separa da entrevista técnica. A IA adapta seu perfil exatamente para as exigências da stack da vaga desejada.
*   **CTA Principal:** Otimizar perfil tech
*   **Trust Line:** Veja seu ATS Score gratuitamente. Faça o download por apenas R$ 9,90.
*   **Bullets de Valor:**
    1. Ajuste fino de Hard e Soft Skills
    2. Score ATS detalhado por tecnologia
    3. Formatação aprovada por tech recruiters

#### 🎯 Nicho: Gupy (`/curriculo-ats-gupy`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Vagas Gupy / Kenoby
*   **Headline:** Passe na triagem da Gupy sem depender da sorte.
*   **Subheadline:** O segredo da Gupy é o mapeamento exato de palavras-chave. Nossa IA analisa a descrição da vaga e reescreve suas experiências para dar match na inteligência artificial do RH.
*   **CTA Principal:** Aumentar meu Match na Gupy
*   **Trust Line:** Teste o match gratuitamente. Baixe o PDF final por só R$ 9,90.
*   **Bullets de Valor:**
    1. Aumento drástico de Match/Aderência
    2. Injeção inteligente de palavras-chave
    3. Modelo sem formatações que quebram o parser

---

### 5. Resumo Visual — Mapa de Variantes

| Variante | Rota(s) | Seções (qtd) | Público-Alvo |
|----------|---------|:------------:|--------------|
| `instagram` | `/lp/instagram` | 8 | Tráfego de stories/bio |
| `whatsapp` | `/lp/whatsapp` | 5 | Mensagem direta/grupos |
| `google` | `/lp/google` | 7 | Tráfego pago Google Ads |
| `facebook` | `/lp/facebook` | 8 | Tráfego Meta Ads |
| `reddit` | `/lp/reddit` | 5 | Devs e comunidades tech |
| `linkedin` | `/lp/linkedin` | 8 | Profissionais no LinkedIn |
| `estagio` | `/curriculo-para-estagio` | 7 | Universitários sem XP |
| `junior` | `/curriculo-programador-junior` | 7 | Devs iniciantes |
| `gupy` | `/curriculo-ats-gupy` | 7 | Candidatos a vagas Gupy/Kenoby |
| *(landing completa)* | `/curriculo-com-ia` | 14 | SEO orgânico genérico |

---

> [!TIP]
> Qualquer futura alteração nas copies acima deve ser refletida primariamente no código TypeScript `landingPages.ts` para ser renderizada nas páginas correspondentes de forma automática.

---

### Arquivo: `guia-analytics-posthog.md`

Título original: Guia de Rastreamento & Analytics — GA4 & PostHog

## Guia de Rastreamento & Analytics — GA4 & PostHog

Este guia explica como funciona a infraestrutura de dados e comportamento do usuário do **Applin**, detalhando a integração simultânea do **Google Analytics 4 (GA4)** e do **PostHog** para gerar inteligência de aquisição de clientes e otimização de produto.

---

### 🎯 Por que usar as duas ferramentas?

Embora pareçam concorrentes, o GA4 e o PostHog resolvem problemas diferentes e complementares:

| Característica | Google Analytics 4 (GA4) | PostHog |
| :--- | :--- | :--- |
| **Foco Principal** | **Marketing & Aquisição** (Tráfego externo) | **Produto & Conversão** (Comportamento interno) |
| **Público-Alvo** | Gestores de Tráfego, Mídia Paga (Google Ads) | Product Managers, Desenvolvedores, Designers |
| **Principais Métricas** | Origem de tráfego (UTMs), Sessões, SEO, CAC | Replays de Sessão, Funis de Conversão, Feature Flags |
| **Integrações Fortes** | Google Ads, Google Search Console, Looker Studio | Rastreamento de cliques (*autocapture*), Heatmaps |
| **Relação com AdBlock** | Geralmente bloqueado por adblockers e navegadores estritos | Bloqueado na versão cliente (contornável com proxy) |

---

### ⚡ Como o Fluxo de Dados Funciona (Arquitetura)

Para manter o código limpo, modular e desacoplado, o Applin utiliza um **ponto centralizado de disparo** no frontend. Os componentes visuais não sabem que o GA4 ou o PostHog existem; eles apenas chamam a função `trackEvent`.

```mermaid
graph TD
    User([Usuário no Navegador]) -->|Iterage com a Página| Page[Componentes Next.js]
    Page -->|Chama| trackEvent[lib/analytics.ts - trackEvent]
    
    subgraph Central de Rastreamento
        trackEvent --> Logger[Logger do Console]
        trackEvent --> CustomEvent[CustomEvent - applin:analytics]
        trackEvent --> GA4[GA4 - window.gtag]
        trackEvent --> PostHog[PostHog SDK - posthog-js]
    end

    GA4 -->|Envia para| GoogleServers[Servidores do Google Analytics]
    PostHog -->|Envia para| PostHogServers[Servidores do PostHog Cloud]
```

#### 1. Inicialização do PostHog
No root `layout.tsx`, a aplicação é envolvida pelo `<PostHogProvider>`. Este provedor lê a chave pública `NEXT_PUBLIC_POSTHOG_KEY` e inicia o SDK da biblioteca cliente:
* Ativa a escuta de navegação de página única (SPA).
* Ativa as gravações de tela em segundo plano (*session replays*).
* Permite capturar eventos de forma dinâmica.

#### 2. Inicialização do GA4
O Next.js injeta a tag global do Google (`gtag.js`) utilizando o componente `<Script>` com a estratégia `afterInteractive`. Isso significa que os scripts de marketing só carregam **após** a página estar interativa para o usuário, priorizando a velocidade percebida e a nota do Lighthouse (PageSpeed).

---

### 📊 Eventos Mapeados no MVP

O Applin já conta com eventos mapeados nos pontos estratégicos de conversão. Qualquer novo evento adicionado com `trackEvent(nome, propriedades)` será capturado por ambos os sistemas de forma instantânea.

* `visitou_landing`: Disparado quando um visitante acessa a página inicial.
* `visualizou_precos_landing`: Disparado quando o usuário rola até a seção de planos e preços na home.
* `checkout_started`: Disparado no momento em que o usuário clica para efetuar um pagamento (Sheet/modal de faturamento aberto).
* `purchase_completed`: Disparado após a confirmação de transação aprovada do Mercado Pago.
* `resume_generated`: Disparado quando o currículo adaptado por Inteligência Artificial é gerado com sucesso pelo backend.

---

### 💡 Como Obter Insights Valiosos

#### 1. Otimização de Anúncios no GA4
* **Atribuição de Mídia Paga**: O GA4 é essencial para quem roda tráfego pago (Google Ads, Meta Ads). Ele rastreia qual campanha trouxe o usuário que de fato concluiu o evento `purchase_completed`.
* **Funil de Aquisição**: Permite analisar se os usuários oriundos do tráfego orgânico (SEO) convertem mais do que o tráfego direto.

#### 2. Engenharia de Conversão no PostHog
* **Session Replays (Gravações de Sessão)**: Vá no PostHog ➔ Replays. Você pode assistir a vídeos de usuários reais interagindo com o formulário de currículo do Applin. 
  * *Insight*: Se você notar que vários usuários clicam repetidamente em um botão e saem da página, ali existe uma falha de usabilidade (ex: botão confuso ou erro de validação escondido).
* **Friction Points (Pontos de Atrito)**: Crie um funil no PostHog composto por:
  1. `visitou_landing`
  2. `checkout_started`
  3. `purchase_completed`
  O PostHog calculará automaticamente a taxa de abandono em cada etapa. Você pode clicar no grupo de usuários que abandonou no passo 2 e assistir especificamente à gravação deles para entender o motivo do abandono.

---

### 🛠️ Diagnóstico e Boas Práticas

#### AdBlockers e Navegadores Focados em Privacidade
Navegadores como o Brave (com Shield ativado) ou extensões como uBlock Origin bloqueiam requisições de telemetria diretamente no navegador (`net::ERR_BLOCKED_BY_CLIENT`). 

> [!WARNING]
> **Testes Locais**: Lembre-se de desativar os escudos de privacidade e AdBlocks em seu ambiente de testes local (`localhost`) para validar o fluxo das tags.

#### Evolução Recomendada para o Futuro
Conforme o Applin cresce e escala em vendas, recomendamos implementar o **PostHog Server-Side Tracking** ou configurar um **Reverse Proxy**. Isso redireciona o tráfego de monitoramento para o seu próprio subdomínio (ex: `applin.com.br/ingest`), fazendo com que o rastreamento passe intacto pelos bloqueadores e forneça dados financeiros 100% fiéis em seus dashboards de produto.

---

### Arquivo: `guia-parametros-utm.md`

Título original: Guia Prático: Como usar parâmetros UTM nos seus links

## Guia Prático: Como usar parâmetros UTM nos seus links

Seja muito bem-vindo ao guia de utilização de parâmetros **UTM (Urchin Tracking Module)**. Este documento foi criado para ajudar você a rastrear de onde vêm os seus clientes e quais campanhas ou redes sociais trazem mais vendas para o seu **Micro-SaaS**.

---

### O que são parâmetros UTM?

Parâmetros UTM são pequenos sufixos (tags) que você adiciona no final do link do seu site (por exemplo, a página `/canvas`). Quando um usuário clica em um link com essas tags, a nossa aplicação captura e salva essas informações no banco de dados quando uma transação é criada.

Com isso, você consegue ver no seu **Painel Administrativo** qual canal ou link exato gerou aquela venda.

Nós configuramos o sistema para rastrear os três parâmetros principais e mais importantes do mercado:

1. **`utm_source` (Origem)**: *Quem* está enviando o tráfego.
   - *Exemplos:* `instagram`, `whatsapp`, `google`, `facebook`, `newsletter`.
2. **`utm_medium` (Meio)**: *Como* o tráfego está vindo (o tipo de canal).
   - *Exemplos:* `bio` (link da bio), `stories` (link nos stories), `cpc` (anúncio pago), `organic` (post orgânico), `grupo-vip`.
3. **`utm_campaign` (Campanha)**: *Qual* promoção ou esforço de marketing específico motivou a visita.
   - *Exemplos:* `promocao-junho`, `lancamento-v1`, `desconto-parceiro`.

---

### Como estruturar um link com UTM

A estrutura básica de um link com UTM consiste na URL do seu site, seguida por um ponto de interrogação `?`, e os parâmetros separados pelo caractere `&`.

#### A Fórmula:
```text
https://seusite.com/caminho?utm_source=ORIGEM&utm_medium=MEIO&utm_campaign=CAMPANHA
```

> [!IMPORTANT]
> **Atenção às regras de sintaxe:**
> - O primeiro parâmetro sempre começa com `?`.
> - Os parâmetros seguintes são conectados por `&`.
> - **Não use espaços, acentos ou caracteres especiais** nos valores das UTMs. Prefira hífens `-` para separar palavras.
> - **Sempre use letras minúsculas**. Para o sistema, `Instagram` e `instagram` serão tratados como origens diferentes.

---

### Exemplos Práticos para Copiar e Usar

Aqui estão exemplos prontos que você pode adaptar para divulgar o seu link `/canvas` em diferentes canais:

#### 1. Instagram
* **Para colocar no link da Bio:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=bio&utm_campaign=perfil-principal
  ```
* **Para usar nos Stories:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=desconto-24h
  ```

#### 2. WhatsApp
* **Para enviar em Grupos de Vagas ou Clientes:**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=grupo-vip&utm_campaign=dica-curriculo
  ```
* **Para enviar no contato no 1x1 (Direct/Privado):**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=direct&utm_campaign=abordagem-candidatos
  ```

#### 3. Parcerias ou Influenciadores
* **Link para dar a um parceiro divulgar:**
  ```text
  https://applin.com.br/canvas?utm_source=parceiro-joao&utm_medium=influencer&utm_campaign=cupom-joao10
  ```

#### 4. Anúncios Pagos (Meta Ads / Google Ads)
* **Para anúncios de tráfego no Facebook/Instagram:**
  ```text
  https://applin.com.br/canvas?utm_source=facebook-ads&utm_medium=cpc&utm_campaign=conversao-curriculos
  ```

#### 5. Landing Pages do Applin (já configurados automaticamente)
As landing pages em `/lp/*` já possuem propagação automática de UTMs. Se o usuário acessa:
```text
https://applin.com.br/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=teste
```
O botão CTA da landing page automaticamente construirá o link para o `/canvas` com os mesmos parâmetros, sem perda de atribuição.

---

### Boas Práticas para o Sucesso

* **Seja Consistente:** Escolha um padrão e siga-o. Se você usar `whats`, `whatsapp` e `WhatsApp`, as métricas ficarão espalhadas no painel. Recomendamos adotar sempre `whatsapp`.
* **Crie uma Planilha Simples:** Mantenha uma planilha simples listando os links gerados para você lembrar o que cada tag significa.
* **Use Encurtadores se Necessário:** Links com UTMs tendem a ficar longos. Se você for colar o link diretamente em um post de texto, pode usar encurtadores como o **Bitly** ou **TinyURL** para deixá-lo mais amigável. As UTMs continuarão funcionando após o redirecionamento.

---

### Como visualizar os resultados

Agora que você configurou as UTMs em seus links divulgados:
1. Acesse o seu **Painel Administrativo** no site.
2. Vá até a aba **Transações**.
3. No topo, você verá o card **"Desempenho por UTM Source"** listando as origens que mais geraram faturamento e o número de vendas correspondentes (ordenado por receita decrescente).
4. Na tabela de transações, cada linha exibe os campos `utmSource`, `utmMedium` e `utmCampaign` de cada compra efetuada.
5. Transações sem UTM aparecem agrupadas como **"Direto / Orgânico"** nos cards de desempenho.

---

### 🛠️ Arquitetura Técnica e Propagação (Next.js App Router)

Do ponto de vista de engenharia no frontend, o rastreamento das UTMs percorre dois estágios: **propagação na landing page** e **persistência no canvas**.

#### Estágio 1: Propagação nas Landing Pages (`useUtmParams` hook)

O hook `useUtmParams()` (`apps/front/src/hooks/useUtmParams.ts`) é responsável por ler UTMs da URL atual e construir links de CTA com essas tags propagadas.

1.  **Acesso à Query String:** O hook consome `useSearchParams()` do Next.js para extrair `utm_source`, `utm_medium` e `utm_campaign` da URL atual.
2.  **Construção de URL:** O método `buildCanvasUrl()` retorna a URL `/canvas?utm_source=X&utm_medium=Y&utm_campaign=Z` com os parâmetros encontrados. Se não houver UTMs, retorna apenas `/canvas`.
3.  **Utilização:** Consumido pelo `LpMinimalHeader` (CTA de topo) e pelo `LpPageClient` (botão CTA final) para garantir que o clique de conversão leve o usuário ao canvas com as tags intactas.
4.  **Exigência de `<Suspense>`:** Como `useSearchParams()` desativa o Static Generation se não for isolado, **todo componente que utiliza `useUtmParams()` DEVE estar dentro de um boundary `<Suspense>`**. Exemplo no `RootHeader.tsx`:
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

#### Estágio 2: Persistência no Canvas (`sessionStorage`)

Quando o usuário chega ao `/canvas` com os parâmetros UTM na URL, o componente `CanvasFlow.tsx` faz a persistência:

1.  **Captura no mount:** Um `useEffect` lê a query string com `new URLSearchParams(window.location.search)` e grava cada UTM encontrado no `sessionStorage`:
    ```ts
    sessionStorage.setItem('utm_source', utmSource);
    sessionStorage.setItem('utm_medium', utmMedium);
    sessionStorage.setItem('utm_campaign', utmCampaign);
    ```
2.  **Escopo da sessão:** O uso de `sessionStorage` (e não `localStorage`) significa que a atribuição persiste enquanto a aba do navegador estiver aberta. Se o usuário fechar a aba e voltar, as UTMs são perdidas — o que é comportamento intencional para evitar atribuições falsas em sessões futuras.
3.  **Injeção no Checkout:** No momento do `handleStartCheckout()`, o `CanvasFlow` recupera os valores do `sessionStorage` e os envia no payload de `POST /billing/public-checkout`:
    ```ts
    const utmSource = sessionStorage.getItem('utm_source') || undefined;
    const utmMedium = sessionStorage.getItem('utm_medium') || undefined;
    const utmCampaign = sessionStorage.getItem('utm_campaign') || undefined;
    
    billingService.createPublicCheckout(email, resumeId, publicEditToken, '/canvas', utmSource, utmMedium, utmCampaign);
    ```
4.  **Backend persiste na transação:** O endpoint `POST /billing/public-checkout` grava `utmSource`, `utmMedium` e `utmCampaign` diretamente no registro da transação no DynamoDB, tornando-os visíveis no Painel Admin.

#### Diagrama do Fluxo Completo

```
[Landing Page /lp/instagram?utm_source=instagram&utm_medium=stories]
       │
       │ useUtmParams() lê da URL → buildCanvasUrl()
       ▼
[CTA redireciona → /canvas?utm_source=instagram&utm_medium=stories]
       │
       │ CanvasFlow useEffect → sessionStorage.setItem(...)
       ▼
[Usuário otimiza currículo... navega normalmente]
       │
       │ handleStartCheckout() → sessionStorage.getItem(...)
       ▼
[POST /billing/public-checkout { ..., utmSource, utmMedium, utmCampaign }]
       │
       │ Backend grava na transação DynamoDB
       ▼
[Painel Admin /admin → Aba Transações → Card "Desempenho por UTM Source"]
```

---

### Arquivo: `email_marketing_flow.md`

Título original: Arquitetura e Fluxo de Email Marketing — Applin

## Arquitetura e Fluxo de Email Marketing — Applin

Este documento detalha o funcionamento de ponta a ponta das réguas de e-mails para **Clientes Não-Pagantes (Recuperação de Paywall)** e **Clientes Pagantes (Engajamento e Recompra)** no Applin. Ele serve como referência para revisões de engenharia, auditoria de privacidade (LGPD) e futuras otimizações de copywriting.

---

### 1. Funil de Recuperação de Paywall (Clientes Não-Pagantes)

Este funil é ativado quando um usuário gera um currículo otimizado de forma gratuita/preview, informa o e-mail e fornece consentimento explícito.

#### Fluxo de Gatilhos e Atrasos
* **Gatilho**: Finalização da geração pública do currículo (`POST /resumes/public/generate`).
* **Cancelamento**:
  * Se o usuário realizar o pagamento do Pix/Cartão, a rotina `cancelByResumeId` marca todas as campanhas pendentes como `CANCELLED` (razão: `payment_approved`).
  * Se o usuário gerar um novo currículo para o mesmo e-mail, as campanhas antigas são canceladas e uma nova régua de 3 e-mails é agendada (razão: `new_resume_generated`).

#### Linha do Tempo e Cópias Completas

Cada modelo de e-mail possui uma versão HTML (com estilo premium, branding centralizado, botões HSL elegantes e tipografia sans-serif) e uma versão de texto puro (Plain Text) para acessibilidade e compatibilidade com leitores simples.

---

##### E-mail 1 — Lembrete de Currículo Pronto
* **Tipo**: `paywall_recovery_1`
* **Tempo**: 2 horas após a geração (atraso customizável via `EMAIL_RECOVERY_1_DELAY_MS`).
* **Assunto**: `Seu currículo adaptado está pronto — falta um passo`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <!-- Estrutura Principal -->
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou simplesmente "Olá!" se não extraído)</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
      Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.

  Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 2 — Autoridade e Prova Social
* **Tipo**: `paywall_recovery_2`
* **Tempo**: 24 horas após a geração (atraso customizável via `EMAIL_RECOVERY_2_DELAY_MS`).
* **Assunto**: `Como o Lucas conseguiu uma entrevista em 4 dias 🚀`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.
    </p>

    <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
      Depois de otimizar seu currículo na <strong>Applin</strong> para uma vaga específica, <strong>ele conseguiu sua primeira entrevista em apenas 4 dias</strong>. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.

  O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.

  Depois de otimizar seu currículo na Applin para uma vaga específica, ele conseguiu sua primeira entrevista em apenas 4 dias. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 3 — Quebra de Objeções e Escassez (LGPD)
* **Tipo**: `paywall_recovery_3`
* **Tempo**: 48 horas após a geração (atraso customizável via `EMAIL_RECOVERY_3_DELAY_MS`).
* **Assunto**: `Seu currículo ainda está disponível — acesse agora`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Muitas pessoas nos perguntam: <em>"A Applin realmente funciona?"</em> Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.
    </p>

    <p style="font-size: 15px; color: #c53030; font-weight: bold; margin-bottom: 24px;">
      ⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você gerou este currículo na Applin em [Data]. Este é o último lembrete que enviaremos sobre esta otimização.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Muitas pessoas nos perguntam: "A Applin realmente funciona?" Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.

  Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.

  ⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você gerou este currículo na Applin em [Data]. Este é o último lembrete que enviaremos sobre esta otimização.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

### 2. Funil de Relacionamento e Recompra (Clientes Pagantes)

Este funil é disparado assim que o pagamento do Pix ou Cartão de Crédito é compensado com sucesso.

#### Fluxo de Gatilhos e Atrasos
* **Gatilho**: Confirmação do pagamento processado (`APPROVED_CREDITED`) no webhook de faturamento (`deliverMicroSaasProduct`).
* **Cancelamento**:
  * Se o cliente realizar uma nova compra (recompra), a sequência antiga é inteiramente cancelada e substituída por uma nova régua (razão: `new_resume_generated`).

#### Linha do Tempo e Cópias Completas

##### E-mail 1 — Verificação de Uso
* **Tipo**: `paid_customer_usage_check`
* **Tempo**: 3 dias após a compra (atraso customizável via `EMAIL_PAID_USAGE_DELAY_MS`).
* **Assunto**: `Você já usou seu currículo em alguma vaga?`
* **CTA Principal**: `Ver meu currículo` (URL: `${checkoutUrl}`)
* **Botões de Resposta Rápida (HTML)**:
  * `👍 Sim, já usei` &rarr; Encaminha para: `${baseFrontUrl}/feedback?id=${campaignId}&answer=yes`
  * `👎 Ainda não usei` &rarr; Encaminha para: `${baseFrontUrl}/feedback?id=${campaignId}&answer=no`
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Seu currículo otimizado com IA está liberado e pronto para uso! Gostaríamos de saber se você já usou ele em alguma candidatura de vaga real.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px; font-weight: 600;">
      Você já se candidatou usando este currículo?
    </p>

    <div style="margin: 20px 0; text-align: center; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=yes" style="display: inline-block; padding: 10px 20px; background-color: #2f855a; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
        👍 Sim, já usei
      </a>
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=no" style="display: inline-block; padding: 10px 20px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
        👎 Ainda não usei
      </a>
    </div>

    <p style="font-size: 13px; color: #718096; margin-bottom: 20px; text-align: center;">
      (Não tentaremos te vender nada neste e-mail. Queremos apenas saber se deu tudo certo.)
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Seu currículo otimizado com IA está liberado e pronto para uso! Gostaríamos de saber se você já usou ele em alguma candidatura de vaga real.

  Você já se candidatou?
  - Sim, já usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=yes
  - Ainda não usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=no

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 2 — Coleta de Avaliação (Net Promoter Score / NPS)
* **Tipo**: `paid_customer_feedback`
* **Tempo**: 7 dias após a compra (atraso customizável via `EMAIL_PAID_FEEDBACK_DELAY_MS`).
* **Assunto**: `O currículo ficou melhor que o seu original?`
* **CTA Principal**: `Responder feedback rápido` (URL: `${baseFrontUrl}/feedback?id=${campaignId}`)
* **Opções de NPS (HTML)**:
  * `🟢 Muito melhor` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better`
  * `🟡 Um pouco melhor` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better`
  * `⚪ Igual` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=equal`
  * `🔴 Pior` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=worse`
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?
    </p>

    <div style="margin: 20px 0; text-align: left; display: flex; flex-direction: column; gap: 8px;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
        🟢 Muito melhor
      </a>
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
        🟡 Um pouco melhor
      </a>
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=equal" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
        ⚪ Igual
      </a>
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=worse" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
        🔴 Pior
      </a>
    </div>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Responder feedback rápido
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?

  - Muito melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better
  - Um pouco melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better
  - Igual: ${baseFrontUrl}/feedback?id=${campaignId}&answer=equal
  - Pior: ${baseFrontUrl}/feedback?id=${campaignId}&answer=worse

  Acesse o link:
  ${baseFrontUrl}/feedback?id=${campaignId}

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 3 — Solicitação de Depoimento (Condicional)
* **Tipo**: `paid_customer_testimonial_request`
* **Tempo**: 10 dias após a compra (atraso customizável via `EMAIL_PAID_TESTIMONIAL_DELAY_MS`).
* **Assunto**: `Posso usar seu feedback sobre o Applin?`
* **CTA Principal**: `Enviar depoimento` (URL: `${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`)
* **Regra de Supressão**: Se houver alguma campanha com `interactionAnswer === 'worse'`, o cron runner cancela automaticamente este envio.
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado.
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Gostaríamos de pedir a sua autorização para usar um comentário curto seu como depoimento em nosso site.
    </p>
    <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
      Exibir seu nome, foto e link do LinkedIn é totalmente opcional e você pode escolher não divulgar essas informações.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Enviar depoimento
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado. Gostaríamos de pedir sua autorização para usar um comentário curto como depoimento em nosso site. Exibir nome, foto e LinkedIn é opcional.

  Acesse o link:
  ${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 4 — Estímulo de Recompra Suave (Soft Repurchase)
* **Tipo**: `paid_customer_repurchase_soft`
* **Tempo**: 14 dias após a compra (atraso customizável via `EMAIL_PAID_REPURCHASE_DELAY_MS`).
* **Assunto**: `Está aplicando para outras vagas?`
* **CTA Principal**: `Adaptar currículo para outra vaga` (URL: `${baseFrontUrl}/canvas`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Se você está se candidatando para mais de uma oportunidade, lembre-se: <strong>cada vaga exige palavras-chave e competências diferentes</strong>.
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      O seu currículo anterior foi otimizado sob medida para uma vaga específica. Caso encontre outra oportunidade interessante, recomendamos gerar uma nova versão adaptada para ela, aumentando consideravelmente suas chances com o recrutador.
    </p>
    <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
      (Dica: Mantenha seus currículos sempre adaptados de acordo com a vaga do momento).
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/canvas" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Adaptar currículo para outra vaga
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Se você está se candidatando para mais de uma oportunidade, lembre-se: cada vaga exige palavras-chave e competências diferentes. O seu currículo anterior foi otimizado sob medida para uma vaga específica. Recomendamos gerar uma nova versão adaptada para cada oportunidade.

  Acesse o link:
  ${baseFrontUrl}/canvas

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

##### E-mail 5 — Reativação por Tempo (Active Candidate Reactivation)
* **Tipo**: `paid_customer_reactivation`
* **Tempo**: 30 dias após a compra (atraso customizável via `EMAIL_PAID_REACTIVATION_DELAY_MS`).
* **Assunto**: `Ainda procurando oportunidades?`
* **CTA Principal**: `Gerar novo currículo` (URL: `${baseFrontUrl}/canvas`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      A sua busca por novas oportunidades profissionais continua ativa?
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.
    </p>
    <p style="font-size: 13px; color: #718096; margin-bottom: 24px;">
      Nós protegemos sua privacidade e não usamos falsas promessas de aprovação.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/canvas" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Gerar novo currículo
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  A sua busca por novas oportunidades profissionais continua ativa? Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.

  Acesse o link:
  ${baseFrontUrl}/canvas

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

### 3. Fluxo de Coleta e Persistência de Feedback

#### A. Página Frontend de Captura (`/feedback`)
A captura de interações de feedback de e-mail é centralizada na rota dinâmica do Next.js:
[page.tsx](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/front/src/app/feedback/page.tsx)

##### Parâmetros de Query String Aceitos:
* `id` (obrigatório): O identificador único da campanha de e-mail (ex: `camp_32e8b28f...`).
* `answer` (opcional): A resposta curta pré-selecionada. Exemplos: `yes` / `no` (Email 1) ou `much_better` / `somewhat_better` / `equal` / `worse` (Email 2).
* `type` (opcional): Define o tipo de fluxo. Se `type === 'testimonial'`, a página renderiza diretamente o formulário completo de depoimento para o site.

##### Lógica de Renderização e Fluxo:
1. **Feedback Direto (Sim/Não - E-mail 1)**:
   * Ao clicar nos links 👍/👎 do e-mail de verificação de uso, a página é carregada com `id=CAMP_ID&answer=yes` (ou `no`).
   * A chamada `POST /email-campaigns/interact` é enviada automaticamente no carregamento via `useEffect`. O usuário vê uma tela amigável de agradecimento.
2. **Feedback Detalhado (Avaliação Comparativa - E-mail 2)**:
   * Ao clicar na escala qualitativa do e-mail, a página é carregada com a resposta escolhida no parâmetro `answer`.
   * Como a resposta exige um detalhamento (NPS), o componente renderiza uma tela de "O que mais ajudou?", oferecendo opções como *Currículo adaptado para a vaga*, *PDF profissional*, *Análise detalhada*, *Clareza do texto* ou *Outro*.
   * Ao submeter o formulário, o frontend faz o POST enviando a resposta original e o motivo selecionado no payload.
3. **Solicitação de Depoimento (E-mail 3)**:
   * Ao acessar o link com `type=testimonial`, a página renderiza um formulário completo e amigável:
     * **Nome** (Opcional)
     * **Cargo / Área de Atuação** (Opcional)
     * **Link do LinkedIn** (Opcional)
     * **Depoimento Curto** (Obrigatório, textarea)
     * **Checkbox de Autorização de uso público** (Obrigatório para submissão)
   * Após o envio, o payload é enviado com `answer: 'testimonial_submitted'` e o formulário serializado no campo `reason` em formato JSON.

---

#### B. Integração com a API Backend
A requisição é enviada para o endpoint público:
* **Rota**: `POST /email-campaigns/interact`
* **Controlador**: `EmailCampaignsController` no arquivo [email-campaigns.controller.ts](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/api/src/core/email-campaigns/email-campaigns.controller.ts)
* **Serviço**: `EmailCampaignsService.registerInteraction(campaignId, answer, reason)` em [email-campaigns.service.ts](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/api/src/core/email-campaigns/email-campaigns.service.ts)

---

#### C. Persistência no Banco de Dados (DynamoDB)
O feedback coletado **não** é salvo em uma tabela separada. Em vez disso, ele é persistido diretamente no registro existente da campanha de e-mail na tabela `email_campaigns` do DynamoDB.

Ao receber a requisição, o serviço executa um comando `UpdateCommand` para atualizar o registro da chave primária `id = campaignId`:

* `interactionAnswer`: Armazena a resposta bruta (`yes`, `no`, `much_better`, `somewhat_better`, `equal`, `worse`, ou `testimonial_submitted`).
* `interactionReason`: Armazena a justificativa complementar (ex: `"PDF profissional"`) ou o objeto JSON serializado contendo o depoimento completo para exibição no site:
  ```json
  {
    "name": "Lucas Silva",
    "role": "Desenvolvedor Frontend",
    "comment": "Consegui passar na triagem da vaga dos meus sonhos em poucos dias!",
    "linkedin": "linkedin.com/in/lucas-silva",
    "authorized": true
  }
  ```
* `interactedAt`: Registra o timestamp UNIX em milissegundos do momento em que a interação foi gravada.
* `updatedAt`: Registra o timestamp de última alteração do registro.

---

### 4. Engenharia e Banco de Dados (DynamoDB)

#### Modelo de Dados (`email_campaigns` Table)

| Nome do Campo | Tipo DynamoDB | Descrição |
|---|---|---|
| `id` | `String` (Hash Key) | Chave primária única, prefixada com `camp_`. |
| `email` | `String` | E-mail do usuário (GSI `EmailIndex` para busca de histórico). |
| `resumeId` | `String` | ID do currículo otimizado (GSI `ResumeIdIndex` para cancelamento rápido). |
| `type` | `String` | Tipo da campanha (ex: `paywall_recovery_1`, `paid_customer_feedback`). |
| `status` | `String` | Estado: `SCHEDULED`, `PROCESSING`, `SENT`, `CANCELLED`, `FAILED`. |
| `scheduledFor` | `Number` (Range Key) | Timestamp UNIX em ms de quando o e-mail deve ser processado. |
| `consentGiven` | `Boolean` | Flag de consentimento LGPD (não-pagantes). |
| `candidateName` | `String` (Optional) | Nome extraído do currículo para personalização de saudações. |
| `publicEditToken` | `String` (Optional) | Token de segurança que valida acesso e restauração segura. |
| `interactionAnswer`| `String` (Optional) | Resposta capturada (ex: `yes`, `no`, `much_better`, `worse`, etc.). |
| `interactionReason`| `String` (Optional) | Resposta aberta ou escolha complementar (ex: `ats_optimization` ou dados do depoimento serializados). |
| `interactedAt` | `Number` (Optional) | Data UNIX em ms da resposta do usuário. |
| `cancelReason` | `String` (Optional) | Motivo: `payment_approved`, `new_resume_generated`, `manual`. |
| `ttl` | `Number` | Expiração padrão DynamoDB (90 dias após conclusão/cancelamento). |

---

### 5. O Sistema de Execução (Cron Runner)

O processamento automático ocorre através de uma rotina agendada via `@Cron` a cada 15 minutos:
1. **Query**: Busca na tabela DynamoDB usando a chave `status = 'SCHEDULED'` e condição `scheduledFor <= Date.now()` (GSI `StatusScheduledIndex`).
2. **Lock Concorrente**: Para cada item localizado, tenta atualizar o status de `SCHEDULED` para `PROCESSING`. Se a `ConditionExpression` falhar, significa que outra réplica de processamento da API já assumiu o envio (garante concorrência distribuída multi-servidor).
3. **Checagem de Supressão (Amazon SES)**: Realiza chamada na API de supressões do Amazon SES. Se o e-mail estiver na lista de descadastro, altera o status para `CANCELLED` (razão: `unsubscribed`) e encerra.
4. **Filtro de Depoimento**: Se o tipo for `paid_customer_testimonial_request`, faz a query do histórico do cliente no DynamoDB e cancela o disparo se houver registros com resposta `'worse'`.
5. **Envio e Conclusão**: Dispara o e-mail correspondente via Amazon SES com cabeçalhos nativos de cancelamento de um clique (`List-Unsubscribe` e `List-Unsubscribe-Post`). Em caso de sucesso, o status é alterado para `SENT`. Se falhar, é marcado como `FAILED`.

---

### 6. Visualização Administrativa (Painel de Métricas)

Os logs de performance de e-mails são agregados dinamicamente no painel administrativo `/admin` nas seguintes métricas chaves:
* **Agendados (Scheduled)**: Número de e-mails em fila de espera para envio automático.
* **Enviados (Sent)**: Total de e-mails despachados com sucesso.
* **Convertidos / Cancelados por Pagamento (Cancelled By Payment)**: E-mails que foram cancelados na fila porque o usuário concluiu a compra do Pix/Cartão antes do tempo de disparo.
* **Falhas (Failed)**: Registros onde a API do Amazon SES rejeitou ou o servidor de e-mail falhou em despachar.
* **Taxa de Recuperação de Paywall**: Cálculo dinâmico da eficiência de conversão da recuperação de paywall (`Convertidos / Total do funil`).

---

## Ferramentas e Processos

### Arquivo: `tools\padrao_trello_applin_agents.md`

Título original: Padrão Trello — Distribuição, Vendas e Validação do Applin

## Padrão Trello — Distribuição, Vendas e Validação do Applin

> Documento-fonte para agents organizarem e executarem atividades no Trello do Applin.
>
> Objetivo: transformar estratégia de distribuição, vendas e SEO em cards claros, executáveis, mensuráveis e fáceis de acompanhar.

---

### 1. Contexto do Produto

O Applin é um SaaS de geração e adaptação de currículos com IA.

A proposta central é:

> Adaptar o currículo do usuário para uma vaga específica, com foco em ATS, clareza, palavras-chave, revisão, edição e PDF profissional.

Fluxo principal do produto:

```text
Visitante
→ página de vendas
→ cadastro/login
→ informa currículo base
→ cola descrição da vaga
→ gera currículo adaptado
→ revisa/edita
→ baixa PDF
→ usa em candidatura real
→ compra créditos para novas vagas
```

Página principal atual:

```text
https://applin.com.br/curriculo-com-ia
```

Regra estratégica:

- `/curriculo-com-ia` é a página principal de vendas.
- `/` deve redirecionar para `/curriculo-com-ia`.
- Páginas de cauda longa são satélites de SEO e campanhas segmentadas.
- O objetivo inicial não é criar muitas features; é vender, distribuir e aprender com usuários reais.

---

### 2. Objetivo do Quadro Trello

Nome sugerido do quadro:

```text
Applin — Distribuição, Vendas e Validação
```

Objetivo do quadro:

```text
Organizar semanalmente ações de aquisição, ativação, conversão, prova social e SEO para levar usuários reais ao funil do Applin.
```

O Trello deve responder semanalmente:

- Qual canal trouxe visitantes?
- Qual canal trouxe cadastros?
- Qual canal gerou currículos?
- Quantos usuários baixaram PDF?
- Quantos usuários tentaram comprar créditos?
- Quantos compraram?
- Qual objeção apareceu?
- O que deve ser repetido, pausado ou melhorado?

---

### 3. Funil de Referência

Todo card deve se conectar a uma etapa do funil.

```text
Aquisição
→ Ativação
→ Geração
→ Revisão
→ Download
→ Uso real
→ Compra
→ Recompra
```

Eventos e métricas recomendadas:

```text
visitou_site
criou_conta
clicou_gerar
confirmou_consumo_credito
geracao_iniciada
geracao_concluida
visualizou_preview
clicou_baixar_pdf
download_concluido
tentou_comprar_credito
compra_concluida
```

Métrica principal atual:

```text
Currículos gerados por semana
```

Métrica crítica de qualidade do funil:

```text
geração concluída → download concluído
```

---

### 4. Estrutura de Listas do Trello

Criar as listas nesta ordem:

```text
00 — Objetivos e Métricas
01 — Backlog Qualificado
02 — Esta Semana
03 — Em Execução
04 — Aguardando Retorno / Aprovação
05 — Publicado / Em Medição
06 — Aprendizados e Iterações
07 — Feito
```

#### 00 — Objetivos e Métricas

Lista fixa para metas, links, dashboards, UTMs, rotina semanal e decisões estratégicas.

Exemplos de cards:

- Metas dos primeiros 30 dias
- North Star Metric
- Links principais do produto
- Padrão de UTM
- Dashboard de métricas
- Roteiro de revisão semanal

#### 01 — Backlog Qualificado

Ideias aprovadas, mas ainda não priorizadas para a semana.

Exemplos:

- Criar página `/curriculo-ats-gupy`
- Criar página `/curriculo-programador-junior`
- Criar programa de indicação
- Testar microinfluenciadores
- Criar sequência de e-mails

#### 02 — Esta Semana

Cards escolhidos para execução no ciclo atual.

Regra:

```text
Máximo de 8 a 12 cards por semana.
```

#### 03 — Em Execução

Cards em andamento.

Regra:

```text
Máximo de 3 cards simultâneos.
```

#### 04 — Aguardando Retorno / Aprovação

Cards que dependem de terceiros ou resposta externa.

Exemplos:

- Diretório enviado e aguardando aprovação
- Usuário convidado aguardando feedback
- Parceiro aguardando resposta
- Product Hunt aguardando revisão

#### 05 — Publicado / Em Medição

Cards publicados que ainda precisam ser medidos.

Exemplos:

- Post LinkedIn publicado
- Vídeo Reels publicado
- Página SEO no ar
- Perfil em diretório aprovado
- Campanha em grupo divulgada

Regra:

```text
Um card só sai desta lista depois que tiver métrica ou aprendizado registrado.
```

#### 06 — Aprendizados e Iterações

Cards com hipóteses validadas, invalidadas ou aprendizados importantes.

Exemplos:

- LinkedIn trouxe cadastros, mas poucos downloads
- WhatsApp trouxe respostas, mas pouca ativação
- Vídeo demo gerou cliques qualificados
- Usuários não entenderam o ATS Score

#### 07 — Feito

Cards concluídos com evidência.

Um card só vai para Feito se tiver:

- entrega realizada;
- link, print, publicação ou evidência;
- métrica ou aprendizado quando aplicável.

---

### 5. Labels Padrão

Usar poucas labels para evitar bagunça.

#### Prioridade

```text
P0 — Crítico
P1 — Alta prioridade
P2 — Próximo ciclo
P3 — Ideia futura
```

#### Canal

```text
Canal: LinkedIn
Canal: TikTok/Reels
Canal: Instagram
Canal: WhatsApp
Canal: Reddit
Canal: Comunidades
Canal: Diretórios
Canal: SEO
Canal: Blog
Canal: Parcerias
Canal: Produto
```

#### Funil

```text
Funil: Aquisição
Funil: Ativação
Funil: Geração
Funil: Download
Funil: Conversão
Funil: Retenção
Funil: Prova Social
```

#### Tipo de Trabalho

```text
Conteúdo
Página/Landing
SEO
Vendas Diretas
Métricas
Copywriting
Design
Produto/UX
Experimento
Pesquisa
```

---

### 6. Template Padrão de Card

Todo card criado por agent deve seguir este padrão.

```md
## [Título do card]

### Objetivo
Explique por que este card existe e qual resultado ele deve gerar.

### Hipótese
Se fizermos [ação], esperamos [resultado], porque [motivo].

### Canal
LinkedIn / WhatsApp / Reddit / TikTok / SEO / Diretórios / Produto / Outro

### Etapa do Funil
Aquisição / Ativação / Geração / Download / Conversão / Retenção / Prova Social

### Entrega Esperada
Descreva exatamente o que precisa estar pronto.

### Checklist
- [ ] Tarefa 1
- [ ] Tarefa 2
- [ ] Tarefa 3

### Métrica de Sucesso
Exemplo:
- 30 cliques
- 5 cadastros
- 3 currículos gerados
- 2 downloads
- 1 compra

### Prazo
Data limite: DD/MM/AAAA

### Evidência de Conclusão
Adicionar link, print, arquivo, publicação, resposta recebida ou métrica.

### Aprendizado
Preencher após execução:
- O que funcionou?
- O que não funcionou?
- O que repetir?
- O que melhorar?
```

---

### 7. Template de Card — Conteúdo Orgânico

Usar para LinkedIn, TikTok, Reels, Instagram, Reddit e comunidades.

```md
## Criar e publicar conteúdo: [tema]

### Objetivo
Gerar tráfego qualificado para o Applin a partir de uma dor real do público.

### Hipótese
Se mostrarmos [dor específica] com demonstração clara do Applin, pessoas em busca de vaga terão mais chance de clicar, testar e gerar currículo.

### Canal
[LinkedIn / TikTok / Instagram / Reddit / WhatsApp / Comunidade]

### Etapa do Funil
Aquisição

### Entrega Esperada
Conteúdo publicado com CTA para a página principal ou página específica.

### Checklist
- [ ] Definir persona do conteúdo
- [ ] Definir dor principal
- [ ] Escrever hook inicial
- [ ] Mostrar problema
- [ ] Mostrar solução com Applin
- [ ] Incluir CTA claro
- [ ] Adicionar link com UTM
- [ ] Publicar
- [ ] Registrar métricas após 24h
- [ ] Registrar métricas após 7 dias

### Métrica de Sucesso
- Impressões:
- Cliques:
- Cadastros:
- Currículos gerados:
- Downloads:

### CTA Padrão
Gerar meu primeiro currículo grátis:
https://applin.com.br/curriculo-com-ia

### Evidência de Conclusão
Link do post ou print da publicação.

### Aprendizado
Preencher após medir.
```

---

### 8. Template de Card — Diretórios e Backlinks

Usar para Product Hunt, Futurepedia, There’s an AI for That, ToolPilot, BetaList, SaaSHub e similares.

```md
## Cadastrar Applin em [nome do diretório]

### Objetivo
Gerar presença externa, autoridade de domínio, backlink e tráfego qualificado.

### Hipótese
Se cadastrarmos o Applin em diretórios relevantes, aumentamos a chance de indexação, descoberta orgânica e tráfego inicial sem mídia paga.

### Canal
Diretórios

### Etapa do Funil
Aquisição

### Entrega Esperada
Perfil enviado, aprovado ou documentado como pendente/rejeitado.

### Checklist
- [ ] Verificar requisitos do diretório
- [ ] Preparar nome do produto
- [ ] Preparar descrição curta
- [ ] Preparar descrição média
- [ ] Preparar descrição longa
- [ ] Preparar logo/screenshot
- [ ] Inserir URL principal com UTM
- [ ] Enviar cadastro
- [ ] Registrar status
- [ ] Salvar link do perfil se aprovado

### Link Principal
https://applin.com.br/curriculo-com-ia

### UTM Recomendada
```text
?utm_source=[diretorio]&utm_medium=directory&utm_campaign=organic_distribution
```

### Métrica de Sucesso
- Perfil aprovado
- Backlink criado
- Cliques recebidos
- Cadastros vindos do diretório

### Evidência de Conclusão
Link do perfil ou print do envio.

### Aprendizado
Preencher após aprovação e medição.
```

---

### 9. Template de Card — Página de Cauda Longa SEO

Usar para páginas como:

- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-transicao-de-carreira`
- `/adaptar-curriculo-para-vaga`

```md
## Criar página SEO: [tema da página]

### Objetivo
Capturar buscas específicas com alta intenção e direcionar o usuário para o funil principal do Applin.

### Hipótese
Se criarmos uma página focada em [dor específica], usuários que pesquisam esse problema terão mais chance de entender o valor do Applin e gerar o primeiro currículo.

### Canal
SEO

### Etapa do Funil
Aquisição / Ativação

### URL Sugerida
/[slug-da-pagina]

### Palavra-chave Principal
[ex: como fazer currículo passar na Gupy]

### Palavras-chave Secundárias
- [keyword 1]
- [keyword 2]
- [keyword 3]

### Estrutura da Página
- [ ] Hero com dor específica
- [ ] Explicação rápida do problema
- [ ] Erros comuns do usuário
- [ ] Como resolver manualmente
- [ ] Como o Applin ajuda
- [ ] Exemplo antes/depois, se possível
- [ ] FAQ curta
- [ ] CTA principal para gerar currículo grátis
- [ ] Link interno para `/curriculo-com-ia`

### CTA Principal
Gerar meu currículo grátis

### Link Interno Obrigatório
https://applin.com.br/curriculo-com-ia

### Checklist Técnico
- [ ] Title SEO definido
- [ ] Meta description definida
- [ ] H1 único
- [ ] H2s organizados
- [ ] URL curta e clara
- [ ] CTA acima da dobra
- [ ] CTA final
- [ ] Links internos
- [ ] Responsivo mobile
- [ ] Solicitar indexação no Google Search Console

### Métrica de Sucesso
- Página indexada
- Impressões no Search Console
- Cliques orgânicos
- Cadastros
- Currículos gerados

### Evidência de Conclusão
Link da página publicada.

### Aprendizado
Preencher após 7, 14 e 30 dias.
```

---

### 10. Template de Card — Outreach Direto

Usar para convite individual via WhatsApp, LinkedIn, faculdade, grupos ou rede pessoal.

```md
## Outreach direto para [persona/grupo]

### Objetivo
Conseguir usuários reais testando o Applin com uma vaga real.

### Hipótese
Se abordarmos pessoas que estão procurando vaga agora, teremos feedback mais útil do que testes por curiosidade.

### Canal
WhatsApp / LinkedIn / Comunidade / Faculdade

### Etapa do Funil
Aquisição / Ativação

### Persona
[Estagiário / Dev Júnior / Transição de carreira / Candidato em busca ativa]

### Checklist
- [ ] Montar lista de pessoas
- [ ] Validar se estão buscando vaga real
- [ ] Enviar mensagem individual
- [ ] Pedir uso com vaga real
- [ ] Fazer follow-up em 24h
- [ ] Registrar resposta
- [ ] Registrar cadastro
- [ ] Registrar geração
- [ ] Registrar download
- [ ] Coletar feedback

### Métrica de Sucesso
- Mensagens enviadas:
- Respostas:
- Cadastros:
- Currículos gerados:
- Downloads:
- Intenções de pagamento:

### Mensagem Base
```text
Estou validando o Applin, uma ferramenta que adapta seu currículo para uma vaga específica usando IA.

A ideia é simples: você envia seu currículo atual, cola a descrição de uma vaga real e recebe uma versão mais alinhada para ATS, com opção de revisar, editar e baixar em PDF.

Estou buscando feedback principalmente de quem está se candidatando agora.

O primeiro currículo é grátis:
https://applin.com.br/curriculo-com-ia
```

### Evidência de Conclusão
Print ou resumo das respostas.

### Aprendizado
Preencher após conversas.
```

---

### 11. Template de Card — Vídeo Demo

```md
## Gravar vídeo demo do Applin

### Objetivo
Mostrar visualmente como o produto funciona e reduzir dúvidas antes do cadastro.

### Hipótese
Se o usuário vê o fluxo funcionando em poucos segundos, ele entende melhor o valor e tem mais chance de testar.

### Canal
Landing / LinkedIn / TikTok / Instagram / Diretórios

### Etapa do Funil
Aquisição / Ativação

### Entrega Esperada
Vídeo curto e/ou longo mostrando o fluxo real do Applin.

### Checklist
- [ ] Definir roteiro
- [ ] Escolher vaga exemplo
- [ ] Escolher currículo exemplo sem dados sensíveis
- [ ] Gravar tela
- [ ] Mostrar entrada da vaga
- [ ] Mostrar geração
- [ ] Mostrar revisão/preview
- [ ] Mostrar download PDF
- [ ] Finalizar com CTA
- [ ] Exportar versão curta 30s
- [ ] Exportar versão longa 2-3min
- [ ] Publicar nos canais definidos

### Roteiro Base
```text
1. Seu currículo pode estar sendo descartado antes do RH ler.
2. No Applin, você cola a descrição da vaga.
3. Envia seu currículo atual.
4. A IA gera uma versão adaptada para aquela vaga.
5. Você revisa, edita e baixa em PDF.
6. O primeiro currículo é grátis.
```

### Métrica de Sucesso
- Visualizações:
- Cliques:
- Cadastros:
- Currículos gerados:

### Evidência de Conclusão
Link do vídeo publicado.
```

---

### 12. Template de Card — Ajuste de Landing Principal

```md
## Melhorar página principal /curriculo-com-ia

### Objetivo
Aumentar conversão da página principal de vendas para cadastro e geração de currículo.

### Hipótese
Se a página comunicar melhor currículo por vaga + ATS Score + PDF + primeiro teste grátis, visitantes terão mais clareza e maior chance de iniciar o fluxo.

### Canal
Página principal

### Etapa do Funil
Ativação / Conversão

### URL
https://applin.com.br/curriculo-com-ia

### Checklist
- [ ] Revisar headline principal
- [ ] Reforçar promessa: currículo adaptado para cada vaga
- [ ] Reforçar ATS Score e análise
- [ ] Reforçar que o primeiro currículo é grátis
- [ ] Garantir CTA acima da dobra
- [ ] Garantir CTA após seções principais
- [ ] Remover prova social fictícia ou fraca
- [ ] Adicionar depoimentos reais quando existirem
- [ ] Testar mobile
- [ ] Medir conversão antes/depois

### Métrica de Sucesso
- Visitantes:
- Cliques no CTA:
- Cadastros:
- Currículos gerados:

### Evidência de Conclusão
Link, print ou deploy.

### Aprendizado
Preencher após medir.
```

---

### 13. Padrão de UTM

Todo link divulgado deve ter UTM quando possível.

Formato:

```text
https://applin.com.br/curriculo-com-ia?utm_source=[origem]&utm_medium=[meio]&utm_campaign=[campanha]
```

Exemplos:

```text
https://applin.com.br/curriculo-com-ia?utm_source=linkedin&utm_medium=social&utm_campaign=lancamento_organico
```

```text
https://applin.com.br/curriculo-com-ia?utm_source=whatsapp&utm_medium=outreach&utm_campaign=validacao_primeiros_usuarios
```

```text
https://applin.com.br/curriculo-com-ia?utm_source=futurepedia&utm_medium=directory&utm_campaign=organic_distribution
```

Padrões recomendados:

```text
utm_campaign=lancamento_organico
utm_campaign=validacao_primeiros_usuarios
utm_campaign=organic_distribution
utm_campaign=seo_long_tail
utm_campaign=video_demo
```

---

### 14. Definition of Ready

Um card só pode ir para `Esta Semana` se tiver:

- objetivo claro;
- canal definido;
- etapa do funil definida;
- entrega esperada;
- checklist mínimo;
- métrica de sucesso;
- prazo ou critério de corte.

Se não tiver isso, fica em `Backlog Qualificado`.

---

### 15. Definition of Done

Um card só pode ir para `Feito` se tiver:

- entrega realizada;
- evidência adicionada;
- métrica registrada quando aplicável;
- aprendizado preenchido quando aplicável;
- próximo passo claro, se houver.

Não considerar como feito apenas porque foi publicado.

Publicou → vai para `Publicado / Em Medição`.

Mediu e registrou aprendizado → pode ir para `Feito`.

---

### 16. Rotina Semanal

#### Segunda-feira — Planejamento

Checklist:

- [ ] Revisar métricas da semana anterior
- [ ] Escolher 8 a 12 cards para `Esta Semana`
- [ ] Definir meta semanal
- [ ] Confirmar prioridades P0/P1
- [ ] Cortar cards que não ajudam distribuição ou venda agora

#### Quarta-feira — Checagem Rápida

Checklist:

- [ ] Verificar cards parados
- [ ] Mover publicados para `Publicado / Em Medição`
- [ ] Resolver bloqueios
- [ ] Evitar perfeccionismo em conteúdo e páginas

#### Sexta-feira — Revisão de Resultados

Checklist:

- [ ] Registrar visitantes por canal
- [ ] Registrar cadastros
- [ ] Registrar currículos gerados
- [ ] Registrar downloads
- [ ] Registrar compras ou intenções de compra
- [ ] Registrar feedbacks qualitativos
- [ ] Mover aprendizados para lista 06
- [ ] Definir o que repetir na próxima semana

---

### 17. Priorização Inicial Recomendada

Ordem recomendada para os primeiros cards:

```text
1. Fortalecer e divulgar /curriculo-com-ia
2. Criar vídeo demo curto
3. Criar pitch comercial base
4. Fazer outreach para 30 pessoas com dor real
5. Criar perfis sociais oficiais
6. Cadastrar em diretórios prioritários
7. Publicar 3 conteúdos LinkedIn
8. Publicar 3 vídeos curtos
9. Criar primeira página de cauda longa: /curriculo-ats-gupy
10. Coletar primeiros depoimentos reais
```

---

### 18. Cards Iniciais Prontos

#### Card 1 — Fortalecer página principal `/curriculo-com-ia`

```md
## Fortalecer página principal /curriculo-com-ia

### Objetivo
Usar a página principal como destino padrão de divulgação e medir sua capacidade de converter visitantes em cadastros e gerações.

### Hipótese
Se concentrarmos a divulgação inicial em uma página principal forte, o SEO e a mensuração ficam mais organizados.

### Canal
Landing principal

### Etapa do Funil
Aquisição / Ativação

### Checklist
- [ ] Confirmar redirect de `/` para `/curriculo-com-ia`
- [ ] Usar `/curriculo-com-ia` nas bios oficiais
- [ ] Usar `/curriculo-com-ia` nos diretórios
- [ ] Usar `/curriculo-com-ia` nos primeiros posts
- [ ] Criar UTMs por canal
- [ ] Medir visitantes, cadastros e gerações

### Métrica de Sucesso
- 100 visitantes
- 10 cadastros
- 5 currículos gerados

### Evidência de Conclusão
Links e prints dos canais atualizados.
```

#### Card 2 — Criar vídeo demo curto

```md
## Criar vídeo demo curto do Applin

### Objetivo
Mostrar rapidamente como o Applin transforma currículo + vaga em um currículo adaptado.

### Hipótese
Se o usuário vê o produto funcionando, entende melhor o valor e tem mais chance de testar.

### Canal
LinkedIn / Instagram / TikTok / Landing

### Etapa do Funil
Aquisição / Ativação

### Checklist
- [ ] Escrever roteiro de 30 segundos
- [ ] Gravar tela do fluxo
- [ ] Mostrar vaga exemplo
- [ ] Mostrar currículo gerado
- [ ] Mostrar botão de baixar PDF
- [ ] Inserir CTA final
- [ ] Publicar em pelo menos 2 canais

### Métrica de Sucesso
- 100 visualizações
- 10 cliques
- 3 cadastros

### Evidência de Conclusão
Link do vídeo publicado.
```

#### Card 3 — Outreach para 30 pessoas com vaga real

```md
## Outreach para 30 pessoas em busca de vaga

### Objetivo
Conseguir os primeiros usuários reais testando o Applin com vagas reais.

### Hipótese
Pessoas em busca ativa de vaga geram feedback mais útil e têm maior chance de baixar e pagar.

### Canal
WhatsApp / LinkedIn / Rede pessoal

### Etapa do Funil
Aquisição / Ativação / Download

### Checklist
- [ ] Listar 30 pessoas
- [ ] Priorizar quem está buscando estágio, júnior ou recolocação
- [ ] Enviar mensagem individual
- [ ] Pedir que usem uma vaga real
- [ ] Fazer follow-up
- [ ] Registrar feedback
- [ ] Registrar geração/download

### Métrica de Sucesso
- 30 mensagens enviadas
- 15 respostas
- 8 cadastros
- 5 currículos gerados
- 3 downloads
- 1 intenção de compra

### Evidência de Conclusão
Resumo das respostas e métricas.
```

#### Card 4 — Cadastrar Applin nos diretórios prioritários

```md
## Cadastrar Applin nos diretórios prioritários

### Objetivo
Gerar presença externa, backlinks e tráfego qualificado.

### Hipótese
Diretórios de IA e startups ajudam o domínio a ganhar autoridade e podem gerar os primeiros visitantes orgânicos.

### Canal
Diretórios

### Etapa do Funil
Aquisição

### Checklist
- [ ] Product Hunt
- [ ] Futurepedia
- [ ] There’s an AI for That
- [ ] ToolPilot.ai
- [ ] BetaList
- [ ] SaaSHub
- [ ] Registrar status de cada envio
- [ ] Salvar links aprovados

### Métrica de Sucesso
- 5 envios realizados
- 2 perfis aprovados
- 2 backlinks criados

### Evidência de Conclusão
Links dos perfis ou prints dos envios.
```

#### Card 5 — Criar primeira página de cauda longa `/curriculo-ats-gupy`

```md
## Criar página SEO /curriculo-ats-gupy

### Objetivo
Capturar usuários pesquisando como passar por filtros ATS/Gupy e levar para o funil do Applin.

### Hipótese
Quem pesquisa sobre Gupy e ATS já sente a dor de rejeição automática e pode ter alta intenção de testar o Applin.

### Canal
SEO

### Etapa do Funil
Aquisição / Ativação

### Checklist
- [ ] Definir keyword principal
- [ ] Criar estrutura da página
- [ ] Explicar o problema dos filtros ATS
- [ ] Explicar erros comuns em currículos genéricos
- [ ] Mostrar como adaptar currículo para uma vaga
- [ ] Inserir CTA para gerar currículo grátis
- [ ] Linkar para `/curriculo-com-ia`
- [ ] Publicar
- [ ] Solicitar indexação

### Métrica de Sucesso
- Página publicada
- Página indexada
- Primeiros cliques no Search Console
- Cadastros vindos da página

### Evidência de Conclusão
Link da página publicada.
```

---

### 19. Regras para Agents

Agents devem seguir estas regras ao criar, editar ou priorizar cards:

1. Não criar cards genéricos sem métrica.
2. Não criar muitas tarefas simultâneas.
3. Priorizar distribuição e venda antes de novas features.
4. Sempre conectar card a uma etapa do funil.
5. Sempre indicar evidência de conclusão.
6. Conteúdo publicado não é automaticamente card feito.
7. SEO de cauda longa não substitui a página principal.
8. A página `/curriculo-com-ia` é o destino principal de divulgação geral.
9. Páginas específicas devem servir a dores específicas.
10. Toda decisão deve favorecer aprendizado rápido com usuário real.

---

### 20. Critério de Sucesso dos Próximos 14 Dias

Meta sugerida:

```text
30 convites diretos
6 conteúdos publicados
5 diretórios enviados
1 vídeo demo publicado
1 landing principal fortalecida
15 usuários reais testando
8 currículos gerados
5 downloads
1 venda ou intenção clara de compra
```

Se a meta não for atingida, o aprendizado ainda deve ser registrado:

- faltou tráfego?
- faltou cadastro?
- faltou geração?
- faltou download?
- faltou confiança?
- faltou intenção de pagamento?

---

### 21. Decisão Estratégica Final

O Trello do Applin não deve ser apenas uma lista de tarefas.

Ele deve funcionar como um sistema semanal de crescimento:

```text
Criar hipótese
→ executar ação
→ publicar
→ medir
→ aprender
→ repetir ou ajustar
```

Foco atual:

```text
Distribuir o produto, gerar usuários reais, validar download, coletar prova social e buscar primeiras vendas.
```

---
