# Applin (Micro-SaaS Transacional)

Monorepo do Applin, plataforma transacional de otimização de currículos para sistemas de rastreamento de candidatos (ATS) usando inteligência artificial.

---

## 1. Visão Geral do Produto

O Applin foi pivotado para um modelo **Micro-SaaS Transacional** focado em conversão e facilidade de uso:
- **Zero Fricção de Login:** O usuário realiza a otimização de forma inteiramente anônima diretamente na interface `/canvas`.
- **Geração e Preview em Tempo Real:** A IA otimiza o currículo em tempo real com base na descrição da vaga e exibe uma prévia interativa do currículo e uma pontuação ATS básica gratuitamente.
- **Paywall e Entrega Just-in-Time:** O download dos arquivos oficiais (PDF em alta resolução + versão DOCX editável) e o relatório ATS completo são liberados mediante um pagamento único de **R$ 9,90** via Mercado Pago. O processamento é síncrono e os links S3 correspondentes são enviados diretamente ao e-mail informado.

---

## 2. Arquitetura do Sistema

```text
       [ Navegador do Usuário (/canvas) ]
                      |
        (Chamadas à API Pública / BFF)
                      v
             [ Backend NestJS API ]
             /        |         \
            v         v          v
   [Gemini IA]   [Gotenberg]   [Amazon S3 & DynamoDB]
                 (Render PDF)  (Armazenamento & Metadados)
```

### Tecnologias Principais:
- **Frontend:** Next.js (App Router, TailwindCSS/Vanilla CSS, Zustand).
- **Backend:** NestJS, TypeScript, Gotenberg PDF Renderer (Puppeteer).
- **Storage & DB:** Amazon DynamoDB, Amazon S3.
- **Gateway de Pagamento:** Mercado Pago (Pix e Cartão).
- **E-mails:** Amazon SES.

---

## 3. Guia de Inicialização Local

### Requisitos:
- Node.js 18+
- npm 9+
- Docker + Docker Compose
- Chaves válidas do Mercado Pago, Gemini e AWS (com permissões para SES, S3 e DynamoDB).

### Passo 1: Subir o Backend e Gotenberg
1. Configure o arquivo `.env` dentro da pasta `apps/api` baseando-se no `.env.example`.
2. Inicie os containers compilando o código-fonte local com o compose de desenvolvimento:
   ```bash
   docker compose -f deploy/api/docker-compose.local.yml up -d --build
   ```
   *A API estará disponível em `http://localhost:3000` e a documentação Swagger em `http://localhost:3000/api`.*

### Passo 2: Subir o Frontend
1. Vá para a pasta do frontend:
   ```bash
   cd apps/front
   ```
2. Instale as dependências e inicie o servidor Next.js:
   ```bash
   npm install
   npm run dev
   ```
   *O portal estará rodando em `http://localhost:3001`.*

---

## 4. Fluxo de Build e Deploy (Docker Registry)

O deploy para servidores VPS é feito por meio de imagens pré-compiladas no Docker Hub (`genildodocker/applin-api`).

### 1. CI/CD e Registro de Imagens
O build e push automático para o Docker Hub ocorre via GitHub Actions (`api-ci.yml`):
- Pushes ou merges na branch `developer` geram e atualizam a tag `dev`.
- Pushes ou merges na branch `main` atualizam a tag `latest`.
- Commits em branches de funcionalidade (ex: `micro-saas`) **não** geram build/push automáticos para o registry.

### 2. Executando o Deploy na VPS
Na VPS, utilizamos o arquivo [deploy/api/image/docker-compose.yml](deploy/api/image/docker-compose.yml).
**IMPORTANTE:** O Docker não baixa a imagem automaticamente se a tag já existir localmente na máquina. Você precisa forçar a atualização da imagem e recriar o container com os seguintes comandos na VPS:

```bash
# Baixar a versão mais recente da imagem do Docker Hub
docker compose -f deploy/api/image/docker-compose.yml pull

# Subir/recriar os containers usando a imagem nova
docker compose -f deploy/api/image/docker-compose.yml up -d

# (Opcional) Limpar cache e imagens órfãs antigas
docker image prune -f
```

---

## 5. Endpoints Principais da API Pública

Para mais detalhes das chamadas, consulte [api_reference.md](docs/api_reference.md).

### Resumes & IA
*   `POST /resumes/public/generate` - Envia currículo + vaga e inicia geração com IA.
*   `PATCH /resumes/public/:id` - Atualiza dados do preview (requer cabeçalho `x-resume-edit-token`).

### Faturamento
*   `POST /billing/public-checkout` - Cria a preferência de checkout para Mercado Pago.
*   `GET /billing/public-order/:orderId` - Obtém o status de processamento do pedido e os links de download.
*   `POST /billing/webhook` - Recebe confirmações de pagamento do Mercado Pago e inicia o fluxo de entrega.

### Administração
*   `GET /admin/transactions` - Listagem de transações com suporte a fallback de pacotes legados (apenas admin).

---

## 6. Estrutura de Documentação do Repositório

Todos os documentos estão localizados no diretório [docs](docs/):
- **Visão Completa do Micro-SaaS:** [micro-saas.md](docs/micro-saas.md) (Arquitetura, shadow profiles e monitoramento).
- **Referência Completa de API:** [api_reference.md](docs/api_reference.md) (Esquemas de payload e códigos de resposta).
- **Infraestrutura Terraform:** [terraform_infra.md](docs/terraform_infra.md) (Guia de provisionamento na AWS).
