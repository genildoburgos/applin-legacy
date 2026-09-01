# Requirements Document

## Introduction

Sprint 3.0-A — Backend do Kit de Carreira Applin. Esta sprint evolui o sistema de plano único (currículo otimizado R$19) para um modelo multi-plano baseado no conceito de "Kit": um pacote de materiais de carreira gerados por IA, desbloqueados conforme o plano adquirido pelo candidato. O escopo cobre exclusivamente o backend (NestJS API): catálogo de planos, schema DynamoDB, máquina de estados, agentes de IA especializados, validação anti-alucinação, geração parcial por plano, billing multi-plano, entrega por e-mail com URLs pré-assinadas, e resiliência sem Redis/BullMQ.

## Glossary

- **Kit**: Conjunto de materiais de carreira gerado por IA para um candidato, vinculado a um plano adquirido. Cada Kit possui status próprio e mapa de materiais individuais.
- **Material**: Artefato individual dentro de um Kit (ex.: currículo otimizado, relatório ATS, carta de apresentação). Cada material tem status, chave S3 e timestamp de geração independentes.
- **Plan_Catalog**: Constante central tipada (`PLAN_CATALOG`) contendo IDs, preços em centavos, nomes e lista de entitlements por plano.
- **Entitlement_Matrix**: Mapeamento tipado (enum/objeto) que define quais materiais cada plano desbloqueia.
- **Kit_Engine**: Serviço orquestrador que executa a geração de materiais de acordo com o plano, respeitando geração parcial e re-execução individual.
- **AiGateway_Service**: Serviço de infraestrutura existente que faz chamadas ao Gemini com rotação de chaves e fallback de modelos.
- **Extraction_Agent**: Agente de IA existente que extrai dados estruturados do currículo do candidato.
- **ATS_Report_Agent**: Agente de IA que gera relatório de compatibilidade ATS com palavras-chave e análise de alinhamento.
- **Cover_Letter_Agent**: Agente de IA que gera carta de apresentação personalizada para a vaga.
- **Application_Texts_Agent**: Agente de IA que gera mensagem de WhatsApp e texto de e-mail para o recrutador.
- **Interview_Script_Agent**: Agente de IA que gera perguntas prováveis, respostas sugeridas, objeções e roteiro de apresentação pessoal.
- **Anti_Hallucination_Validator**: Módulo de validação que garante que outputs dos agentes contenham apenas dados presentes nos dados reais do candidato.
- **Billing_Service**: Serviço existente de checkout e processamento de pagamentos (Mercado Pago + Stripe).
- **Delivery_Service**: Serviço responsável por orquestrar a geração de materiais, upload ao S3 e envio do e-mail de entrega após confirmação de pagamento.
- **DLQ_Table**: Tabela DynamoDB `delivery_failures` usada como Dead Letter Queue para entregas falhas.
- **Presigned_URL**: URL temporária gerada sob demanda pela API para acesso a arquivos em bucket S3 privado.
- **State_Machine**: Máquina de estados com transições PENDING → PROCESSING → COMPLETED | FAILED, aplicada tanto ao Kit quanto a cada material individualmente.

## Requirements

### Requisito 1: Catálogo de Planos Central

**User Story:** Como desenvolvedor, quero uma constante central tipada com todos os planos do produto, para que preços, nomes e entitlements sejam gerenciados em um único local.

#### Critérios de Aceitação

1. THE Plan_Catalog SHALL definir uma constante exportada `PLAN_CATALOG` contendo três entradas com os seguintes IDs: `CURRICULUM_PRO`, `APPLICATION_KIT`, `INTERVIEW_KIT`.
2. WHEN o plano `CURRICULUM_PRO` é consultado, THE Plan_Catalog SHALL retornar preço de 1900 centavos (BRL), nome "Currículo Pro" e entitlements `[OPTIMIZED_RESUME, ATS_TEMPLATES, PDF, DOCX]`.
3. WHEN o plano `APPLICATION_KIT` é consultado, THE Plan_Catalog SHALL retornar preço de 3700 centavos (BRL), nome "Aplicação para Vaga" e entitlements que incluam todos os do `CURRICULUM_PRO` mais `[ADAPTED_RESUME, COMPATIBILITY_REPORT, WHATSAPP_MESSAGE, EMAIL_TEXT, COVER_LETTER]`.
4. WHEN o plano `INTERVIEW_KIT` é consultado, THE Plan_Catalog SHALL retornar preço de 6700 centavos (BRL), nome "Aplicação + Entrevista" e entitlements que incluam todos os do `APPLICATION_KIT` mais `[INTERVIEW_QUESTIONS, SUGGESTED_ANSWERS, OBJECTIONS, PERSONAL_PITCH_30S, PERSONAL_PITCH_60S]`.
5. THE Plan_Catalog SHALL expor uma interface TypeScript `PlanCatalogEntry` com campos tipados: `id` (union type literal), `priceInCents` (number), `name` (string), `entitlements` (readonly array de `MaterialType`), `catalogVersion` (number).
6. THE Plan_Catalog SHALL expor uma função `resolvePlanById(planId: string): PlanCatalogEntry` que lança `BadRequestException` para planId desconhecido.

---

### Requisito 2: Matriz de Entitlements Tipada

**User Story:** Como desenvolvedor, quero um enum/objeto tipado mapeando todos os tipos de material possíveis, para que a geração parcial e validações usem tipos seguros em compile-time.

#### Critérios de Aceitação

1. THE Entitlement_Matrix SHALL definir um enum `MaterialType` contendo todas as chaves de material: `OPTIMIZED_RESUME`, `ATS_TEMPLATES`, `PDF`, `DOCX`, `ADAPTED_RESUME`, `COMPATIBILITY_REPORT`, `WHATSAPP_MESSAGE`, `EMAIL_TEXT`, `COVER_LETTER`, `INTERVIEW_QUESTIONS`, `SUGGESTED_ANSWERS`, `OBJECTIONS`, `PERSONAL_PITCH_30S`, `PERSONAL_PITCH_60S`.
2. THE Entitlement_Matrix SHALL expor uma função `getMaterialsForPlan(planId: PlanId): readonly MaterialType[]` que retorna exclusivamente os materiais desbloqueados pelo plano informado.
3. THE Entitlement_Matrix SHALL garantir que materiais de planos superiores incluam todos os materiais de planos inferiores (herança cumulativa).
4. IF um `MaterialType` não pertencer ao plano informado, THEN a função `getMaterialsForPlan` SHALL não incluí-lo no array de retorno.

---

### Requisito 3: Schema DynamoDB para Kits

**User Story:** Como desenvolvedor, quero uma tabela DynamoDB `kits` com schema tipado, para persistir o estado de cada Kit e de cada material individual gerado.

#### Critérios de Aceitação

1. THE API SHALL criar ou utilizar uma tabela DynamoDB com PK `kitId` (string, formato `kit_{random_hex}`) e campos: `resumeId` (string), `userId` (string), `planId` (PlanId), `status` (KitStatus), `materials` (map), `createdAt` (number), `updatedAt` (number).
2. THE API SHALL definir o campo `materials` como um mapa onde cada chave é um `MaterialType` e o valor é um objeto com campos: `status` (MaterialStatus), `s3Key` (string | null), `generatedAt` (number | null), `error` (string | null).
3. THE API SHALL definir o tipo `KitStatus` como union literal `'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'`.
4. THE API SHALL definir o tipo `MaterialStatus` como union literal `'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'`.
5. THE API SHALL criar um GSI `UserIndex` com partition key `userId` para consultar todos os kits de um usuário.
6. THE API SHALL criar um GSI `ResumeIndex` com partition key `resumeId` para consultar kits vinculados a um currículo.
7. WHEN um Kit é criado, THE API SHALL inicializar o campo `materials` apenas com os materiais correspondentes ao `planId`, cada um com status `PENDING`, `s3Key` null e `generatedAt` null.

---

### Requisito 4: Máquina de Estados do Kit

**User Story:** Como desenvolvedor, quero uma máquina de estados para o Kit e para cada material individual, para permitir geração parcial, re-execução de falhas e rastreabilidade completa.

#### Critérios de Aceitação

1. WHEN um Kit é criado após confirmação de pagamento, THE State_Machine SHALL transicionar o Kit de `PENDING` para `PROCESSING`.
2. WHEN todos os materiais do Kit atingem status `COMPLETED`, THE State_Machine SHALL transicionar o Kit para `COMPLETED`.
3. IF pelo menos um material atinge status `FAILED` e não há materiais em `PROCESSING`, THEN THE State_Machine SHALL transicionar o Kit para `FAILED`.
4. WHEN a geração de um material individual inicia, THE State_Machine SHALL transicionar o material de `PENDING` para `PROCESSING`.
5. WHEN a geração de um material individual é concluída com sucesso, THE State_Machine SHALL transicionar o material para `COMPLETED` e persistir `s3Key` e `generatedAt`.
6. IF a geração de um material individual falha após retries, THEN THE State_Machine SHALL transicionar o material para `FAILED` e persistir a mensagem de erro no campo `error`.
7. WHEN uma re-execução de material falho é solicitada, THE State_Machine SHALL transicionar o material de `FAILED` para `PENDING` e limpar o campo `error`.
8. THE State_Machine SHALL rejeitar transições inválidas (ex.: `COMPLETED` → `PROCESSING`) lançando `BadRequestException`.

---

### Requisito 5: Agente de Relatório ATS

**User Story:** Como desenvolvedor, quero um agente de IA especializado em relatório de compatibilidade ATS, para gerar análise de palavras-chave, pontos fortes e atenção para a vaga-alvo.

#### Critérios de Aceitação

1. WHEN o Kit_Engine solicita geração do material `COMPATIBILITY_REPORT`, THE ATS_Report_Agent SHALL receber como input os dados estruturados do candidato e a descrição da vaga-alvo.
2. THE ATS_Report_Agent SHALL retornar um JSON tipado contendo: `alignmentScore` (number 0-100), `keywords` (array de strings encontradas/ausentes), `strengths` (array de strings), `attentionPoints` (array de strings), `recommendations` (array de strings).
3. THE ATS_Report_Agent SHALL utilizar o AiGateway_Service com operation type `'analysis'` para chamadas ao Gemini.
4. IF a descrição da vaga-alvo não for fornecida, THEN THE ATS_Report_Agent SHALL gerar um relatório genérico baseado apenas nos dados do candidato sem alucinação de requisitos de vaga.
5. THE ATS_Report_Agent SHALL ser validado pelo Anti_Hallucination_Validator antes de persistir o resultado.

---

### Requisito 6: Agente de Carta de Apresentação

**User Story:** Como desenvolvedor, quero um agente de IA especializado em carta de apresentação personalizada, para gerar texto profissional adaptado à vaga.

#### Critérios de Aceitação

1. WHEN o Kit_Engine solicita geração do material `COVER_LETTER`, THE Cover_Letter_Agent SHALL receber como input os dados estruturados do candidato, a descrição da vaga-alvo e o nome da empresa (quando disponível).
2. THE Cover_Letter_Agent SHALL retornar um JSON tipado contendo: `subject` (string), `body` (string com parágrafos), `tone` (string identificando o tom utilizado).
3. THE Cover_Letter_Agent SHALL gerar texto em português brasileiro (pt-BR) por padrão.
4. THE Cover_Letter_Agent SHALL utilizar o AiGateway_Service com operation type `'optimize'` para chamadas ao Gemini.
5. THE Cover_Letter_Agent SHALL ser validado pelo Anti_Hallucination_Validator antes de persistir o resultado.

---

### Requisito 7: Agente de Textos de Aplicação (WhatsApp e E-mail)

**User Story:** Como desenvolvedor, quero um agente de IA que gere mensagem de WhatsApp e texto de e-mail prontos para envio ao recrutador, para que o candidato aplique com um clique.

#### Critérios de Aceitação

1. WHEN o Kit_Engine solicita geração dos materiais `WHATSAPP_MESSAGE` e `EMAIL_TEXT`, THE Application_Texts_Agent SHALL receber como input os dados estruturados do candidato, a descrição da vaga-alvo e o nome da empresa (quando disponível).
2. THE Application_Texts_Agent SHALL retornar um JSON tipado contendo: `whatsappMessage` (string, máximo 1000 caracteres), `emailSubject` (string), `emailBody` (string com parágrafos).
3. THE Application_Texts_Agent SHALL gerar mensagem de WhatsApp concisa e profissional, sem emojis excessivos, adequada para copiar e enviar.
4. THE Application_Texts_Agent SHALL gerar e-mail com assunto e corpo formatados para comunicação profissional com recrutador.
5. THE Application_Texts_Agent SHALL utilizar o AiGateway_Service com operation type `'optimize'` para chamadas ao Gemini.
6. THE Application_Texts_Agent SHALL ser validado pelo Anti_Hallucination_Validator antes de persistir o resultado.

---

### Requisito 8: Agente de Roteiro de Entrevista

**User Story:** Como desenvolvedor, quero um agente de IA que gere perguntas prováveis, respostas sugeridas, objeções e roteiro de apresentação pessoal, para preparar o candidato para a entrevista.

#### Critérios de Aceitação

1. WHEN o Kit_Engine solicita geração dos materiais `INTERVIEW_QUESTIONS`, `SUGGESTED_ANSWERS`, `OBJECTIONS`, `PERSONAL_PITCH_30S` e `PERSONAL_PITCH_60S`, THE Interview_Script_Agent SHALL receber como input os dados estruturados do candidato e a descrição da vaga-alvo.
2. THE Interview_Script_Agent SHALL retornar um JSON tipado contendo: `questions` (array de objetos com `question` e `suggestedAnswer`), `objections` (array de objetos com `objection` e `counterArgument`), `pitch30s` (string), `pitch60s` (string).
3. THE Interview_Script_Agent SHALL gerar entre 5 e 10 perguntas prováveis para a vaga, com respostas sugeridas baseadas nos dados reais do candidato.
4. THE Interview_Script_Agent SHALL gerar entre 3 e 5 objeções potenciais com contra-argumentos.
5. THE Interview_Script_Agent SHALL gerar roteiros de apresentação pessoal de 30 e 60 segundos.
6. THE Interview_Script_Agent SHALL utilizar o AiGateway_Service com operation type `'optimize'` para chamadas ao Gemini.
7. THE Interview_Script_Agent SHALL ser validado pelo Anti_Hallucination_Validator antes de persistir o resultado.

---

### Requisito 9: Validação Anti-Alucinação

**User Story:** Como desenvolvedor, quero um validador que impeça agentes de IA de incluir experiências, competências ou resultados não presentes nos dados reais do candidato, para garantir integridade do conteúdo gerado.

#### Critérios de Aceitação

1. THE Anti_Hallucination_Validator SHALL receber como inputs: o output do agente de IA (JSON), os dados estruturados originais do candidato (extraídos pelo Extraction_Agent) e o tipo de material sendo validado.
2. THE Anti_Hallucination_Validator SHALL verificar que nenhuma empresa, cargo, instituição de ensino ou certificação mencionada no output esteja ausente dos dados originais do candidato.
3. THE Anti_Hallucination_Validator SHALL verificar que competências técnicas mencionadas no output sejam rastreáveis aos dados originais do candidato (experiências ou formação).
4. IF o output contiver dados não rastreáveis aos dados originais, THEN THE Anti_Hallucination_Validator SHALL retornar um resultado de falha com lista dos itens alucinados.
5. WHEN a validação falha, THE Kit_Engine SHALL registrar o erro, marcar o material como `FAILED` e incluir detalhes da violação no campo `error`.
6. THE Anti_Hallucination_Validator SHALL permitir que agentes adicionem conteúdo genérico de orientação (ex.: "recomendo que...", "considere mencionar...") sem ser considerado alucinação.

---

### Requisito 10: Motor de Geração Parcial

**User Story:** Como desenvolvedor, quero que o motor de geração execute apenas os materiais correspondentes ao planId da transação, para que planos inferiores não gerem materiais de planos superiores.

#### Critérios de Aceitação

1. WHEN o Kit_Engine inicia a geração para um Kit, THE Kit_Engine SHALL consultar a Entitlement_Matrix para obter a lista de materiais desbloqueados pelo `planId` do Kit.
2. THE Kit_Engine SHALL executar a geração exclusivamente dos materiais presentes na lista retornada pela Entitlement_Matrix, ignorando materiais de planos superiores.
3. WHEN o plano é `CURRICULUM_PRO`, THE Kit_Engine SHALL gerar apenas: currículo otimizado, 3 templates ATS, PDF e DOCX.
4. WHEN o plano é `APPLICATION_KIT`, THE Kit_Engine SHALL gerar todos os materiais do `CURRICULUM_PRO` mais: currículo adaptado para a vaga, relatório de compatibilidade, mensagem de WhatsApp, texto de e-mail e carta de apresentação.
5. WHEN o plano é `INTERVIEW_KIT`, THE Kit_Engine SHALL gerar todos os materiais do `APPLICATION_KIT` mais: perguntas de entrevista, respostas sugeridas, objeções, pitch de 30s e pitch de 60s.
6. THE Kit_Engine SHALL executar materiais independentes em paralelo (Promise.allSettled) para maximizar throughput.
7. IF um material individual falha, THEN THE Kit_Engine SHALL continuar a geração dos demais materiais sem abortar o Kit completo.

---

### Requisito 11: Integração de planId no Checkout Existente

**User Story:** Como desenvolvedor, quero que o checkout existente (MP e Stripe) aceite o `planId` como parâmetro, para que a transação registre qual plano foi adquirido e o preço correto seja cobrado.

#### Critérios de Aceitação

1. WHEN o frontend envia uma requisição de checkout, THE Billing_Service SHALL aceitar um campo `planId` (opcional, default `CURRICULUM_PRO` para retrocompatibilidade).
2. THE Billing_Service SHALL resolver o preço a partir do Plan_Catalog usando o `planId` informado, substituindo a leitura de variável de ambiente para o valor do plano.
3. WHEN o checkout é para Mercado Pago, THE Billing_Service SHALL criar a preferência com `unit_price` igual ao preço em reais do plano (centavos / 100) e metadata contendo `planId`.
4. WHEN o checkout é para Stripe, THE Billing_Service SHALL criar a session com `unit_amount` igual ao preço em centavos e metadata contendo `planId`.
5. THE Billing_Service SHALL persistir o `planId` no registro de transação (tabela `transactions`) no momento da criação do pedido.
6. IF o `planId` informado não existir no Plan_Catalog, THEN THE Billing_Service SHALL rejeitar a requisição com `BadRequestException`.

---

### Requisito 12: Idempotência de Webhook por paymentId

**User Story:** Como desenvolvedor, quero que o processamento de webhooks seja idempotente por paymentId, para evitar entrega duplicada de materiais em caso de webhooks repetidos.

#### Critérios de Aceitação

1. WHEN um webhook de pagamento aprovado é recebido, THE Billing_Service SHALL verificar se o `paymentId` do provider (MP ou Stripe) já foi processado no registro da transação.
2. IF o campo `mpPaymentId` ou `stripePaymentIntentId` já estiver preenchido no registro com status `APPROVED_CREDITED` ou `PROCESSING`, THEN THE Billing_Service SHALL retornar `{ received: true, credited: false, duplicate: true }` sem iniciar nova entrega.
3. THE Billing_Service SHALL utilizar ConditionExpression no DynamoDB para garantir atomicidade na transição de status, evitando race conditions entre webhooks concorrentes.
4. WHEN um webhook duplicado é detectado, THE Billing_Service SHALL registrar um log estruturado com evento `BILLING_WEBHOOK_DUPLICATE_DETECTED` contendo `paymentId`, `orderId` e `requestId`.

---

### Requisito 13: Bloqueio de Pagamento Duplicado para Plano Já Desbloqueado

**User Story:** Como desenvolvedor, quero impedir que um candidato pague novamente por um plano que já foi entregue, para proteger o usuário de cobranças desnecessárias.

#### Critérios de Aceitação

1. WHEN uma requisição de checkout é recebida, THE Billing_Service SHALL consultar se o usuário já possui um Kit com status `COMPLETED` para o mesmo `resumeId` e `planId`.
2. IF um Kit com status `COMPLETED` já existir para o mesmo `resumeId` e `planId`, THEN THE Billing_Service SHALL rejeitar o checkout com `BadRequestException` e mensagem indicando que o plano já foi adquirido.
3. THE Billing_Service SHALL permitir checkout para um plano superior mesmo que o plano inferior já esteja completo (cenário de upgrade).

---

### Requisito 14: Upgrade com Cobrança da Diferença

**User Story:** Como desenvolvedor, quero que ao fazer upgrade de plano, o candidato pague apenas a diferença entre o plano atual e o novo, para oferecer uma experiência justa de precificação.

#### Critérios de Aceitação

1. WHEN uma requisição de checkout com `planId` superior é recebida e o usuário já possui Kit `COMPLETED` com plano inferior para o mesmo `resumeId`, THE Billing_Service SHALL calcular o preço como diferença entre o preço do plano superior e o preço do plano já adquirido.
2. THE Billing_Service SHALL registrar no campo `upgradeFromPlanId` da transação o plano original para rastreabilidade.
3. WHEN o upgrade é de `CURRICULUM_PRO` (R$19) para `APPLICATION_KIT` (R$37), THE Billing_Service SHALL cobrar R$18 (1800 centavos).
4. WHEN o upgrade é de `CURRICULUM_PRO` (R$19) para `INTERVIEW_KIT` (R$67), THE Billing_Service SHALL cobrar R$48 (4800 centavos).
5. WHEN o upgrade é de `APPLICATION_KIT` (R$37) para `INTERVIEW_KIT` (R$67), THE Billing_Service SHALL cobrar R$30 (3000 centavos).
6. WHEN o pagamento do upgrade é confirmado, THE Kit_Engine SHALL gerar apenas os materiais adicionais do novo plano que não existem no Kit anterior, reaproveitando materiais já gerados.

---

### Requisito 15: Entrega Pós-Pagamento

**User Story:** Como desenvolvedor, quero que após confirmação de pagamento, o sistema gere os materiais do Kit, faça upload ao S3 e envie e-mail com os resultados, para completar a entrega ao candidato.

#### Critérios de Aceitação

1. WHEN um pagamento é confirmado (webhook approved), THE Delivery_Service SHALL criar um registro de Kit na tabela `kits` com status `PENDING` e os materiais correspondentes ao `planId`.
2. THE Delivery_Service SHALL invocar o Kit_Engine para iniciar a geração dos materiais.
3. WHEN todos os materiais atingem status `COMPLETED`, THE Delivery_Service SHALL enviar um e-mail via SES contendo links para download de todos os materiais do Kit.
4. THE Delivery_Service SHALL fazer upload de cada material gerado para o bucket S3 privado com chave no formato `kits/{kitId}/{materialType}.{ext}`.
5. THE Delivery_Service SHALL atualizar o status da transação para `APPROVED_CREDITED` após envio bem-sucedido do e-mail de entrega.
6. IF a geração do Kit falha completamente (todos os materiais FAILED), THEN THE Delivery_Service SHALL registrar a falha na DLQ_Table e manter o status da transação como `DELIVERY_FAILED`.

---

### Requisito 16: URLs Pré-Assinadas Sob Demanda

**User Story:** Como desenvolvedor, quero que URLs de download sejam geradas sob demanda pela API (nunca hardcoded com expiração fixa), para maximizar a segurança dos arquivos privados.

#### Critérios de Aceitação

1. WHEN o frontend solicita download de um material do Kit via endpoint `GET /kits/:kitId/materials/:materialType/download`, THE API SHALL gerar uma presigned URL com expiração configurável via variável de ambiente `KIT_PRESIGNED_URL_EXPIRY_SECONDS` (default 3600).
2. THE API SHALL validar que o usuário autenticado (via publicEditToken ou userId) é o proprietário do Kit antes de gerar a presigned URL.
3. THE API SHALL retornar status 404 se o material solicitado não existir ou estiver com status diferente de `COMPLETED`.
4. THE API SHALL nunca retornar a chave S3 (`s3Key`) diretamente ao cliente; apenas a presigned URL temporária.
5. WHEN o e-mail de entrega é enviado, THE Delivery_Service SHALL incluir links para o endpoint de download (não presigned URLs diretas), para que o usuário sempre obtenha URLs frescas ao clicar.

---

### Requisito 17: Tabela DLQ para Falhas de Entrega

**User Story:** Como desenvolvedor, quero uma tabela DynamoDB `delivery_failures` como Dead Letter Queue, para rastrear e recuperar entregas que falharam.

#### Critérios de Aceitação

1. THE API SHALL criar ou utilizar uma tabela DynamoDB `delivery_failures` com PK `failureId` (string, formato `dlq_{random_hex}`) e campos: `kitId`, `orderId`, `userId`, `planId`, `failedMaterials` (array de MaterialType), `error` (string), `retryCount` (number), `lastRetryAt` (number | null), `createdAt` (number), `resolvedAt` (number | null), `status` (`'PENDING' | 'RETRYING' | 'RESOLVED' | 'ABANDONED'`).
2. WHEN uma entrega falha (Kit com materiais FAILED), THE Delivery_Service SHALL criar um registro na DLQ_Table com status `PENDING` e `retryCount` 0.
3. THE API SHALL expor um endpoint admin `POST /admin/delivery-failures/:failureId/retry` que re-executa apenas os materiais falhos do Kit associado.
4. WHEN uma re-execução via DLQ é bem-sucedida (todos materiais COMPLETED), THE API SHALL atualizar o registro DLQ para status `RESOLVED` com `resolvedAt` preenchido.
5. IF um registro DLQ atingir 3 retries sem sucesso, THEN THE API SHALL transicionar o status para `ABANDONED` e emitir log operacional de nível `error`.

---

### Requisito 18: Recuperação Automática de Pagamentos Aprovados Sem Entrega

**User Story:** Como desenvolvedor, quero um job periódico que detecte pagamentos aprovados sem entrega completa e tente reprocessá-los, para recuperar automaticamente falhas transientes.

#### Critérios de Aceitação

1. THE API SHALL executar um cron job a cada 15 minutos que busca transações com status `PROCESSING` cuja `updatedAt` seja mais antiga que 10 minutos.
2. WHEN uma transação stuck é detectada, THE API SHALL verificar se o Kit associado existe e seu status.
3. IF o Kit não existir, THEN THE API SHALL criar o Kit e iniciar a geração (cenário de crash entre pagamento e criação do Kit).
4. IF o Kit existir com status `FAILED`, THEN THE API SHALL criar registro na DLQ_Table (se não existir) e tentar re-execução dos materiais falhos.
5. IF o Kit existir com status `COMPLETED` mas o e-mail não foi enviado, THEN THE API SHALL reenviar o e-mail de entrega.
6. THE API SHALL limitar a 5 transações por execução do cron para evitar sobrecarga.
7. THE API SHALL registrar log estruturado para cada transação recuperada com evento `DELIVERY_RECOVERY_ATTEMPTED`.

---

### Requisito 19: Re-execução Individual de Material Falho

**User Story:** Como desenvolvedor, quero poder re-executar a geração de um material específico que falhou, sem regerar todo o Kit, para economizar custo de IA e tempo.

#### Critérios de Aceitação

1. THE API SHALL expor um endpoint `POST /kits/:kitId/materials/:materialType/retry` que aceita re-execução de um material com status `FAILED`.
2. WHEN o endpoint de retry é chamado, THE Kit_Engine SHALL transicionar o material de `FAILED` para `PENDING`, depois para `PROCESSING`, e executar apenas o agente correspondente ao `materialType`.
3. IF o material não estiver com status `FAILED`, THEN THE API SHALL rejeitar a requisição com `BadRequestException`.
4. WHEN o material é re-executado com sucesso, THE State_Machine SHALL reavaliar o status do Kit (se todos agora estão `COMPLETED`, Kit vai para `COMPLETED`).
5. WHEN o Kit transiciona para `COMPLETED` após re-execução, THE Delivery_Service SHALL enviar o e-mail de entrega com todos os materiais (se ainda não enviado).
6. THE API SHALL validar que o usuário autenticado é proprietário do Kit antes de permitir retry.

---

### Requisito 20: Migração de Compatibilidade com Fluxo Existente

**User Story:** Como desenvolvedor, quero que o fluxo existente de plano único (R$19) continue funcionando sem quebras durante e após a migração, para garantir retrocompatibilidade.

#### Critérios de Aceitação

1. WHEN uma requisição de checkout é recebida sem o campo `planId`, THE Billing_Service SHALL assumir `CURRICULUM_PRO` como plano padrão.
2. WHEN uma transação legada (sem `planId`) é processada pelo webhook, THE Delivery_Service SHALL executar o fluxo atual de entrega (PDF + DOCX + relatório ATS) sem criar Kit na nova tabela.
3. THE API SHALL manter o endpoint `GET /billing/public-order/:orderId` funcional para transações legadas e novas, retornando formato de resposta compatível.
4. WHEN uma transação nova (com `planId`) é processada, THE Delivery_Service SHALL utilizar o sistema de Kit para geração e entrega.
5. THE API SHALL não remover ou alterar o contrato dos endpoints existentes; novos campos são aditivos e opcionais.

