# Requirements Document

## Introduction

A Sprint 1.2-A separa o monolito `apps/front` (Next.js) em dois projetos Next.js **completamente independentes** dentro do mesmo repositório monorepo:

- **`apps/front`** — App operacional (Canvas, pagamentos, feedback, assistente). Continua sendo deployado via Docker na VPS, acessível em `app.applin.com.br` (porta 3002).
- **`apps/front-seo`** — Site institucional (landing page, blog, páginas de conteúdo). Deploy na Vercel, acessível em `applin.com.br`.

A separação elimina o acoplamento entre fluxo de negócio crítico e conteúdo público, permitindo estratégias de deploy, cache e SEO independentes.

---

## Glossary

- **Front_App**: O projeto `apps/front` — app operacional pós-separação.
- **Front_SEO**: O projeto `apps/front-seo` — site institucional criado na separação.
- **Rota_Operacional**: Qualquer rota que faça parte do fluxo de negócio (canvas, pedido, feedback, assistente, unsubscribe).
- **Rota_SEO**: Qualquer rota voltada a conteúdo público indexável (home, blog, páginas legais, páginas de features).
- **Metadata_SEO**: Conjunto de `title`, `description`, `canonical`, Open Graph, Twitter Card e `robots`.
- **CI_CD**: Pipeline de integração e entrega contínua via GitHub Actions.
- **Docker_Hub**: Registro de imagens Docker utilizado no CI para publicar imagens do Front_App.
- **Cloudflare_Tunnel**: Serviço de túnel sem portas públicas expostas, usando `cloudflared`.
- **Vercel**: Plataforma de deploy do Front_SEO.

---

## Requirements

### Requirement 1: Separação de rotas entre os dois projetos

**User Story:** Como engenheiro de plataforma, quero que as rotas operacionais fiquem exclusivamente em `apps/front` e as rotas institucionais em `apps/front-seo`, para que cada projeto possa ser desenvolvido, deployado e escalado de forma independente.

#### Acceptance Criteria

1. THE Front_App SHALL conter exclusivamente as rotas: `/canvas`, `/canvas/resultado`, `/pedido/[orderId]`, `/feedback`, `/unsubscribe`, `/assistente` e `src/app/api/[...path]` (proxy de API).
2. WHEN a rota `/` for acessada no Front_App, THE Front_App SHALL responder com redirect permanente HTTP 308 para `/canvas` via configuração em `next.config.ts`.
3. THE Front_SEO SHALL conter as rotas: `/` (landing page), `/curriculo-com-ia`, `/blog`, `/blog/[slug]`, `/ajuda`, `/privacidade`, `/termos`, `/reembolso`, `/precos`, `/modelos`, além de `sitemap.ts`, `robots.ts` e `opengraph-image.tsx`.
4. THE Front_App SHALL NOT conter arquivos de landing page, blog ou conteúdo SEO após a separação.
5. THE Front_SEO SHALL NOT importar ou implementar código do Canvas, pagamentos ou outro fluxo operacional após a separação. Links e CTAs que levem o usuário para `https://app.applin.com.br` são permitidos.

---

### Requirement 2: Independência total entre os projetos

**User Story:** Como engenheiro de plataforma, quero que os dois projetos não compartilhem código via importação relativa entre si, para que uma alteração em um projeto não quebre o outro.

#### Acceptance Criteria

1. THE Front_SEO SHALL NOT importar módulos de `apps/front` via caminhos relativos (e.g., `../../front/src/...`).
2. THE Front_App SHALL NOT importar módulos de `apps/front-seo` via caminhos relativos.
3. WHERE componentes visuais, estilos, fontes ou assets públicos sejam necessários em ambos os projetos, CADA projeto SHALL conter sua própria cópia, sem importar do outro projeto. A implementação SHALL manter inventário explícito dessas dependências e o build SHALL falhar se uma dependência local obrigatória estiver ausente.
4. WHEN `npm run build` for executado em `apps/front`, THE Front_App SHALL completar o build sem erros relacionados a dependências de `apps/front-seo`.
5. WHEN `npm run build` for executado em `apps/front-seo`, THE Front_SEO SHALL completar o build sem erros relacionados a dependências de `apps/front`.

---

### Requirement 3: Zero regressão de SEO no Front_SEO

**User Story:** Como responsável de marketing, quero que todas as páginas do site institucional mantenham os mesmos metadados SEO existentes, para que a separação não resulte em perda de posicionamento orgânico.

#### Acceptance Criteria

1. THE Front_SEO SHALL definir `metadataBase: new URL("https://applin.com.br")` no layout raiz.
2. WHEN uma página orgânica for renderizada no Front_SEO, THE Front_SEO SHALL incluir `robots: { index: true, follow: true }` nos metadados da página.
3. FOR ALL páginas orgânicas no Front_SEO, THE Front_SEO SHALL incluir `canonical` URL, Open Graph URL, `title` único e `description` única nos metadados.
4. THE Front_SEO SHALL gerar `sitemap.xml` listando apenas páginas públicas e indexáveis, acessível em `https://applin.com.br/sitemap.xml`.
5. THE Front_SEO SHALL disponibilizar `robots.txt` declarando `Sitemap: https://applin.com.br/sitemap.xml` e permitindo rastreamento público.
6. THE Front_SEO SHALL disponibilizar `opengraph-image.tsx` gerando imagem social de aproximadamente 1200×630 pixels via `ImageResponse`.
7. IF uma URL canônica de página do Front_SEO for construída, THEN THE Front_SEO SHALL usar o domínio `https://applin.com.br` e nunca `https://app.applin.com.br`.
8. THE Front_SEO SHALL preservar as imagens e assets estáticos públicos usados pela landing page, blog e páginas institucionais.

---

### Requirement 4: Zero quebra operacional no Front_App

**User Story:** Como usuário pagante, quero que o canvas, checkout, pedido e demais fluxos operacionais continuem funcionando após a separação, para que minha experiência não seja afetada pela reestruturação técnica.

#### Acceptance Criteria

1. WHEN um usuário acessar `/canvas` no Front_App, THE Front_App SHALL renderizar o componente de Canvas sem erros de build; IF erros de build ocorrerem, THE Front_App SHALL bloquear completamente o acesso à rota.
2. WHEN um usuário acessar `/pedido/[orderId]` no Front_App, THE Front_App SHALL exibir os dados do pedido sem erros de build; IF erros de build ocorrerem, THE Front_App SHALL bloquear completamente o acesso à rota.
3. WHEN uma requisição for feita para `src/app/api/[...path]` no Front_App, THE Front_App SHALL fazer proxy da requisição para a API NestJS sem erros.
4. WHEN rotas operacionais forem renderizadas no Front_App, THE Front_App SHALL incluir `robots: { index: false, follow: true }` nos metadados.
5. THE Front_App SHALL NOT conter `sitemap.ts` ou `robots.ts` com configuração de indexação pública de rotas operacionais.
6. THE Front_App SHALL preservar o comportamento atual do proxy para a API NestJS, incluindo método, headers, corpo, query string e URL base configurada.

---

### Requirement 5: Dockerfile e containerização do Front_App

**User Story:** Como engenheiro de infraestrutura, quero que o `apps/front` tenha um Dockerfile multi-stage com usuário não-root, para que o container de produção seja seguro e leve.

#### Acceptance Criteria

1. THE Front_App SHALL ter um `Dockerfile` com build multi-stage (builder + runner) seguindo o padrão do `apps/api/Dockerfile`.
2. THE Front_App SHALL expor a porta `3002` no container de produção.
3. THE Front_App SHALL executar como usuário não-root (`nextjs` UID 1001, grupo `nodejs` GID 1001) no estágio de produção.
4. THE Front_App SHALL usar `output: "standalone"` no `next.config.ts` para produzir imagem Docker enxuta.
5. WHEN a imagem Docker do Front_App for construída, THE Front_App SHALL aceitar `NEXT_PUBLIC_API_URL` como argumento de build-time (`ARG`).
6. THE Front_App SHALL incluir `.dockerignore` excluindo `node_modules`, `.next`, arquivos `.env*` e arquivos de desenvolvimento.

---

### Requirement 6: Docker Compose de produção

**User Story:** Como engenheiro de infraestrutura, quero que o compose de produção inclua o serviço `applin-app` apontando para a imagem Docker do Front_App, para que o front app seja deployado junto com a API na VPS.

#### Acceptance Criteria

1. THE `infra/docker/docker-compose.yml` SHALL adicionar o serviço `applin-app` usando a imagem `genildodocker/applin-app:${APP_TAG:-latest}`.
2. THE serviço `applin-app` SHALL expor a porta `3002` internamente na rede Docker com binding `127.0.0.1:3002:3002`.
3. THE serviço `applin-app` SHALL depender do serviço `api` com condição `service_healthy`; a condição `service_started` não é aceita mesmo quando o serviço `api` não possuir healthcheck configurado.
4. THE serviço `applin-app` SHALL ter `healthcheck` verificando `http://127.0.0.1:3002` a cada 30 segundos.
5. THE `applin-cloudflared` tunnel SHALL rotear o domínio `app.applin.com.br` para o serviço `applin-app` na porta `3002` — o Cloudflare já está configurado com CNAME apontando para o tunnel.
6. THE serviço `applin-app` SHALL ter `mem_limit: 512m`, `cpus: "0.5"` e `restart: always`.
7. THE compose de produção SHALL preservar a conectividade da rede `internal-net` entre `applin-app`, `api` e `applin-cloudflared`.

---

### Requirement 7: Docker Compose de desenvolvimento local

**User Story:** Como desenvolvedor, quero ter um `docker-compose.yml` na raiz do repositório para rodar o Front_App e a API juntos localmente, para que o ambiente de desenvolvimento seja reproduzível sem configuração manual.

#### Acceptance Criteria

1. THE repositório SHALL ter um arquivo `docker-compose.yml` na raiz com serviços para desenvolvimento local do Front_App e da API.
2. WHEN o comando `docker compose up` for executado na raiz com sucesso, THE sistema SHALL iniciar o serviço `api` acessível na porta `3000` e o serviço `front-app` acessível na porta `3002`; IF um serviço falhar ao iniciar, THE sistema SHALL manter os demais serviços em execução.
3. THE compose de desenvolvimento SHALL montar o código-fonte de `apps/front` e `apps/api` como volumes para hot-reload.
4. THE compose de desenvolvimento SHALL carregar variáveis de ambiente a partir de `apps/.env` para os serviços correspondentes.
5. THE compose de desenvolvimento SHALL usar um estágio de desenvolvimento ou runtime Node equivalente e SHALL NOT exigir um build de produção antes de iniciar o hot reload do Next.js.

---

### Requirement 8: GitHub Actions — pipeline app-ci.yml

**User Story:** Como engenheiro de DevOps, quero um pipeline CI dedicado ao `apps/front` que faça build, lint e push da imagem Docker para o Docker Hub, para que o Front_App seja validado e deployado automaticamente.

#### Acceptance Criteria

1. THE `.github/workflows/app-ci.yml` SHALL disparar em pushes e pull requests para `apps/front/**` e `apps/api/**`.
2. THE pipeline `app-ci.yml` SHALL executar os jobs de lint, build Next.js e push da imagem Docker para o Docker Hub, onde o push da imagem SHALL ser bloqueado se o job de lint ou build falhar.
3. WHEN o evento for push para o branch `main`, THE pipeline `app-ci.yml` SHALL publicar a imagem `genildodocker/applin-app` com a tag `latest` no Docker Hub.
4. WHEN o evento for push para o branch `developer`, THE pipeline `app-ci.yml` SHALL publicar a imagem `genildodocker/applin-app` com a tag `dev` no Docker Hub.
5. THE pipeline `app-ci.yml` SHALL usar os GitHub Secrets `DOCKER_USERNAME` e `DOCKER_PASSWORD` para autenticação no Docker Hub.
6. WHEN o push para `main` for bem-sucedido no job de push, THE pipeline `app-ci.yml` SHALL executar o deploy na VPS via SSH usando os secrets `VPS_HOST`, `VPS_USERNAME` e `VPS_SSH_KEY`, puxando a nova imagem e reiniciando o serviço `applin-app`.
7. THE pipeline SHALL usar os mesmos secrets Docker Hub do pipeline da API: `DOCKER_USERNAME` e `DOCKER_PASSWORD`.

---

### Requirement 9: GitHub Actions — atualização do pipeline front-ci.yml

**User Story:** Como engenheiro de DevOps, quero que o pipeline `front-ci.yml` seja atualizado para apontar para `apps/front-seo` e fazer deploy na Vercel, para que o site institucional continue sendo publicado automaticamente.

#### Acceptance Criteria

1. THE `.github/workflows/front-ci.yml` SHALL ser atualizado para monitorar `apps/front-seo/**` em vez de `apps/front/**`.
2. THE pipeline `front-ci.yml` atualizado SHALL executar lint e build do projeto `apps/front-seo` com `working-directory: ./apps/front-seo`, onde o build SHALL ser executado somente após o lint concluir com sucesso.
3. WHEN o build do `apps/front-seo` for bem-sucedido em push para `main`, THE pipeline `front-ci.yml` SHALL disparar o deploy na Vercel usando os GitHub Secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`.
4. THE pipeline SHALL preservar a validação do registry do blog e os testes atuais do frontend, salvo se forem substituídos por validações equivalentes.

---

### Requirement 10: Build válido em ambos os projetos

**User Story:** Como engenheiro de plataforma, quero que `npm run build` passe sem erros em ambos os projetos após a separação, para que a sprint seja considerada concluída com qualidade verificável.

#### Acceptance Criteria

1. WHEN `npm run build` for executado em `apps/front`, THE Front_App SHALL completar o build sem erros de TypeScript, ESLint ou módulos ausentes.
2. WHEN `npm run build` for executado em `apps/front-seo`, THE Front_SEO SHALL completar o build sem erros de TypeScript, ESLint ou módulos ausentes.
3. THE Front_App SHALL ter um `package.json` com todas as dependências necessárias para as rotas operacionais.
4. THE Front_SEO SHALL ter um `package.json` derivado do `apps/front/package.json`, incluindo apenas as dependências necessárias para as rotas institucionais.

---

### Requirement 11: Separação de analytics

1. THE Front_SEO SHALL incluir Google Analytics 4 e preservar o comportamento atual de page views e eventos GA4 das páginas públicas.
2. THE Front_App SHALL incluir Google Analytics 4 e PostHog, preservando o comportamento atual de analytics operacional.
3. THE Front_SEO SHALL NOT exigir nem inicializar PostHog, salvo nova exigência documentada de analytics SEO.

### Requirement 12: CORS e roteamento externo

1. THE API SHALL aceitar requisições de `https://applin.com.br`, `https://app.applin.com.br` e das origens locais documentadas por meio da configuração existente `CORS_ORIGINS`.
2. THE implementação SHALL atualizar os exemplos de ambiente e a documentação de deploy sem hardcodear origens de produção no código da API.
3. A configuração de hostname e tunnel do Cloudflare SHALL ser tratada como pré-requisito externo já concluído pelo operador; o repositório SHALL validar apenas que os nomes dos serviços e destinos internos correspondem a `app.applin.com.br → applin-app:3002`.
