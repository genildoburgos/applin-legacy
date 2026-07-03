# Documentação do Sistema: Applin Micro-SaaS Transacional

Esta documentação detalha a arquitetura, o modelo de negócios, os endpoints públicos, a estrutura de banco de dados, o monitoramento e o painel administrativo do **Applin Micro-SaaS Transacional**.

---

## 1. Visão Geral e Modelo de Negócio

O Applin Micro-SaaS opera em um modelo **transacional puro por uso (single-checkout)**, projetado para reduzir a fricção e maximizar a taxa de conversão no primeiro contato do usuário:

1. **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via upload de PDF/DOCX ou texto) e a descrição da vaga alvo. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto de um score de alinhamento ATS básico.
2. **Paywall de Desbloqueio (R$ 9,90):** As informações detalhadas da análise ATS (pontos fracos, palavras-chave ausentes e recomendações) são exibidas de forma borrada (paywall de intenção). Para baixar os arquivos e ver o relatório completo, o usuário clica em "Pagar" e realiza um pagamento único via Pix ou Cartão através do checkout integrado do **Mercado Pago**.
3. **Entrega Automatizada:** Confirmado o pagamento, o webhook do backend gera de forma síncrona o PDF oficial e o arquivo DOCX editável, faz o upload para o AWS S3 (gerando URLs assinadas válidas por 7 dias) e envia tudo diretamente para o e-mail informado pelo cliente via **Amazon SES**.

---

## 2. Arquitetura de "Shadow Profiles" (Banco de Dados)

Para contornar a necessidade de um fluxo rígido de registro e login de usuários (evitando quebras nas tabelas do DynamoDB do SaaS original), implementamos a estratégia de **Perfis de Sombra (Shadow Profiles)**:

- **Identificador Único Temporal:** Quando o usuário envia os arquivos no formulário público, o sistema higieniza o e-mail fornecido e cria um registro nas tabelas com o formato `anon_{email_higienizado}` no campo `userId` (Exemplo: `anon_joao.silva@gmail.com`).
- **Persistência Transparente:** As tabelas `TABLE_RESUMES`, `TABLE_RESUME_ANALYSES` e `TABLE_CANDIDATE_PROFILES` continuam sendo alimentadas normalmente. O token de edição pública (`publicEditToken`) garante que apenas o navegador que gerou aquele currículo possa editá-lo antes da compra.
- **Transações Públicas:** A tabela `TABLE_TRANSACTIONS` rastreia os pedidos. Quando um checkout é iniciado, uma transação temporária é criada com o status `PENDING`, vinculando o `userId` anônimo, o `resumeId`, o e-mail de destino e os parâmetros de marketing (UTMs).

---

## 3. Catálogo de Endpoints

### Geração & Edição Pública

#### 1. Geração Anônima de Currículo com IA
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

#### 2. Edição Pública do Currículo Otimizado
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

### Faturamento & Webhooks

#### 3. Criação de Checkout (Mercado Pago)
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

#### 4. Consulta de Status do Pedido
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

#### 5. Webhook de Confirmação de Pagamento
*   **Endpoint:** `POST /billing/webhook`
*   **Segurança:** Validação de assinatura HMAC-SHA256 (`x-signature`) e identificação de requisição (`x-request-id`).
*   **Funcionamento:** Identifica se o pagamento é do Micro-SaaS (através do payload metadata `isMicroSaas: true`). Dispara síncronamente:
    1. Renderização do PDF oficial via Gotenberg (Puppeteer).
    2. Geração da versão DOCX estruturada.
    3. Upload de arquivos ao bucket S3 privado.
    4. Geração de URLs pré-assinadas (expiração em 7 dias).
    5. Envio do e-mail de entrega através do Mail Service (Amazon SES).

---

## 4. Estratégia de Frontend e Otimização de Conversão (UX)

O frontend foi projetado com uma filosofia de "Zero Fugas" (Zero Leaks), visando a maior taxa de conversão possível.

*   **Arquitetura de Landing Pages Estáticas e Canônicas:** Todas as cópias e seções de marketing são controladas por um dicionário centralizado em `landingPages.ts`. As rotas `/lp/*` são páginas estáticas individuais (uma pasta por variante) que importam o componente `LpPageClient` com a prop `variant` correspondente. As rotas canônicas como `/curriculo-programador-junior` encapsulam as mesmas variantes para SEO orgânico. Para detalhes completos, consulte o [Catálogo de Landing Pages](docs/landing-pages.md).
*   **Cabeçalhos Anti-Fuga (Minimal Headers):** O componente `LpMinimalHeader.tsx` é utilizado nas páginas `/lp/*` e nas rotas canônicas de nicho. Ele remove completamente a navegação lateral do site — nenhum link para "Modelos" ou páginas internas.
*   **Logo com Comportamento F5:** A logo principal em ambos os cabeçalhos (`LpMinimalHeader` e `RootHeader`) não direciona para a Home. Ela possui `onClick` com `e.preventDefault(); window.location.reload();`, evitando fugas do funil.
*   **Destaque do CTA Principal:** O botão "Criar currículo grátis" (ou variantes dinâmicas por LP) utiliza `variant="brand"`. O `<Suspense>` boundary envolve o componente `HeaderCTA` (que usa `useUtmParams`) para não quebrar o build estático do Next.js, permitindo que o Radix UI (Slot via `asChild`) aplique corretamente os estilos do `variant="brand"`.
*   **Links Dinâmicos (`extra_links`):** O sistema substitui o antigo campo fixo de website por uma lista infinita e dinâmica de links (`extra_links`). Isso permite que os candidatos adicionem múltiplos links arbitrários (Lattes, Portfólios, Behance, Medium, etc) via interface limpa, onde a Engine do PDF itera e empilha automaticamente no layout. Dados legados (`website_url`) sofrem migração *zero-downtime* no backend.
*   **Inclusividade via Progressive Disclosure:** Para não intimidar usuários de áreas não-tecnológicas (ex: motoristas, professores) com campos de plataformas nichadas, os blocos de **LinkedIn** e **GitHub** no editor do currículo operam em *Progressive Disclosure*: eles só são renderizados se a IA extrair um valor válido do currículo original. Caso contrário, a interface é mantida limpa e simples, e o usuário pode utilizar o gerador de links genéricos para qualquer outra rede.

---

## 5. Painel Administrativo (`/admin`)

O painel de controle administrativo do Applin fornece monitoramento operacional completo com **10 abas** cobrindo transações, e-mails, funil, candidatos anônimos, logs, IA, VPS, requisições e alertas do Telegram.

> **Nota:** Para documentação técnica detalhada de todas as métricas, filtros, endpoints e regras de mapeamento, consulte: **[painel-admin-metricas.md](docs/painel-admin-metricas.md)**.

---

## 6. Logs, Depuração e Telemetria

O ecossistema dispõe de ferramentas de monitoramento ativas tanto no backend quanto no frontend:

### Depuração no Frontend (Console)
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

### Telemetria de Servidor (NestJS)
O backend coleta e expõe dados de telemetria na rota de monitoramento administrativa:
- **Métricas de Sistema:** CPU de múltiplos núcleos ativa, RAM RSS alocada pelo processo Node.js e tempo de atividade (Uptime).
- **Métricas HTTP:** Total de requisições processadas, contagem agregada de códigos HTTP de resposta (200, 201, 400, 429, etc.) e cálculo de tempo médio de latência (p95 e p99).
- **Audit Logs:** Auditoria ativa na tabela global que rastreia os eventos críticos por e-mail e falhas operacionais na otimização de currículos.