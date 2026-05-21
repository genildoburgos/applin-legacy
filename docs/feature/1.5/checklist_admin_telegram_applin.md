# Checklist — Página de Gerenciamento Admin e Notificações Telegram

## Objetivo

Criar uma área administrativa simples para acompanhar eventos, logs, auditoria de créditos, pagamentos, erros operacionais e configurar notificações via Telegram.

A ideia é separar os papéis:

```text
Telegram = alerta rápido em tempo real
Dashboard Admin = investigação, histórico, filtros e análise visual
```

---

# 1. Página de Gerenciamento Admin

## 1.1 Acesso e segurança

```text
[ ] Página acessível apenas para usuário ADMIN
[ ] JWT obrigatório
[ ] Bloquear acesso de usuário comum
[ ] Registrar acesso ao painel admin
[ ] Registrar alterações feitas por administradores
[ ] Nunca exibir tokens completos
[ ] Nunca exibir URLs assinadas de download
[ ] Nunca exibir currículo completo por padrão
[ ] Nunca exibir descrição completa da vaga
[ ] Mascarar e-mails, paymentId e outros identificadores quando necessário
```

---

## 1.2 Visão geral operacional

A tela inicial do admin deve mostrar os principais indicadores do sistema.

```text
[ ] Cards com métricas do dia
[ ] Total de gerações concluídas
[ ] Total de gerações com erro
[ ] Total de downloads concluídos
[ ] Total de checkouts iniciados
[ ] Total de créditos aplicados
[ ] Total de falhas críticas
[ ] Total de falhas de webhook
[ ] Total de falhas de parsing PDF
[ ] Total de acessos negados 403
[ ] Filtro por período: hoje, 7 dias, 30 dias, personalizado
```

Exemplo:

```text
Hoje

Gerações concluídas: 18
Gerações com erro: 3
Downloads concluídos: 9
Checkouts iniciados: 4
Créditos aplicados: 2
Falhas críticas: 1
```

---

## 1.3 Logs e eventos

A tela de logs deve permitir investigar o que aconteceu no sistema.

```text
[ ] Tabela de eventos administrativos
[ ] Filtro por evento
[ ] Filtro por severidade: info, warn, error, critical
[ ] Filtro por usuário
[ ] Filtro por resumeId
[ ] Filtro por paymentId
[ ] Filtro por data
[ ] Filtro por status
[ ] Filtro por errorCode
[ ] Tela de detalhe do evento
[ ] Exibir metadata técnica sem dados sensíveis
[ ] Paginação ou infinite scroll
```

Campos recomendados na tabela:

```text
Data/hora
Evento
Severidade
Usuário
Resume ID
Payment ID
Status
Mensagem
Ações
```

---

## 1.4 Auditoria de créditos

Essa área serve para investigar consumo, estorno e aplicação de créditos.

```text
[ ] Listar créditos consumidos
[ ] Listar créditos estornados
[ ] Listar créditos aplicados por pagamento
[ ] Exibir usuário
[ ] Exibir motivo
[ ] Exibir data
[ ] Exibir referência da operação
[ ] Exibir créditos antes e depois, se disponível
[ ] Permitir investigar eventos por userId
[ ] Permitir investigar eventos por resumeId
[ ] Permitir investigar eventos por paymentId
```

Eventos recomendados:

```text
credito_consumido
credito_estornado
credito_aplicado
credito_expirado
credito_ajustado_manual
```

Exemplo:

```text
user_123
3 → 2
Motivo: geração de currículo
Resume: res_456
Data: 2026-05-14 10:41
```

---

## 1.5 Pagamentos e webhook

Essa área serve para acompanhar checkout, webhook e aplicação de créditos.

```text
[ ] Listar checkout iniciado
[ ] Listar webhook recebido
[ ] Listar pagamento processado
[ ] Listar crédito aplicado
[ ] Listar webhook com falha
[ ] Exibir tentativas de retry
[ ] Exibir último erro do pagamento
[ ] Destacar casos pendentes
[ ] Destacar casos falhos
[ ] Permitir busca por paymentId
[ ] Permitir busca por userId
```

Eventos recomendados:

```text
checkout_iniciado
webhook_pagamento_recebido
webhook_pagamento_fetch_falhou
webhook_pagamento_retry_agendado
webhook_pagamento_processado
webhook_pagamento_falhou
credito_aplicado
```

---

## 1.6 Erros operacionais

Essa área deve ajudar a identificar problemas recorrentes.

```text
[ ] Área com erros recentes
[ ] Erros de geração
[ ] Erros de parsing PDF
[ ] Erros de download
[ ] Erros de webhook
[ ] Erros de crédito/refund
[ ] Erros 401 recorrentes
[ ] Erros 403 recorrentes
[ ] Erros de integração com IA
[ ] Erros de renderer PDF
[ ] Contagem de ocorrências por tipo de erro
[ ] Lista de usuários afetados
[ ] Última ocorrência por tipo de erro
```

Exemplo:

```text
Erro: PDF_PARSE_FAILED
Ocorrências: 7
Usuários afetados: 3
Última ocorrência: 2026-05-14 10:43
Mensagem comum: bad XRef entry
Impacto: geração não concluída
Crédito estornado: sim
```

---

## 1.7 Configuração de notificações

A tela de configuração deve permitir controlar o Telegram sem mexer no código.

```text
[ ] Tela "Admin > Notificações"
[ ] Ativar/desativar notificações Telegram
[ ] Configurar chatId
[ ] Configurar threadId, se usar tópicos no Telegram
[ ] Configurar severidade mínima
[ ] Selecionar eventos que disparam alerta
[ ] Definir se alerta roda apenas em production
[ ] Definir limite de notificações por minuto
[ ] Botão "Enviar teste"
[ ] Exibir status da última tentativa de envio
[ ] Registrar alterações feitas por admin
```

---

# 2. Sistema de Notificação Telegram

## 2.1 Configuração base

```text
[ ] Criar bot no Telegram via BotFather
[ ] Salvar TELEGRAM_BOT_TOKEN em variável de ambiente
[ ] Criar grupo ou chat de auditoria
[ ] Adicionar bot ao grupo
[ ] Obter TELEGRAM_CHAT_ID
[ ] Configurar TELEGRAM_CHAT_ID ou permitir edição via admin
[ ] Criar botão "Enviar teste" no admin
```

---

## 2.2 Estratégia recomendada para o token

Para o MVP, a opção mais segura é:

```text
[ ] Token do Telegram fica em variável de ambiente
[ ] Admin não exibe token completo
[ ] Admin exibe apenas "Token configurado: sim/não"
[ ] Admin permite configurar chatId e eventos
```

Exemplo de variáveis:

```env
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_AUDIT_CHAT_ID=-1001234567890
```

Mais tarde, se necessário:

```text
[ ] Permitir token editável no admin
[ ] Salvar token criptografado
[ ] Nunca retornar token completo no GET
[ ] Nunca registrar token em logs
```

---

## 2.3 Serviço interno

A API deve ter um serviço central de auditoria.

```text
[ ] Criar AuditService
[ ] Criar TelegramService
[ ] Todo evento importante passa pelo AuditService
[ ] AuditService salva evento no banco/log
[ ] AuditService decide se deve enviar ao Telegram
[ ] Falha no Telegram não pode quebrar a operação principal
```

Fluxo recomendado:

```text
API Applin
  ↓
AuditService
  ↓
Tabela audit_events
  ↓
TelegramService
  ↓
Chat Telegram
```

---

## 2.4 Eventos que devem notificar no Telegram

```text
[ ] geracao_concluida
[ ] geracao_falhou
[ ] credito_consumido
[ ] credito_estornado
[ ] credito_aplicado
[ ] download_concluido
[ ] download_falhou
[ ] checkout_iniciado
[ ] webhook_pagamento_recebido
[ ] webhook_pagamento_processado
[ ] webhook_pagamento_falhou
[ ] webhook_pagamento_retry_agendado
[ ] arquivo_curriculo_parse_falhou
[ ] acesso_recurso_negado
```

---

## 2.5 Eventos que não devem ir para Telegram inicialmente

Esses eventos podem gerar ruído. Devem ir para logs/analytics, não para alerta em tempo real.

```text
[ ] preview_html_gerado
[ ] auth_me_401 individual
[ ] polling_creditos individual
[ ] salvou_edicao a cada autosave
[ ] eventos muito frequentes sem erro
```

---

## 2.6 Formato das mensagens

Toda mensagem deve ser curta, objetiva e sem dados sensíveis.

```text
[ ] Nome do evento
[ ] Severidade
[ ] Ambiente
[ ] userId
[ ] resumeId, se houver
[ ] paymentId mascarado, se houver
[ ] errorCode, se houver
[ ] Mensagem curta
[ ] Data/hora
```

Exemplo:

```text
🔴 APPLIN | geracao_falhou

Usuário: user_123
Resume: res_456
Erro: PDF_PARSE_FAILED
Crédito estornado: sim
Ambiente: production
Data: 2026-05-14 10:42
```

---

## 2.7 Segurança e privacidade

```text
[ ] Nunca enviar currículo completo
[ ] Nunca enviar descrição completa da vaga
[ ] Nunca enviar token JWT
[ ] Nunca enviar TELEGRAM_BOT_TOKEN
[ ] Nunca enviar URL assinada de download
[ ] Nunca enviar payload completo de webhook
[ ] Mascarar paymentId quando possível
[ ] Não registrar token do Telegram em logs
[ ] Não enviar dados pessoais sensíveis
```

---

## 2.8 Controle de ruído

```text
[ ] Enviar apenas eventos importantes
[ ] Configurar severidade mínima
[ ] Aplicar rate limit por minuto
[ ] Agrupar erros repetidos no futuro
[ ] Separar alertas críticos de eventos informativos
[ ] Permitir desligar Telegram via admin
```

---

# 3. Tabela de Eventos de Auditoria

## 3.1 Estrutura sugerida SQL

```sql
CREATE TABLE audit_events (
  id UUID PRIMARY KEY,
  event_name VARCHAR(100) NOT NULL,
  level VARCHAR(20) NOT NULL,
  user_id VARCHAR(100),
  resume_id VARCHAR(100),
  payment_id VARCHAR(100),
  request_id VARCHAR(100),
  source VARCHAR(100),
  status VARCHAR(50),
  error_code VARCHAR(100),
  message TEXT,
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## 3.2 Estrutura sugerida para configuração de notificações

```sql
CREATE TABLE notification_settings (
  id UUID PRIMARY KEY,
  provider VARCHAR(50) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  chat_id VARCHAR(100),
  thread_id VARCHAR(100),
  minimum_level VARCHAR(20) DEFAULT 'error',
  enabled_events JSONB,
  notify_on_production_only BOOLEAN DEFAULT true,
  rate_limit_per_minute INT DEFAULT 10,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

Se o token for salvo no banco futuramente:

```sql
ALTER TABLE notification_settings
ADD COLUMN encrypted_token TEXT,
ADD COLUMN token_last_four VARCHAR(4);
```

---

# 4. Endpoints Admin Sugeridos

## 4.1 Logs e eventos

```text
GET /admin/audit-events
GET /admin/audit-events/:id
GET /admin/dashboard/summary
GET /admin/users/:id/activity
GET /admin/billing/events
GET /admin/resumes/events
```

Filtros úteis:

```text
?from=2026-05-14
&to=2026-05-15
&eventName=geracao_falhou
&level=error
&userId=user_123
&limit=50
```

---

## 4.2 Telegram

```text
GET /admin/notifications/telegram
PATCH /admin/notifications/telegram
POST /admin/notifications/telegram/test
GET /admin/notifications/telegram/status
```

Exemplo de payload para atualizar configuração:

```json
{
  "enabled": true,
  "chatId": "-1001234567890",
  "minimumLevel": "error",
  "enabledEvents": [
    "geracao_falhou",
    "download_falhou",
    "webhook_pagamento_falhou",
    "credito_aplicado"
  ],
  "rateLimitPerMinute": 10
}
```

Exemplo de status:

```json
{
  "enabled": true,
  "tokenConfigured": true,
  "chatIdConfigured": true,
  "lastTestStatus": "success",
  "lastTestAt": "2026-05-14T13:20:00.000Z"
}
```

---

# 5. Webhook de Pagamento

## 5.1 Prioridade

O webhook de pagamento deve ser tratado como parte crítica do sistema.

```text
[ ] Receber webhook do provedor de pagamento
[ ] Validar segredo do webhook
[ ] Registrar webhook_pagamento_recebido
[ ] Buscar detalhes do pagamento no provedor
[ ] Validar status aprovado
[ ] Garantir idempotência por paymentId
[ ] Aplicar créditos ao usuário
[ ] Registrar credito_aplicado
[ ] Notificar Telegram em caso de sucesso relevante ou erro
```

---

## 5.2 Retry para Payment not found

```text
[ ] Se Payment not found, não tratar como falha definitiva imediatamente
[ ] Agendar retry em 10 segundos
[ ] Agendar retry em 30 segundos
[ ] Agendar retry em 60 segundos
[ ] Registrar webhook_pagamento_retry_agendado
[ ] Registrar webhook_pagamento_falhou se falhar definitivamente
[ ] Nunca aplicar crédito duplicado
```

---

# 6. MVP Recomendado

## 6.1 Primeira versão

```text
[ ] Criar AuditService
[ ] Criar TelegramService
[ ] Criar tabela audit_events
[ ] Criar tabela notification_settings
[ ] Criar página /admin/logs
[ ] Criar página /admin/overview
[ ] Criar página /admin/notifications
[ ] Token do Telegram em .env
[ ] Chat ID configurável no admin
[ ] Eventos habilitados configuráveis no admin
[ ] Severidade mínima configurável no admin
[ ] Botão "Enviar teste"
[ ] Alertas Telegram apenas para eventos importantes
[ ] Logs completos ficam no dashboard, não no Telegram
```

---

## 6.2 Segunda versão

```text
[ ] Dashboard com gráficos
[ ] Funil geração → preview → download
[ ] Tela de investigação por usuário
[ ] Tela de pagamentos/webhooks
[ ] Histórico de notificações enviadas
[ ] Rate limit por tipo de evento
[ ] Agrupamento de erros repetidos
[ ] Token Telegram criptografado e editável no admin, se necessário
```

---

# 7. Resumo da Decisão

Para o Applin, a melhor abordagem é:

```text
[ ] Usar Telegram para alertas rápidos
[ ] Usar dashboard admin para investigação visual
[ ] Criar AuditService como ponto central de eventos
[ ] Persistir todos os eventos importantes
[ ] Enviar para Telegram apenas eventos filtrados
[ ] Manter token do Telegram em variável de ambiente no MVP
[ ] Permitir configurar chatId, severidade e eventos pelo admin
[ ] Proteger fortemente a área administrativa
```

Checklist final:

```text
[ ] Página admin segura
[ ] Logs filtráveis
[ ] Visão geral com KPIs
[ ] Auditoria de créditos
[ ] Monitoramento de pagamentos/webhooks
[ ] Erros operacionais destacados
[ ] Configuração do Telegram no admin
[ ] Botão de teste do Telegram
[ ] Notificações sem dados sensíveis
[ ] Webhook de pagamento resiliente
