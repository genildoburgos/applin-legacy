# MVP de suporte WhatsApp no n8n

Este workflow é o único componente responsável pelo atendimento via WhatsApp.
A API Applin não recebe webhooks do WhatsApp, não chama a Evolution e não mantém
estado de conversa desse agente.

## Importação e configuração

1. Importe `Suporte WhatsApp Applin v2 - simples e independente.json` no n8n.
2. Crie a credencial do DeepSeek usada pelo nó `DeepSeek Chat Model1`.
3. Monte a base de conhecimento em `/data/knowledge/base-conhecimento.md` no
   container n8n. Use `../../docs/agente-suporte-whatsapp.md` como conteúdo inicial.
4. Configure estas variáveis no ambiente do n8n:

```dotenv
AUTHENTICATION_API_KEY=<chave da Evolution API>
EVOLUTION_WEBHOOK_SECRET=<segredo compartilhado com o webhook>
EVOLUTION_INSTANCE_NAME=applin
```

5. Ative o workflow e configure o webhook da instância `applin` na Evolution
   para o endpoint de produção exibido pelo nó `Webhook Evolution API1`.

O endpoint de saída da Evolution está configurado no nó HTTP do workflow. Ajuste
o domínio e o nome da instância antes de ativar em outro ambiente. O segredo do
webhook é opcional no código do MVP, mas deve ser preenchido em produção.

Mensagens são filtradas para conversas diretas, ignoram mensagens enviadas pelo
próprio agente e passam por uma proteção de duplicidade de 24 horas.
