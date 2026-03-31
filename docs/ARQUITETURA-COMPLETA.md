# DOCUMENTO DE ARQUITETURA DE SOFTWARE: SaaS Gerador de Currículos ATS-Friendly

## 1. Decisões Arquiteturais Já Tomadas

- **Padrão de Repositório:** Monorepo (Frontend e Backend no mesmo repositório para facilitar o uso de Agentes de IA e CI/CD unificado).
- **Frontend:** Next.js com Tailwind CSS, hospedado na Vercel (custo zero inicial, alta performance global).
- **Backend Core:** NestJS com PostgreSQL, hospedado em uma VPS dedicada (DigitalOcean, aproveitando créditos educacionais).
- **Motor de Automação e Orquestração:** n8n isolado em uma segunda VPS para evitar concorrência de recursos (CPU/RAM) com a API principal durante o processamento de arquivos pesados.
- **Motor de Inteligência Artificial:** Gemini 1.5 Flash (via Google AI Studio para o MVP gratuito), com arquitetura preparada para fallback rápido para GPT-4o-mini caso necessário.
- **Comunicação Interna:** Webhooks RESTful via HTTPS.
- **Segurança de Rede:** Cloudflare Tunnels (Zero Trust) em ambas as VPSs para expor os serviços de forma segura sem abrir portas diretas na internet.
- **Estratégia de Produto:** Geração de JSON intermediário para edição manual humana antes da renderização do PDF, mitigando o risco de alucinação da IA.
- **Estratégia de Monetização:** PDF gratuito com marca d'água. Remoção da marca d'água atrelada ao consumo de "créditos" comprados via PIX.

---

## 2. Visão Geral do Sistema

- **Objetivo da Plataforma:** Automatizar a criação de currículos otimizados para sistemas ATS (Applicant Tracking Systems), cruzando a experiência anterior do candidato com os requisitos de uma vaga específica.
- **Problema que Resolve:** A ansiedade e a dificuldade técnica de candidatos em adequar seus currículos para passarem pelos filtros automatizados de recrutadores.
- **Tipo de Aplicação:** Plataforma Web / SaaS B2C (Business-to-Consumer).
- **Usuários Principais:** Profissionais em transição de carreira, estudantes e pessoas buscando recolocação no mercado de trabalho.
- **Funcionalidades Principais:** Extração de texto de PDFs antigos, análise de aderência à vaga, reescrita inteligente de experiências usando palavras-chave, edição visual de dados gerados, geração de PDF ATS-friendly e sistema de compra de créditos.

---

## 3. Arquitetura de Alto Nível

O sistema adota uma arquitetura híbrida de serviços distribuídos, separando a interface, as regras de negócio e o processamento assíncrono pesado.

**Fluxo Conceitual de Comunicação:**

```text
Client (Browser)
   ↓ (HTTP/REST)
Frontend (Next.js na Vercel)
   ↓ (HTTP/REST via Cloudflare Tunnel)
Backend API (NestJS na VPS 1)
   ↓ (Webhooks Assíncronos via Cloudflare Tunnel)
Serviço de Orquestração (n8n na VPS 2)
   ↓ (API REST)
Motor de IA (Gemini API) & Gerador de PDF
```

**Justificativa:** Separar o n8n do NestJS garante que o processamento massivo de PDFs e chamadas longas de IA não travem a thread principal da API, garantindo que o site continue responsivo e pagamentos sejam processados sem downtime.

## 4. Stack Tecnológica

### Frontend

- **Framework:** Next.js (App Router).
- **Gerenciamento de Estado:** Zustand (para estado global leve, como controle de créditos) e React Query (para chamadas assíncronas e cache de requisições à API).
- **Biblioteca de UI:** Tailwind CSS + Radix UI (ou shadcn/ui) para componentes acessíveis e rápidos.
- **Roteamento:** Nativo do Next.js App Router.

### Backend

- **Linguagem:** TypeScript (Node.js).
- **Framework:** NestJS (escolhido por sua estrutura modular e injeção de dependências rigorosa).
- **Validação:** class-validator e class-transformer para DTOs.
- **Autenticação:** Google OAuth via Passport.js (foco em menor atrito) e JWT para controle de sessão.

### Banco de Dados

- **Tipo de Banco:** PostgreSQL (Robusto, excelente suporte a campos JSONB).
- **ORM:** Prisma (Tipagem estrita de ponta a ponta em monorepos, migrações declarativas simples).

### Infraestrutura

- **Containerização:** Docker e Docker Compose.
- **Proxy Reverso / Segurança:** Cloudflared (Cloudflare Tunnels).
- **CI/CD:** GitHub Actions.
- **Provedor Cloud:** Vercel (Frontend) e DigitalOcean (Backend e n8n).

## 5. Arquitetura do Backend

O NestJS seguirá uma estrutura baseada em módulos focados em domínio (Domain-Driven Design leve).

**Estrutura de Diretórios:**

```text
/backend/src
 ├── /auth            # Lógica de login Google e JWT
 ├── /users           # Gestão de contas e saldo de créditos
 ├── /resumes         # Core: CRUD de currículos e interações com usuário
 ├── /webhooks        # Controllers que recebem os callbacks do n8n e Pagamentos
 ├── /transactions    # Histórico de compras
 └── /prisma          # Schema do banco e migrações
```

**Fluxo de Requisição Padrão:**

Client → ResumeController (Valida a requisição) → ResumeService (Regras de negócio) → PrismaClient (Acesso a dados) → Banco de Dados.

## 6. Modelagem do Banco de Dados

Schema simplificado utilizando a sintaxe do Prisma:

```prisma
model User {
  id                String        @id @default(uuid())
  email             String        @unique
  name              String?
  available_credits Int           @default(1)
  resumes           Resume[]
  transactions      Transaction[]
  createdAt         DateTime      @default(now())
}

model Transaction {
  id                String        @id @default(uuid())
  userId            String
  user              User          @relation(fields: [userId], references: [id])
  gatewayReference  String?       // ID do PIX no Mercado Pago/Stripe
  amount            Decimal       @db.Decimal(10, 2)
  creditsGranted    Int
  status            PaymentStatus // PENDING, PAID, FAILED
  createdAt         DateTime      @default(now())
}

model Resume {
  id                String        @id @default(uuid())
  userId            String
  user              User          @relation(fields: [userId], references: [id])
  jobDescription    String        @db.Text
  originalContent   String?       @db.Text
  aiGeneratedData   Json?         // O output estruturado da IA
  status            ResumeStatus  // PROCESSING, AWAITING_REVIEW, COMPLETED, FAILED
  hasWatermark      Boolean       @default(true)
  pdfUrl            String?
  executions        WorkflowExecution[]
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
}

model WorkflowExecution {
  id            String         @id // ID gerado pelo n8n
  resumeId      String
  resume        Resume         @relation(fields: [resumeId], references: [id])
  workflowId    String
  triggerSource String
  status        ExecutionStatus // RUNNING, SUCCESS, ERROR
  startedAt     DateTime        @default(now())
  finishedAt    DateTime?
  logs          ExecutionLog[]
}

model ExecutionLog {
  id          String            @id @default(uuid())
  executionId String
  execution   WorkflowExecution @relation(fields: [executionId], references: [id])
  level       LogLevel          // INFO, WARN, ERROR
  stage       String            // ex: 'extract_pdf', 'gemini_prompt'
  message     String            @db.Text
  createdAt   DateTime          @default(now())
}
```

## 7. Design da API (Endpoints Principais)

### Autenticação

- `GET /auth/google`: Inicia fluxo OAuth.
- `GET /auth/me`: Retorna dados do usuário logado e available_credits.

### Currículos (Resumes)

- `POST /resumes/init`: Recebe arquivo PDF antigo e texto da vaga. Salva no Storage, cria registro no DB e dispara webhook para o n8n.
- `GET /resumes/{id}`: Retorna o status do currículo e o JSON gerado pela IA (se já processado).
- `PUT /resumes/{id}/data`: Recebe o JSON editado pelo usuário e atualiza no banco.
- `POST /resumes/{id}/generate-pdf`: Dispara webhook para o n8n gerar o PDF (HTML -> PDF).
- `POST /resumes/{id}/remove-watermark`: Verifica saldo, desconta 1 crédito, atualiza hasWatermark para false e re-dispara geração do PDF limpo.

### Webhooks (Internos/Externos)

- `POST /webhooks/n8n/callback`: Recebe atualizações de status e o JSON/PDF final do n8n. Valida Header secreto.
- `POST /webhooks/payments`: Recebe confirmação de PIX pago do gateway e injeta créditos.

## 8. Arquitetura do Frontend

O Next.js será otimizado para a "Ilusão do Trabalho" e conversão.

### Componentes Principais

- **UploadZone:** Área de arrastar e soltar o PDF antigo.
- **LoadingSimulator:** Componente visual que escuta via polling longo ou Server-Sent Events (SSE) o status da API, alternando mensagens ("Lendo PDF...", "Otimizando com IA...").
- **ResumeEditor:** Um formulário dinâmico que mapeia o aiGeneratedData (JSON) em campos de texto editáveis para a "Edição Intermediária".
- **PaywallModal:** Gatilho de conversão disparado ao tentar baixar o PDF limpo.

### Autenticação

Rotas protegidas via Middleware do Next.js. Se não houver cookie de sessão válido, redireciona o processo de geração para o login e, após sucesso, retoma do ponto onde parou.

## 9. Fluxos Principais do Sistema

- **Geração e Edição:** Usuário envia vaga + PDF antigo → API salva e avisa n8n → n8n processa, consulta Gemini e devolve JSON estruturado → Next.js exibe JSON como formulário → Usuário ajusta texto → Clica em "Finalizar".
- **A Entrega da Marca D'água:** Next.js avisa API → API avisa n8n (Fluxo 2) → n8n gera HTML + CSS com marca d'água (hasWatermark: true) → Converte para PDF → Devolve URL para o usuário baixar gratuitamente.
- **Conversão (Paywall):** Usuário clica em "Remover Marca D'água" → Modal de PIX aparece → Usuário paga R$ 20 → Webhook de Pagamento chega na API → API adiciona 3 créditos → API deduz 1 crédito automaticamente → API avisa n8n para gerar novo PDF (hasWatermark: false) → PDF limpo liberado para download.

## 10. Arquitetura de Automação (n8n)

O n8n atua como o motor assíncrono do sistema.

**Segurança:** Todos os nós de Webhook (entrada) exigem validação de um Header x-api-key.

### Workflow 1: Extrator e Analista de IA

- **Trigger:** Webhook POST do NestJS (com PDF em Base64 e texto da vaga).
- **Nós intermediários:** Read PDF (extração de texto), HTTP Request (pingando logs na API do NestJS).
- **Core:** Nó Gemini API com System Prompt recebendo o texto extraído e a vaga.
- **Saída:** Webhook POST de volta ao NestJS enviando o JSON padronizado.

### Workflow 2: Fábrica de Renderização

- **Trigger:** Webhook POST do NestJS (com JSON revisado e status hasWatermark).
- **Nós intermediários:** HTML Node (renderiza o template ATS-friendly injetando as variáveis do JSON e aplicando CSS condicional para marca d'água).
- **Conversão:** Chamada a um container interno do Gotenberg para renderizar o HTML em um binário PDF sem quebrar margens.
- **Saída:** HTTP Request enviando o PDF finalizado (multipart) para o NestJS.

## 11. Arquitetura de Inteligência Artificial

- **Modelo:** Google Gemini 1.5 Flash (Foco em velocidade, janela de contexto imensa e custo zero inicial via Google AI Studio).
- **Regra de Ouro (Anti-Alucinação):** A IA atua como otimizador e formatador. É expressamente instruída via System Prompt a não inventar cargos, empresas ou habilidades não contidas no texto original.
- **Output Control:** O prompt do Gemini usa `response_mime_type: "application/json"` para garantir que a resposta seja um contrato JSON rigoroso para o Next.js renderizar os formulários de edição.
- **Gestão de Custos:** A etapa de IA ocorre apenas 1 vez por currículo gerado. A re-geração do PDF para tirar a marca d'água não chama a IA novamente, eliminando redundância de consumo de tokens.

## 12. Arquitetura de Deploy (Infraestrutura)

A infraestrutura é distribuída para máxima eficiência de custos utilizando DigitalOcean.

### VPS 1 (API & Core - 2GB RAM)

- `docker-compose.yml` subindo: API NestJS (Node), PostgreSQL DB, Cloudflared (Tunnel).

### VPS 2 (Worker n8n - 2GB/4GB RAM)

- `docker-compose.yml` subindo: n8n, Gotenberg (Para PDF), PostgreSQL (interno do n8n), Cloudflared (Tunnel).

**Exemplo de Docker Compose (VPS 1):**

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: saas_resume
    volumes:
      - pgdata:/var/lib/postgresql/data

  nestjs-api:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/saas_resume
    depends_on:
      - postgres

  cloudflared:
    image: cloudflare/cloudflared:latest
    command: tunnel run
    environment:
      - TUNNEL_TOKEN=${CLOUDFLARE_TOKEN}

volumes:
  pgdata:
```

## 13. Segurança do Sistema

- **Zero Trust de Rede:** Nenhuma porta de aplicação (3000, 5678, 5432) é mapeada para o host público. Toda comunicação externa passa criptografada pelo Cloudflare Tunnel.
- **Proteção de Dados Sensíveis:** PDFs antigos dos usuários são processados em memória. Após a extração do texto, os binários originais são descartados.
- **Controle de Acesso:** Autenticação JWT valida todas as requisições privadas no NestJS.
- **Rate Limiting:** Aplicado na camada do Cloudflare para impedir abusos na API pública.

## 14. Escalabilidade

- **Escalonamento Inicial:** Isolamento do n8n na VPS 2 garante que a API principal não sofra com overhead de processamento.
- **Escalonamento Futuro:** Transição do n8n para Queue Mode (Redis + Workers) permitindo processamento horizontal. Armazenamento de PDFs movido para Object Storage (ex: AWS S3).

## 15. Observabilidade

- A tabela execution_logs no PostgreSQL consolida todo o ciclo de vida da orquestração assíncrona, permitindo rastreabilidade do webhook de início até a devolução do PDF gerado.

## 16. Possíveis Problemas e Edge Cases

- **Lentidão de IA:** Falhas na API do Gemini disparam webhook de erro do n8n para a API, liberando a interface do frontend de loading infinito.
- **Desistência de Pagamento:** Sessões interrompidas preservam o estado hasWatermark: true do currículo, permitindo conversão futura sem reprocessamento.
- **Uploads Corrompidos:** Tratamento de erro na etapa de extração de texto solicita ao usuário novo envio.

## 17. Roadmap Técnico Futuro

- **A/B Testing de Prompts:** Múltiplos System Prompts para otimizar a taxa de aprovação nas entrevistas.
- **Integração Stripe:** Suporte a pagamentos globais para atração de usuários do exterior.
- **Localização (i18n):** Target language no JSON para adaptação nativa aos mercados europeu e norte-americano.