# Plano de Implementação: Sprint 1.2-A — Separação do Monolito Frontend

## Overview

Separar `apps/front` (Next.js monolito) em dois projetos independentes: `apps/front` (operacional, VPS) e `apps/front-seo` (institucional, Vercel). A implementação segue a sequência: scaffold do novo projeto → migração de rotas → limpeza do projeto original → infraestrutura Docker/CI.

---

## Tasks

- [ ] 1. Scaffolding inicial do `apps/front-seo`
  - Criar o diretório `apps/front-seo/` com `package.json` derivado de `apps/front/package.json`, removendo dependências exclusivamente operacionais (`tesseract.js`, `zustand`, `posthog-js` se não usado em SEO) e mantendo as necessárias para conteúdo (blog, landing, SEO)
  - Criar `tsconfig.json` com paths aliases `@/*` apontando para `./src/*`
  - Criar `eslint.config.mjs` com configuração `eslint-config-next`
  - Criar `next.config.ts` para o Front_SEO: sem `output: standalone`, sem redirect para `/canvas`, com redirects legados de SEO (rotas de nicho removidas), com `turbopack.root` configurado
  - Criar `.gitignore` e `.env.example` para o projeto
  - _Requirements: 2.4, 2.5, 10.3, 10.4_

- [ ] 2. Duplicar componentes essenciais em `apps/front-seo`
  - Copiar `src/app/globals.css` de `apps/front` para `apps/front-seo/src/app/globals.css`
  - Copiar `src/app/favicon.ico` de `apps/front` para `apps/front-seo/src/app/favicon.ico`
  - Criar `apps/front-seo/src/app/AppRootLayout.tsx` baseado no original, **removendo** `FloatingCanvasButton` e `PostHogProvider` (operacionais), mantendo apenas os providers necessários para o site público, GA4 e fontes Geist
  - Duplicar `src/components/brand/Logo.tsx` para `apps/front-seo/src/components/brand/Logo.tsx`
  - Duplicar `src/components/providers/ThemeProvider.tsx` somente se necessário e não duplicar `PostHogProvider.tsx` no Front_SEO
  - Duplicar `src/lib/theme.ts` somente se usado pelo SEO; duplicar `src/lib/billing.ts` apenas se houver uso real, sem imports operacionais
  - Inicializar componentes `shadcn/ui` necessários em `apps/front-seo` via `npx shadcn init` (não importar de `apps/front`)
  - Verificar que nenhum arquivo em `apps/front-seo/src/` contém import de `apps/front` ou dependência operacional
  - _Requirements: 1.5, 2.1, 2.3, 11.1, 11.3_

- [ ] 2A. Duplicar assets públicos entre os projetos
  - Copiar integralmente `apps/front/public/` para `apps/front-seo/public/`
  - Preservar a cópia original no `apps/front/public/`, pois imagens de depoimentos e outros assets podem ser usadas pelo Canvas e pela landing
  - Gerar inventário de referências a assets públicos e validar que nenhum arquivo usado pelo SEO ou pelo Canvas está ausente
  - _Requirements: 2.3, 3.8_

- [ ] 3. Migrar rotas SEO de `apps/front` para `apps/front-seo`
  - Mover `src/app/(pt)/page.tsx` (landing page home) para `apps/front-seo/src/app/(pt)/page.tsx`
  - Mover `src/app/(pt)/curriculo-com-ia/` para `apps/front-seo/src/app/(pt)/curriculo-com-ia/`
  - Mover `src/app/(pt)/blog/` (hub + `[slug]/`) para `apps/front-seo/src/app/(pt)/blog/`
  - Mover `src/app/(pt)/ajuda/`, `privacidade/`, `termos/`, `reembolso/`, `precos/`, `modelos/` para `apps/front-seo/src/app/(pt)/`
  - Criar `apps/front-seo/src/app/(pt)/layout.tsx` com `metadataBase: new URL("https://applin.com.br")` e `robots: { index: true, follow: true }` como default
  - Mover `src/app/opengraph-image.tsx`, `sitemap.ts`, `robots.ts` para `apps/front-seo/src/app/`
  - Migrar apenas os componentes realmente usados pelas rotas SEO em `src/components/landing/`, `src/components/blog/`, `src/components/seo/` e `src/components/curriculos/`; componentes de edição, exportação, autenticação, checkout, geração e demais fluxos operacionais permanecem no Front_App
  - Mover `src/lib/seo/` para `apps/front-seo/src/lib/seo/`
  - Mover `src/content/` (blog posts) para `apps/front-seo/src/content/`
  - Mover `scripts/blog-sync.mjs` para `apps/front-seo/scripts/blog-sync.mjs` e adicionar script `"blog:sync"` no `package.json` do Front_SEO
  - Corrigir todos os imports internos nos arquivos migrados para usar o alias `@/` relativo ao `apps/front-seo/src/`
  - Garantir que CTAs possam apontar para `https://app.applin.com.br/canvas`, sem importar código ou estado operacional
  - Auditar cada página orgânica para garantir `robots: index, follow`, canonical, Open Graph, title único e description única
  - _Requirements: 1.3, 1.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

- [ ] 4. Remover rotas SEO de `apps/front` e configurar redirect raiz
  - Deletar `src/app/(pt)/page.tsx`, `src/app/(pt)/curriculo-com-ia/`, `src/app/(pt)/blog/`, `src/app/(pt)/ajuda/`, `src/app/(pt)/privacidade/`, `src/app/(pt)/termos/`, `src/app/(pt)/reembolso/`, `src/app/(pt)/precos/`, `src/app/(pt)/modelos/` de `apps/front`
  - Deletar `src/app/opengraph-image.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts` de `apps/front`
  - Deletar `src/components/landing/`, `src/components/blog/`, `src/components/seo/`, `src/components/curriculos/` de `apps/front`
  - Deletar `src/content/` e `scripts/blog-sync.mjs` de `apps/front`
  - Atualizar `apps/front/next.config.ts`: adicionar redirect `{ source: '/', destination: '/canvas', permanent: true }` (Next.js deve gerar HTTP 308) e configurar `output: "standalone"`
  - Atualizar `apps/front/src/app/(pt)/layout.tsx`: garantir que `metadataBase` permanece mas sem `sitemap`/`robots` públicos
  - Verificar que todas as rotas operacionais (`/canvas`, `/pedido/[orderId]`, `/feedback`, `/unsubscribe`, `/assistente`) têm `robots: { index: false, follow: true }` nos metadados das suas páginas
  - _Requirements: 1.1, 1.2, 1.4, 4.1, 4.2, 4.4, 4.5_

- [ ] 5. Checkpoint — Verificar builds de ambos os projetos
  - Executar `npm install && npm run build` em `apps/front` e confirmar que o build completa sem erros de TypeScript, ESLint ou módulos ausentes
  - Executar `npm install && npm run build` em `apps/front-seo` e confirmar que o build completa sem erros
  - Corrigir qualquer erro de import ou tipo antes de prosseguir
  - _Requirements: 2.4, 2.5, 10.1, 10.2_

- [ ] 6. Atualizar Dockerfile do `apps/front` para produção
  - Atualizar `apps/front/Dockerfile` para build multi-stage seguindo o padrão de `apps/api/Dockerfile`:
    - Stage `builder`: `FROM node:20-alpine`, `npm ci`, `npm run build` (com `output: standalone` já configurado no `next.config.ts`)
    - Stage `runner`: `FROM node:20-alpine`, criar usuário `nextjs` (UID 1001) / grupo `nodejs` (GID 1001), copiar `.next/standalone`, `.next/static` e `public`, definir `ENV PORT=3002 HOSTNAME=0.0.0.0 NODE_ENV=production`
    - `ARG NEXT_PUBLIC_API_URL=https://api.applin.com.br` no stage builder com `ENV` correspondente
    - `EXPOSE 3002`
    - `CMD ["node", "server.js"]` (standalone output)
  - Criar `apps/front/.dockerignore` excluindo: `node_modules`, `.next`, `*.env*`, `*.env.local`, `.git`, `README.md`, `*.test.*`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [ ] 7. Atualizar Docker Compose de produção (`infra/docker/docker-compose.yml`)
  - Adicionar serviço `applin-app` ao `infra/docker/docker-compose.yml`:
    ```yaml
    applin-app:
      image: genildodocker/applin-app:${APP_TAG:-latest}
      container_name: applin-app
      init: true
      restart: always
      expose:
        - "3002"
      ports:
        - "127.0.0.1:3002:3002"
      env_file:
        - .env
      depends_on:
        api:
          condition: service_healthy
      healthcheck:
        test:
          - CMD-SHELL
          - >
            node -e "const http=require('http');const req=http.request({host:'127.0.0.1',port:3002,path:'/',timeout:2000},res=>{if(res.statusCode===200||res.statusCode===308){process.exit(0);}process.exit(1);});req.on('error',()=>process.exit(1));req.end();"
        interval: 30s
        timeout: 5s
        retries: 5
        start_period: 30s
      mem_limit: 512m
      cpus: "0.5"
      stop_grace_period: 20s
      logging:
        driver: "json-file"
        options:
          max-size: "10m"
          max-file: "3"
      networks:
        - internal-net
    ```
  - Adicionar comentário no serviço `tunnel` indicando que o Cloudflare já está configurado: `app.applin.com.br → applin-app:3002` (CNAME ativo no Dashboard)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 8. Criar Docker Compose de desenvolvimento local (`docker-compose.yml` na raiz)
  - Criar `docker-compose.yml` na raiz do repositório com serviços:
    - `api`: build de `./apps/api`, porta `3000:3000`, volume `./apps/api/src:/app/src` para hot-reload, `env_file: apps/.env`
    - `front-app`: estágio dedicado de desenvolvimento (ou runtime Node equivalente), `command: npm run dev -- --port 3002`, porta `3002:3002`, volume `./apps/front/src:/app/src`, `env_file: apps/.env`; não executar `npm run build` antes do hot reload
  - Incluir comentário no arquivo indicando que este compose é apenas para desenvolvimento local (não usar em produção)
  - Validar o compose com `docker compose config` e confirmar que a falha de um serviço não impede os demais de permanecerem ativos
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 9. Criar pipeline `app-ci.yml` para o `apps/front`
  - Criar `.github/workflows/app-ci.yml` com:
    - Trigger em `push` e `pull_request` para branches `main` e `developer`, filtrando paths `apps/front/**` e `apps/api/**`
    - Job `lint-and-build`: checkout, Node.js 20, `npm ci`, `npm run lint`, `npm run build` em `working-directory: ./apps/front`
    - Job `push_to_registry`: `needs: lint-and-build`, executa apenas em `push` para `main` ou `developer`
      - Login no Docker Hub com os mesmos secrets usados por `api-ci.yml`: `DOCKER_USERNAME` / `DOCKER_PASSWORD`
      - Build e push da imagem `genildodocker/applin-app` com tags: `latest` (main) e `dev` (developer), mais tag `sha-${GITHUB_SHA::7}`
      - Contexto Docker: `./apps/front`, Dockerfile: `./apps/front/Dockerfile`
      - Cache GHA (`cache-from: type=gha`, `cache-to: type=gha,mode=max`)
      - `platforms: linux/amd64`
    - Job `deploy_to_vps`: `needs: push_to_registry`, executa apenas em `push` para `main`
      - SSH na VPS com secrets `VPS_HOST`, `VPS_USERNAME`, `VPS_SSH_KEY`
      - Script: `cd /opt/applin && docker compose pull applin-app && docker compose up -d --remove-orphans applin-app`
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [ ] 10. Atualizar pipeline `front-ci.yml` para o `apps/front-seo`
  - Atualizar `.github/workflows/front-ci.yml`:
    - Alterar paths de `apps/front/**` para `apps/front-seo/**`
    - Alterar `working-directory` de `./apps/front` para `./apps/front-seo`
    - Alterar `cache-dependency-path` para `./apps/front-seo/package-lock.json`
    - Manter o step `blog:sync --check` e o job de testes existente (agora no contexto de `apps/front-seo`)
    - Após o step `Build`, adicionar job de deploy na Vercel usando `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (apenas em push para `main`)
    - Garantir que lint precede build via `run:` sequencial dentro do job
  - _Requirements: 9.1, 9.2, 9.3_

- [ ] 10A. Atualizar CORS e documentação de origens
  - Atualizar `apps/api/.env.example` e a documentação operacional para incluir `https://applin.com.br` e `https://app.applin.com.br`, além de `http://localhost:3002` e demais origens locais necessárias
  - Não hardcodar origens de produção no código da API; usar `CORS_ORIGINS` como já ocorre em `apps/api/src/main.ts`
  - Validar preflight e requisições do Front_SEO e Front_App contra a API
  - Registrar que a configuração de hostname/tunnel do Cloudflare já foi concluída externamente e que o compose apenas deve apontar para `applin-app:3002`
  - _Requirements: 4.3, 12.1, 12.2, 12.3_

- [ ] 10B. Alinhar documentação de CI/CD e infraestrutura
  - Atualizar `docs/infraestrutura-e-operacoes.md` para refletir que `front-ci.yml` continuará existindo para o Front_SEO e que `app-ci.yml` será responsável pelo Front_App
  - Remover ou atualizar a orientação conflitante de não criar `front-ci.yml`
  - Documentar que a configuração do domínio/tunnel Cloudflare já está concluída externamente e não deve ser recriada pelo agente
  - _Requirements: 8.1, 9.1, 12.3_

- [ ] 11. Checkpoint final — Validação completa
  - Executar `npm run build` em `apps/front` e confirmar sucesso
  - Executar `npm run build` em `apps/front-seo` e confirmar sucesso
  - Construir imagem Docker do `apps/front` localmente e verificar que o container sobe na porta 3002
  - Verificar ausência de imports cross-project e dependências operacionais no SEO usando `rg`
  - Verificar que `apps/front` não contém arquivos de rotas SEO (`blog`, `curriculo-com-ia`, `page.tsx` na raiz de `(pt)/`)
  - Verificar que `apps/front-seo` não contém arquivos de rotas operacionais (`canvas`, `pedido`, `assistente`)
  - Verificar igualdade dos assets públicos com `diff -qr apps/front/public apps/front-seo/public`
  - Validar `robots`, canonical, Open Graph, title e description das páginas públicas e `noindex, follow` das rotas do app
  - Validar o redirect HTTP 308 de `/` para `/canvas` no Front_App
  - Validar o proxy da API, CORS, healthchecks, compose de desenvolvimento/produção e sintaxe dos workflows
  - Executar lint, testes e build nos dois projetos e confirmar que todos passam
  - _Requirements: 1.1, 1.3, 1.4, 1.5, 2.4, 2.5, 3.8, 4.3, 10.1, 10.2, 11.1, 11.2, 12.1, 12.3_

---

## Notes

- Tasks marcadas sem `*` são obrigatórias — o agente de implementação DEVE executá-las.
- Não há property-based tests nesta feature (refatoração estrutural / IaC).
- A ordem das tasks é importante: o scaffold (1-2) deve preceder a migração (3-4) e a limpeza (4), que deve preceder a infraestrutura (6-10).
- O checkpoint da task 5 é crítico — não prosseguir para infraestrutura se o build falhar.
- A variável `APP_TAG` no `docker-compose.yml` de produção deve ser adicionada ao `.env` da VPS (`APP_TAG=latest`).
- O Cloudflare já está configurado — CNAME `app.applin.com.br` apontando para o tunnel com rota para `applin-app:3002`. Nenhuma ação manual necessária no Dashboard.
