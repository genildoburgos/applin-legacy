# 🗺️ Roadmap de Execução com Agentes de IA

Este documento define o passo a passo de como orquestrar as diferentes Inteligências Artificiais (Claude Code CLI, Google Anti Gravity / Gemini, e GitHub Copilot) para construir o SaaS de Currículos ATS-Friendly.

**Ponto de Partida Confirmado:**
- [x] Monorepo criado.
- [x] Pasta `/docs` preenchida com as regras de negócio e arquitetura.
- [x] Pasta `/backend` contendo o boilerplate NestJS.
- [x] Pasta `/frontend` iniciada com Next.js.
- [x] Prints de referência de UI salvos em `/docs/ui-references`.

---

## Fase 1: Fundação do Banco de Dados (Backend)
**Objetivo:** Configurar o Prisma ORM e criar as tabelas no PostgreSQL.
* **Agente Principal:** Claude Code CLI (no terminal).
* **Ação:** Abra o terminal na raiz do projeto e inicie o Claude Code.

> **Prompt para o Claude Code:**
> "Leia o arquivo `/docs/04-database-contracts.md` e `/docs/03-backend-guidelines.md`. Entre na pasta `/backend`. Instale as dependências do Prisma (`npm install prisma --save-dev` e `npm install @prisma/client`). Inicialize o Prisma para PostgreSQL e sobrescreva o arquivo `schema.prisma` gerado com o modelo exato definido no documento de contratos. Após isso, gere a primeira migration chamada 'init'."

## Fase 2: Construção da API Core (NestJS)
**Objetivo:** Criar os endpoints para receber currículos e os webhooks do n8n.
* **Agente Principal:** Claude Code CLI + GitHub Copilot (no editor).
* **Ação:** Continuar no terminal com o Claude Code.

> **Prompt para o Claude Code:**
> "Ainda seguindo as regras do `/docs/03-backend-guidelines.md`, crie o recurso 'Resumes' no `/backend` (Module, Controller, Service). O Controller deve ter uma rota POST para receber os dados iniciais do currículo. Crie também o recurso 'Webhooks' com uma rota POST `/webhooks/n8n/callback` protegida por um header customizado. Use os DTOs com `class-validator` baseados na estrutura do `/docs/04-database-contracts.md`."
* *Apoio do Copilot:* Ao abrir esses arquivos no VS Code para revisar, use o Copilot para autocompletar lógicas menores, como tratamento de erros (Try/Catch).

## Fase 3: Engenharia Visual e Layout (Frontend)
**Objetivo:** Traduzir os prints de tela (SaaS de referência) para código Next.js.
* **Agentes:** Google Anti Gravity (Visão) ➡️ Claude Code CLI.
* **Ação Passo 1 (Google Anti Gravity no Navegador):**
  Faça upload do print de referência do site que você gostou.
  > **Prompt:** "Atue como um UX/UI Designer sênior. Analise esta imagem de referência de um SaaS. Descreva detalhadamente a estrutura de layout (Sidebar, Header, posições dos Cards e Formulários) de forma técnica para que um programador recrie isso usando Tailwind CSS e componentes do shadcn/ui."
* **Ação Passo 2 (Claude Code CLI no Terminal):**
  > **Prompt:** "Leia o `/docs/02-frontend-guidelines.md` e o `/docs/06-design-guide.md`. Entre na pasta `/frontend`. Instale os componentes básicos do shadcn/ui (button, input, card, dialog). Crie a página principal de Dashboard (`/src/app/dashboard/page.tsx`) seguindo estritamente esta estrutura visual: [COLE O TEXTO GERADO PELO GOOGLE AQUI]."

## Fase 4: Integração e Lógica de Tela (Frontend)
**Objetivo:** Conectar o Front no Back (consumir a API) e criar o formulário dinâmico do JSON.
* **Agente Principal:** Claude Code CLI.
* **Ação:** Com o layout base pronto, hora de dar vida a ele.

> **Prompt para o Claude Code:**
> "Leia o contrato JSON no `/docs/04-database-contracts.md`. No `/frontend`, crie um formulário complexo usando `react-hook-form` e `zod` que mapeie exatamente os campos desse JSON (PersonalInfo, Summary, Experience, etc.). Crie também um serviço usando `axios` ou `fetch` para enviar esses dados para a nossa rota do NestJS. Configure o estado global do usuário (créditos) usando `zustand`."

## Fase 5: O Cérebro da IA (n8n e Prompt Engineering)
**Objetivo:** Criar o System Prompt blindado contra alucinações para o Gemini.
* **Agente Principal:** Google Anti Gravity / Gemini Advanced.
* **Ação:** Abra o Google Anti Gravity para focar apenas em processamento de linguagem natural.

> **Prompt para o Google Anti Gravity:**
> "Vou configurar um agente no n8n que usará a API do Gemini 1.5 Flash. Ele receberá dois inputs: o texto sujo de um PDF de currículo e a descrição de uma vaga. Preciso do System Prompt perfeito, em inglês. A IA deve reescrever as experiências para dar match com a vaga, mas é ESTRITAMENTE PROIBIDA de alucinar ou inventar dados não contidos no PDF. A resposta do modelo DEVE ser unicamente um objeto JSON que obedeça a este contrato: [COLE O CONTRATO JSON DO ARQUIVO 04]. Crie este System Prompt."
* *Ação Manual:* Copie o texto gerado e cole dentro do nó do Gemini no seu n8n.

## Fase 6: Infraestrutura e Deploy (DevOps)
**Objetivo:** Subir o sistema (Docker, Cloudflare, Vercel).
* **Agente Principal:** Claude Code CLI + Google Anti Gravity (Consultoria).
* **Ação:** Quando o código estiver rodando localmente, prepare a subida.

> **Prompt para o Claude Code:**
> "Leia o `/docs/01-architecture-prd.md`. Na raiz do meu monorepo, crie um `docker-compose.yml` otimizado para produção que suba o container do `/backend` (NestJS) e o banco de dados PostgreSQL. Adicione também um container do `cloudflared` configurado via variáveis de ambiente para expor o backend de forma segura."