# Plano de Implementação: Front SEO Docker Deploy

## Visão Geral

Containerização e deploy Docker da aplicação `apps/front-seo` (Next.js 16) na VPS de produção. A implementação configura o output standalone, cria o Dockerfile multi-stage, evolui a pipeline CI/CD para build/push/deploy Docker, e adiciona o serviço `front` ao Docker Compose de produção.

## Tasks

- [ ] 1. Configurar Next.js standalone e dependências
  - [ ] 1.1 Modificar `apps/front-seo/next.config.ts` para adicionar `output: "standalone"`
    - Adicionar a propriedade `output: "standalone"` ao objeto `nextConfig` existente
    - Manter todas as configurações atuais (turbopack, images, redirects)
    - _Requirements: 1.1_

  - [ ] 1.2 Adicionar `sharp` como dependência de produção em `apps/front-seo/package.json`
    - Executar `npm install sharp` ou adicionar manualmente `"sharp": "^0.33.0"` em `dependencies`
    - _Requirements: 1.2_

- [ ] 2. Criar endpoint de health check
  - [ ] 2.1 Criar `apps/front-seo/src/app/api/health/route.ts`
    - Implementar handler GET que retorna JSON `{ status: "ok", timestamp: <ISO8601>, service: "front-seo" }` com status 200
    - Usar `NextResponse.json()` do Next.js App Router
    - Não deve depender de serviços externos (sem chamadas à API, banco, etc.)
    - _Requirements: 5.8, 6.1_

  - [ ]* 2.2 Escrever teste unitário para o endpoint de health check
    - Verificar que retorna status 200
    - Verificar que o body contém `status: "ok"`, `timestamp` válido e `service: "front-seo"`
    - _Requirements: 5.8_

- [ ] 3. Criar arquivos Docker
  - [ ] 3.1 Criar `apps/front-seo/.dockerignore`
    - Excluir: `node_modules`, `.next`, `out`, `.git`, `.github`, `.env`, `.env.*` (exceto `.env.example`), `coverage`, `__tests__`, `.vscode`, `.idea`, `*.md`, `Dockerfile`, `.dockerignore`, `docker-compose*.yml`
    - _Requirements: 1.3_

  - [ ] 3.2 Criar `apps/front-seo/Dockerfile` com build multi-stage
    - Stage `deps`: `node:20-alpine`, `npm ci` para instalar dependências
    - Stage `builder`: copiar `node_modules` de deps, copiar source, definir ARGs e ENVs para NEXT_PUBLIC_*, executar `npm run build`
    - Stage `runner`: `node:20-alpine`, criar usuário `nextjs` (UID 1001, grupo `nodejs`), copiar `public`, `.next/standalone`, `.next/static`, definir `NODE_ENV=production`, `HOSTNAME=0.0.0.0`, `PORT=3000`, expor porta 3000, CMD `node server.js`
    - Build Args (11 variáveis): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_MICRO_SAAS_PRICE`, `NEXT_PUBLIC_MICRO_SAAS_PRICE_USD`, `NEXT_PUBLIC_DEBUG_MODE`, `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL`, `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD`, `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL`, `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD`, `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL`, `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD`
    - NÃO incluir segredos da API, AWS, Mercado Pago, Stripe, SES ou Gemini na imagem
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

- [ ] 4. Checkpoint — Validar configuração local
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Evoluir pipeline CI/CD
  - [ ] 5.1 Criar `.github/workflows/front-seo-ci.yml` (pipeline dedicada, mesmo padrão da API)
    - Job `validate`: lint, test, build (working-directory ./apps/front-seo)
    - Triggers: push (main, developer), pull_request (main, developer), workflow_dispatch com input `deploy`
    - Paths filter: `apps/front-seo/**` e `.github/workflows/front-seo-ci.yml`
    - Job `push_to_registry`: depende de `validate`, condicional a push em `main` OU `developer`
    - Usar `docker/metadata-action` para derivar tags automaticamente (`latest` em main, `dev` em developer, `sha-*` sempre)
    - Usar `docker/build-push-action` com build-args para as 11 variáveis NEXT_PUBLIC_* de GitHub Secrets
    - Habilitar cache GHA (`cache-from: type=gha`, `cache-to: type=gha,mode=max`)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [ ] 5.2 Adicionar job `deploy_to_vps` ao pipeline
    - Condicional a push na branch `main` (automático) OU workflow_dispatch com `deploy == 'true'`
    - Depende de `push_to_registry`
    - Usar `appleboy/ssh-action` para conectar via SSH à VPS
    - Executar `cd /opt/applin && docker compose pull front && docker compose up -d --wait --wait-timeout 90 front`
    - Secrets: `VPS_HOST`, `VPS_USERNAME`, `VPS_SSH_KEY`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 6. Adicionar serviço front ao Docker Compose de produção
  - [ ] 6.1 Modificar `infra/docker/docker-compose.yml` para adicionar serviço `front`
    - Imagem: `genildodocker/applin-front-seo:${FRONT_TAG:-latest}`
    - Container name: `applin-front-seo`
    - `init: true`, `restart: unless-stopped`
    - Expose 3000, port mapping `127.0.0.1:3001:3000`
    - Environment: `API_BASE_URL=http://api:3000`
    - Health check via Node.js inline (HTTP GET `/api/health`, interval 30s, timeout 5s, retries 5, start_period 30s)
    - `mem_limit: 768m`, `cpus: "0.75"`, `stop_grace_period: 20s`
    - Logging: json-file, max-size 10m, max-file 3
    - Rede: `internal-net`
    - Nota: health check unhealthy NÃO causa restart automático — apenas marca status
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 5.12, 5.13, 6.1, 6.2_

- [ ] 7. Criar script de validação pós-deploy
  - [ ] 7.1 Criar `apps/front-seo/scripts/validate-deploy.sh`
    - Script bash que executa as verificações da checklist pós-deploy contra `http://127.0.0.1:3001`
    - Verificar: health check (200 + JSON), página principal (200), imagem otimizada (/_next/image), blog (200), sitemap.xml (200 + XML), robots.txt (200 + text/plain), canonical com `applin.com.br`, Open Graph tags, script GA
    - Verificar status do container: `docker inspect applin-front-seo --format='{{.State.Health.Status}}'`
    - Output colorido com ✓/✗ para cada verificação
    - Exit code 0 se todas passarem, 1 se alguma falhar
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9_

- [ ] 8. Checkpoint final — Validar integração completa
  - Ensure all tests pass, ask the user if questions arise.

## Notas

- Tasks marcadas com `*` são opcionais e podem ser ignoradas para um MVP mais rápido
- Cada task referencia requisitos específicos para rastreabilidade
- Checkpoints garantem validação incremental
- A pipeline é criada como arquivo novo (`front-seo-ci.yml`) seguindo exatamente o padrão da `api-ci.yml`
- A promoção de tags segue o padrão da API: build em ambas branches (developer→dev, main→latest) via `docker/metadata-action` — sem retag entre branches
- O serviço `front` no Compose segue o mesmo padrão dos serviços `applin-app` e `api` existentes
- Container unhealthy NÃO reinicia automaticamente — o restart ocorre apenas por crash do processo ou OOM kill
- Deploy usa `--wait --wait-timeout 90` para garantir que o container está healthy antes de considerar sucesso
- O workflow `front-ci.yml` existente (que publica na Vercel) pode ser mantido ou removido separadamente — esta spec não o modifica

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1", "3.1"] },
    { "id": 1, "tasks": ["2.2", "3.2"] },
    { "id": 2, "tasks": ["5.1", "6.1"] },
    { "id": 3, "tasks": ["5.2"] },
    { "id": 4, "tasks": ["7.1"] }
  ]
}
```
