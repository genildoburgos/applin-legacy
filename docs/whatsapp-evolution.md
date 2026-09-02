# Integracao WhatsApp / Evolution API

A API recebe os eventos em:

```text
POST /integrations/whatsapp/evolution/webhook
POST /integrations/whatsapp/evolution/webhook/:event
```

O segundo formato e compativel com `webhook_by_events=true` do Evolution. Configure um dos headers abaixo com o valor de `WHATSAPP_WEBHOOK_SECRET`:

```text
x-evolution-webhook-secret: <secret>
Authorization: Bearer <secret>
```

O endpoint valida o segredo, normaliza o payload e grava somente o formato interno na tabela `TABLE_WHATSAPP_WEBHOOK_INBOX` antes de responder `202`. A chave idempotente usa `instance + event + key.id`; retries do Evolution nao criam outro evento. Eventos sem `key.id` usam fingerprint SHA-256.

Os estados da inbox sao `RECEIVED`, `PROCESSING`, `PROCESSED`, `FAILED` e `IGNORED`. Mensagens `fromMe`, eventos sem texto util e payloads sem remetente sao gravados como `IGNORED`.

## Configuracao

```dotenv
EVOLUTION_API_URL=http://evolution-api:8080
EVOLUTION_API_KEY=<mesma chave configurada no Evolution>
WHATSAPP_WEBHOOK_SECRET=<segredo diferente da API key>
WHATSAPP_WEBHOOK_SKIP_AUTH=false
TABLE_WHATSAPP_WEBHOOK_INBOX=applin-whatsapp-webhook-inbox-dev
```

Para um teste temporario do MVP, `WHATSAPP_WEBHOOK_SKIP_AUTH=true` permite receber
webhooks sem o header de segredo. Nao mantenha essa flag ativada em producao: o
endpoint ficara publico para qualquer cliente que consiga alcanca-lo.

Na rede Docker externa `platform-net`, a API chama o Evolution por
`http://evolution-api:8080`. O webhook precisa usar um endereco publico roteado
para a API:

```text
https://<dominio-publico>/integrations/whatsapp/evolution/webhook
```

O `EvolutionClientService` implementa a interface interna `WhatsappProvider`. O `WhatsappFunnelService` usa essa porta para enviar uma unica mensagem de apresentacao ao primeiro contato valido.

## Laboratório de homologação

Quando `WHATSAPP_SANDBOX_ENABLED=true` e o ambiente não é `production`, a API disponibiliza uma interface em:

```text
GET /whatsapp/sandbox
```

O laboratório simula o papel de um telefone: a mensagem digitada é transformada em um payload `MESSAGES_UPSERT` do Evolution e percorre o mesmo normalizador, inbox idempotente e funil usados pelo webhook real. A resposta enviada pelo `WhatsappProvider` é armazenada no Redis e exibida na conversa, sem chamar a Evolution e sem enviar WhatsApp para um número real.

Use `WHATSAPP_FUNNEL_MODE=agent-demo` para exercitar o agente de suporte (`AgentDemoService`) em cada mensagem. O modo padrão `presentation` preserva o comportamento atual de apresentação no primeiro contato.

O botão **Limpar conversa** apaga somente o histórico visual. **Nova sessão** cria outro `conversationId` e remove o marcador de primeiro contato do funil, permitindo testar novamente a entrada inicial.

O sandbox é bloqueado automaticamente quando `NODE_ENV=production`. Na homologação, a configuração recomendada já fica em `homolog/.env.example`.

## Proxima etapa

Substituir o disparo em memoria por um consumidor BullMQ/Redis para itens `RECEIVED`, com lease, retries e atualizacao dos estados. O webhook nao executa IA, pagamento ou logica comercial.
