# Painel de Administração e Métricas (Applin)

O Painel Administrativo, acessível na rota `/admin`, é a central de comando do Applin. Ele se conecta diretamente à API NestJS para consolidar métricas transacionais, operacionais e de marketing, permitindo gestão em tempo real sem a necessidade de acessar o banco de dados (DynamoDB) ou a infraestrutura da AWS.

**Autenticação:** O acesso é protegido por login em `/admin/login`. Tokens expirados resultam em redirecionamento automático com flag `?expired=true`.

---

## 1. Estrutura de Abas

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

## 2. Aba "Geral" — Saúde do Sistema e Configurações

A aba padrão ao abrir o painel. Consome os seguintes endpoints:

### Métricas Operacionais (Health Checks)
*   **Endpoint:** `GET /admin/monitoring`
*   **Status do Banco de Dados (DynamoDB):** Verifica se a API tem permissão de leitura/gravação nas tabelas core.
*   **Integração do Telegram:** Status retornado por `GET /admin/notifications/telegram/status`:
    - `enabled` — Se o bot de vendas está habilitado
    - `tokenConfigured` / `chatIdConfigured` — Configuração do bot principal
    - `alertBotEnabled` / `alertBotTokenConfigured` / `alertBotChatIdConfigured` — Bot de alertas de falha
*   **Teste de Telegram:** Botão que dispara `POST /admin/notifications/telegram/test` e retorna `{ sent: boolean, messageId: number | null }`.
*   **Parâmetros de Faturamento:** Lê variáveis de ambiente do servidor, como `BILLING_MICRO_SAAS_PRICE` (valor praticado: R$ 9,90).

### Links e Configurações Dinâmicas
*   **Suporte via WhatsApp:** Exibe e permite validar o número configurado (`NEXT_PUBLIC_WHATSAPP_SUPPORT_URL`), garantindo que os clientes sejam direcionados para o atendente correto.

---

## 3. Aba "Transações" — Gestão de Vendas e Métricas de Marketing

Consome `GET /admin/transactions?limit=50&cursor={cursor}` com paginação baseada em cursor.

### Indicadores Agregados (Cards Superiores)
O painel calcula no frontend a partir dos dados carregados:
*   **Total de Vendas Aprovadas:** Soma do campo `amount` de todas as transações com status `APPROVED_CREDITED`.
*   **Transações Pendentes:** Contagem de transações no status `PENDING`.
*   **Desempenho por UTM Source:** Ranking das origens de tráfego que mais convertem. Agrupa apenas transações aprovadas por `utmSource`, exibindo receita total e quantidade de vendas por origem. Origens sem UTM são exibidas como "Direto / Orgânico".

### Tabela Inteligente de Transações
Uma tabela interativa lista todas as intenções de compra.

*   **Status possíveis:** `APPROVED_CREDITED`, `PENDING`, `PROCESSING`, `CREDIT_FAILED`.
*   **Filtros de Pesquisa:** Busca por e-mail do usuário, `paymentId` ou `mpPaymentId` (ID do Mercado Pago).
*   **Filtro por Status:** Dropdown que filtra por qualquer um dos 4 status acima.
*   **Mapeamento Retrocompatível:** O sistema mantém o histórico financeiro intacto. Pacotes legados gerados antes do pivô para Micro-SaaS são calculados com seus preços originais:
    - `pack_trial` → R$ 9,90
    - `pack_popular` → R$ 19,90
    - `pack_elite` → R$ 29,90
*   **Coluna de Marketing (UTM):** Cada transação exibe os campos `utmSource`, `utmMedium` e `utmCampaign`. Esses valores são capturados no frontend (via `sessionStorage`) e enviados no payload de `POST /billing/public-checkout`.

### Campos da Transação (Interface `AdminTransaction`)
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

## 4. Aba "E-mails" — Campanhas Pós-Venda

Consome `GET /admin/email-campaigns/stats` e exibe:
*   **Scheduled:** E-mails agendados para envio futuro.
*   **Sent:** E-mails já disparados com sucesso.
*   **Cancelled:** Campanhas canceladas manualmente.
*   **Cancelled by Payment:** Canceladas porque o pagamento não foi confirmado.
*   **Failed:** E-mails que falharam no envio (bounce, reject, etc.).

---

## 5. Aba "Gerações Anônimas" — Shadow Profiles

Consome `GET /admin/candidates?limit=50&cursor={cursor}` e `GET /admin/candidates/stats`.

Lista todos os perfis anônimos (Shadow Profiles) criados automaticamente pelo sistema no formato `anon_{email_sanitizado}`. Permite visualizar:
*   Nome, e-mail, telefone (E.164) e localização do candidato.
*   Data de criação e última atualização.
*   Busca por nome, e-mail, telefone ou localização.
*   Estatísticas agregadas (total de perfis, crescimento).

---

## 6. Aba "Logs de Eventos" — Eventos Operacionais

Consome `GET /admin/notifications/events/recent` e exibe logs do sistema com:
*   **Filtro por nível:** `info`, `warn`, `error` ou todos.
*   **Busca textual:** Por mensagem, nome do evento ou userId.
*   **Campos exibidos:** `event`, `message`, `level`, `userId`, timestamp.

---

## 7. Aba "Leads Capturados" — Estratégia PLG (Isca Digital)

Consome `GET /leads/admin` e varre a tabela `TABLE_LEADS` no DynamoDB (operação _Scan_).

Lista todos os usuários que consumiram materiais gratuitos no funil do Applin, como o envio da página `/lp/template-gratis`.
*   A tabela de exibição contém: **Email do Lead**, **Data de Captação** e **Origem (Source)**.
*   A lista é ordenada automaticamente de forma cronológica decrescente (do lead mais recente para o mais antigo).
*   Métrica fundamental para o rastreio da eficiência do tráfego topo de funil na aquisição de e-mails para remarketing.

---

## 8. Aba "IA & Modelos" — Gateway de Inteligência Artificial

Consome `GET /admin/monitoring/ai` e permite executar diagnósticos via `POST /admin/monitoring/ai/diagnostics`.

*   **Status do Gateway:** Mostra quais chaves de API (Google Gemini) estão ativas, em cooldown ou expiradas.
*   **Cooldown Timer:** Countdown local em tempo real para cada chave em cooldown.
*   **Diagnóstico sob demanda:** Testa conectividade e latência de cada chave configurada.
*   **Configuração ambiental:** Exibe o modelo ativo e parâmetros de rotação de chaves.

---

## 8. Integração com Alertas do Telegram

Para garantir que o gestor não precise ficar com a página `/admin` aberta o tempo todo, a API backend dispara notificações assíncronas para o Telegram em cenários críticos:

1.  **Conversão Aprovada:** Sempre que a rota `POST /billing/webhook` confirma o status `APPROVED_CREDITED`, o bot do Telegram envia uma mensagem formatada com valor e origem UTM.
2.  **Falha de Entrega (Logs Críticos):** Se a geração do PDF/DOCX falhar (erro no Gotenberg) ou se o Amazon SES rejeitar o e-mail (Bounced/Spam), o bot de alertas emite uma notificação para atuação imediata, minimizando chargebacks ou reclamações.

### Dois Bots Independentes
O sistema opera com **dois bots** separados no Telegram:
*   **Bot de Vendas:** Notifica sobre transações aprovadas (configurado via `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
*   **Bot de Alertas:** Notifica sobre falhas operacionais (configurado via `TELEGRAM_ALERT_BOT_TOKEN` + `TELEGRAM_ALERT_CHAT_ID`).

---

## 9. Endpoints da API Consumidos pelo Painel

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
