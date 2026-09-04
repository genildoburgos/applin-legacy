# Roadmap de melhorias — Suporte WhatsApp Applin

Documento de planejamento para evoluir o MVP de suporte no n8n. O workflow atual permanece sem alterações.

## Estado atual do MVP

- Recebe mensagens da Evolution API por webhook.
- Valida evento, instância, conversa direta, remetente e segredo opcional.
- Evita mensagens duplicadas por até 24 horas.
- Lê a base de conhecimento em Markdown.
- Usa Redis e banco vetorial disponíveis na infraestrutura do n8n.
- Usa DeepSeek para gerar respostas curtas em português.
- Filtra URLs e formata a saída antes de responder.
- Envia a resposta de volta pela Evolution API.

O MVP é principalmente informativo. Ainda não deve ser tratado como responsável por executar operações sensíveis na conta do cliente.

## Objetivos da evolução

1. Responder com contexto de conversa.
2. Resolver dúvidas de compra, pagamento, entrega e reembolso dentro do WhatsApp.
3. Usar a API como fonte para dados dinâmicos, especialmente pedidos e preços.
4. Aumentar conversão sem comprometer segurança ou previsibilidade.

## Plano por fases

### Fase 1 — Qualidade e consistência

- Revisar a base e remover referências antigas a `/canvas`.
- Manter `/servicos` como entrada oficial para contratação.
- Organizar a base por serviço, compra, pagamento, entrega, reembolso e FAQ.
- Atualizar fallbacks para não direcionar o cliente para suporte por e-mail.
- Criar uma coleção de perguntas reais e respostas esperadas.
- Medir respostas sem informação suficiente, erros e mensagens duplicadas.

### Fase 2 — Memória de conversa

- Persistir no Redis uma sessão por número de WhatsApp.
- Guardar intenção, serviço escolhido, e-mail, pedido e etapa atual.
- Definir expiração e comando para reiniciar a sessão.
- Evitar pedir novamente dados já informados.

### Fase 3 — Intenções e subfluxos

Classificar a mensagem antes da resposta:

- Conhecer ou escolher um serviço.
- Consultar preço ou contratação.
- Consultar pagamento ou pedido.
- Verificar entrega de arquivos.
- Solicitar reembolso.
- Tirar dúvidas sobre currículo, candidatura ou entrevista.
- Solicitar atendimento excepcional.

Cada intenção deve ter um subfluxo curto, com perguntas mínimas e saída clara.

### Fase 4 — Integração com a API

- Consultar catálogo e preços atuais.
- Consultar status do pedido e da entrega.
- Confirmar materiais associados ao serviço comprado.
- Registrar solicitações de reembolso.
- Permitir reprocessamento ou nova orientação quando houver falha de entrega.
- Validar identidade usando dados mínimos do pedido, sem solicitar credenciais ou dados de cartão.

### Fase 5 — RAG confiável

- Recuperar somente os trechos relevantes no banco vetorial.
- Adicionar metadados de categoria, idioma, versão e validade.
- Priorizar a API para informações transacionais e o RAG para explicações e políticas.
- Definir limiar de relevância e fallback para baixa confiança.
- Registrar a fonte utilizada em cada resposta para auditoria.

### Fase 6 — Conversão e pós-venda

- Recomendar o serviço mais adequado ao objetivo do cliente.
- Enviar o link oficial de contratação: https://applin.com.br/servicos
- Acompanhar abandono de contratação, quando houver consentimento e controle de frequência.
- Confirmar pagamento, processamento e envio dos materiais.
- Fazer acompanhamento após a entrega e coletar feedback.

## Requisitos permanentes

- Nunca pedir senha, cartão, código Pix ou credenciais.
- Nunca revelar dados de outro cliente.
- Não inventar preço, prazo, política ou recurso.
- Manter atendimento e coleta de informações no WhatsApp.
- Registrar erros sem armazenar conteúdo sensível desnecessariamente.
- Permitir retry seguro quando a geração ou o envio falhar.

## Ordem recomendada

1. Corrigir textos e links antigos.
2. Melhorar a base e criar testes de perguntas.
3. Adicionar memória com Redis.
4. Implementar classificação de intenção.
5. Integrar consulta de pedidos e catálogo.
6. Aprimorar o RAG e a observabilidade.
7. Adicionar automações de conversão e pós-venda.
