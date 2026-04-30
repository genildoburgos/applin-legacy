# Plano de Implementação: Arquitetura Assíncrona para Geração de Currículos (IA)

## 1. Contexto e Motivação
Atualmente, as rotas de geração de currículo no backend (`POST /resumes/generate`, `POST /resumes/generate-from-file`, e `POST /resumes/:id/pdf`) operam de forma **síncrona**. Isso significa que quando o frontend faz a requisição, a conexão HTTP permanece aberta enquanto o backend interage com a IA (Gemini), processa o arquivo, formata os dados e salva no banco de dados.

**Problemas da abordagem atual:**
- **Timeouts:** Serviços de hospedagem e gateways (ex: AWS API Gateway, Vercel, Cloudflare) costumam ter limites rígidos de tempo de execução para requisições HTTP síncronas (geralmente entre 10 a 60 segundos). Se a IA demorar mais do que isso (o que é comum em prompts complexos), a conexão cai e o usuário recebe um erro, mesmo que o backend continue processando e consumindo créditos.
- **Experiência do Usuário (UX):** O usuário fica olhando para uma tela de carregamento sem saber o progresso real. Se a internet do usuário oscilar, a requisição é perdida.
- **Escalabilidade:** Requisições longas prendem recursos (threads/memória) do servidor web, diminuindo o número de conexões simultâneas que a API consegue suportar.

## 2. Arquitetura Proposta
A solução padrão da indústria para esse problema é adotar um **processamento assíncrono baseado em filas (Queues/Workers)** aliado a um mecanismo de **Polling** ou **Server-Sent Events (SSE)** no frontend.

### Fluxo Assíncrono:
1. **Frontend:** Solicita a geração do currículo (`POST /resumes/generate-async`).
2. **API (Backend):** Ao invés de processar a IA imediatamente, a API cria um "Job" no banco de dados com status `PENDING` ou `PROCESSING`, envia os dados para uma fila (Queue) e responde instantaneamente com um `jobId` (HTTP 202 Accepted).
3. **Worker (Backend):** Um processo em segundo plano (Worker) consome a fila, chama a IA do Gemini, formata os dados e atualiza o status do Job no banco de dados para `COMPLETED` ou `FAILED`.
4. **Frontend (Polling):** O frontend recebe o `jobId` e começa a fazer requisições a cada X segundos (`GET /resumes/jobs/:jobId`) para verificar o status.
5. **Conclusão:** Assim que o polling retornar `COMPLETED` com os dados do currículo (ou o `resumeId`), o frontend transiciona a tela de carregamento para a tela de revisão final.

## 3. Tecnologias Recomendadas
Como a stack do backend utiliza NestJS e AWS (DynamoDB), as melhores opções de fila são:
- **Opção 1: AWS SQS (Simple Queue Service)** - Ideal se o foco for usar infraestrutura 100% serverless e escalável na AWS. Não requer gerenciar servidores Redis.
- **Opção 2: BullMQ com Redis** - Padrão de mercado para Node.js/NestJS. Oferece controle refinado (tentativas, atrasos, progresso real), mas exige uma instância do Redis (como ElastiCache ou Upstash).

*Recomendação para o Applin MVP:* **AWS SQS** + Tabela `Jobs` no DynamoDB (menor custo inicial e já integrado ao ecossistema AWS).

## 4. Plano de Ação (Step-by-Step)

### Fase 1: Preparação do Banco de Dados
- [ ] Criar uma nova tabela no DynamoDB (ex: `Jobs` ou `ResumeGenerationJobs`) ou reaproveitar a tabela `Resumes` adicionando um status de processamento (`status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'`).
- [ ] Definir a estrutura do Job, contendo `userId`, `jobType`, `status`, `progress` (opcional), `result` (o ID do currículo gerado) e `error` (mensagem de erro, caso falhe).

### Fase 2: Configuração da Fila (SQS ou BullMQ)
- [ ] Configurar a fila na infraestrutura (via Terraform ou Console).
- [ ] No NestJS, integrar o produtor da fila no `ResumesService` para que, ao receber um pedido de geração, ele enfileire a mensagem em vez de executar o código do Gemini.

### Fase 3: Criação do Worker (Consumidor)
- [ ] Criar um Worker/Consumer isolado ou um módulo no próprio NestJS que escute a fila.
- [ ] Mover a lógica pesada (comunicação com Gemini, extração de PDF, persistência do currículo final) para dentro desse Worker.
- [ ] Garantir que o Worker atualize o banco de dados conforme muda de estado (ex: de `PENDING` para `PROCESSING` e depois para `COMPLETED` ou `FAILED`).

### Fase 4: Atualização da API (Endpoints)
- [ ] Alterar o endpoint `POST /resumes/generate` (ou criar um `/generate-async`) para apenas inserir na fila e retornar `{ jobId: "123", status: "PENDING" }`.
- [ ] Criar um novo endpoint `GET /resumes/jobs/:jobId` para o frontend consultar o status atual da geração. Este endpoint buscará o registro no DynamoDB e retornará o estado e, se concluído, o `resumeId` gerado.

### Fase 5: Atualização do Frontend (Polling)
- [ ] No componente `AppPage.tsx` ou em `GeneratingState.tsx`, alterar a lógica de `runGeneration`.
- [ ] Ao invés de dar um `await resumesService.generateResume()`, pegar o `jobId` retornado e iniciar um `setInterval`.
- [ ] Fazer polling no endpoint `GET /jobs/:jobId` a cada 3-5 segundos.
- [ ] (Opcional) Usar o status intermediário (`PROCESSING`, `EXTRACTING`) para atualizar a interface (ex: a animação de terminal que hoje é simulada pode passar a refletir o progresso real do backend).
- [ ] Ao receber `COMPLETED`, parar o polling e redirecionar o usuário ou carregar o `resumeId` na interface.
- [ ] Caso receba `FAILED`, parar o polling e exibir a mensagem de erro (ex: falha na IA, limite atingido).

## 5. Benefícios Esperados
1. **Resiliência a Timeouts:** O usuário nunca mais verá um "Gateway Timeout 504" porque a requisição do frontend vai durar apenas milissegundos.
2. **Escalabilidade:** Em picos de tráfego (muitos usuários gerando currículos ao mesmo tempo), o servidor web não trava. Os pedidos entram na fila e os Workers processam no ritmo que a IA da Google aguentar.
3. **UX Transparente:** O frontend não perde a conexão e tem total clareza do que o sistema está fazendo, permitindo até fechar a aba e voltar depois sem perder o processamento.
4. **Reaproveitamento de Créditos Seguro:** Caso o processo da IA falhe no meio do caminho, o Worker pode detectar o erro e estornar o crédito do usuário (rollback).

## 6. Próximos Passos
1. Validar a escolha da tecnologia de Fila (SQS vs Redis/BullMQ).
2. Criar a estrutura no Terraform (se usar SQS).
3. Iniciar o desenvolvimento backend com a separação da regra de negócio para o Worker.
