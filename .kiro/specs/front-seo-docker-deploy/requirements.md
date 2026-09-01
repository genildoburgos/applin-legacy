# Requirements Document

## Introduction

Este documento especifica os requisitos para containerização e deploy Docker da aplicação `apps/front-seo` (Next.js 16) na VPS de produção. O objetivo é preparar a infraestrutura completa — Dockerfile, pipeline CI/CD, e serviço Docker Compose — mantendo o Vercel como deploy primário até validação completa. A imagem Docker é construída com `output: "standalone"`, publicada no Docker Hub (`genildodocker/applin-front-seo`), e servida na VPS via Cloudflare Tunnel na rota `applin.com.br → http://front:3000`. Não há ambiente de preview; o fluxo é único: `developer` → `main` → VPS.

## Glossary

- **Pipeline**: Workflow do GitHub Actions que executa validação, build Docker e deploy.
- **Front_SEO**: Aplicação Next.js 16 localizada em `apps/front-seo`.
- **Imagem_Docker**: Imagem de container construída a partir do Dockerfile do Front_SEO, publicada no Docker Hub.
- **Docker_Hub**: Registry de imagens Docker no repositório `genildodocker/applin-front-seo`.
- **Compose_Produção**: Arquivo `infra/docker/docker-compose.yml` que orquestra os serviços na VPS.
- **Serviço_Front**: Serviço Docker do Front_SEO definido no Compose_Produção com nome de serviço `front` e `container_name: applin-front-seo`.
- **VPS**: Servidor virtual com 2 vCPU, 4 GB RAM, 2 GB swap em `/opt/applin`.
- **Cloudflare_Tunnel**: Túnel Cloudflare que roteia `applin.com.br` para `http://front:3000` na rede interna.
- **Build_Arg**: Argumento passado ao Docker build via `--build-arg` para injetar variáveis `NEXT_PUBLIC_*`.
- **Tag_Dev**: Tag `dev` aplicada à imagem Docker construída na branch `developer`.
- **Tag_Latest**: Tag `latest` aplicada à imagem Docker construída na branch `main`.
- **Tag_SHA**: Tag `sha-<7 chars>` aplicada a cada build para rastreabilidade.
- **Standalone_Output**: Modo de saída do Next.js que gera um servidor Node.js independente em `.next/standalone`.
- **Sharp**: Biblioteca nativa de processamento de imagens requerida pelo Next.js para otimização em produção.
- **Deploy_Flag**: Variável de ambiente ou input do workflow que habilita ou desabilita o deploy SSH na VPS.

## Requirements

### Requisito 1 — Configuração Standalone do Next.js

**User Story:** Como desenvolvedor, quero que o Front_SEO seja configurado para output standalone, para que a imagem Docker contenha apenas os arquivos necessários para execução.

#### Critérios de Aceite

1. THE Front_SEO SHALL incluir a propriedade `output: "standalone"` no arquivo `next.config.ts`.
2. THE Front_SEO SHALL declarar `sharp` como dependência de produção no `package.json`.
3. THE Front_SEO SHALL possuir um arquivo `.dockerignore` que exclua `node_modules`, `.git`, `.github`, `coverage`, arquivos `.env`, e artefatos temporários.

---

### Requisito 2 — Dockerfile Multi-Stage

**User Story:** Como desenvolvedor, quero um Dockerfile otimizado para o Front_SEO, para que a imagem de produção seja segura, leve e reproduzível.

#### Critérios de Aceite

1. THE Imagem_Docker SHALL utilizar `node:20-alpine` como imagem base em todas as stages.
2. THE Imagem_Docker SHALL utilizar um build multi-stage com pelo menos duas stages: uma para build e outra para execução.
3. THE Imagem_Docker SHALL aceitar as seguintes variáveis como Build_Args: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_MICRO_SAAS_PRICE`, `NEXT_PUBLIC_MICRO_SAAS_PRICE_USD`, `NEXT_PUBLIC_DEBUG_MODE`, `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL`, `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD`, `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL`, `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD`, `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL`, `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD`.
4. THE Imagem_Docker SHALL fixar as variáveis NEXT_PUBLIC_* na imagem durante o build, tornando-as disponíveis no código client-side sem necessidade de injeção em runtime.
5. THE Imagem_Docker SHALL copiar o diretório `public` completo para a imagem final.
6. THE Imagem_Docker SHALL copiar o diretório `.next/static` para a imagem final em `.next/static`.
7. THE Imagem_Docker SHALL copiar o output standalone (`.next/standalone`) para a imagem final.
8. THE Imagem_Docker SHALL executar o processo Node.js com um usuário não-root (UID 1001, grupo `nodejs`).
9. THE Imagem_Docker SHALL expor a porta 3000.
10. THE Imagem_Docker SHALL definir `NODE_ENV=production` e `HOSTNAME=0.0.0.0` como variáveis de ambiente padrão.
11. THE Imagem_Docker SHALL utilizar `node server.js` como comando de inicialização (server.js gerado pelo standalone output).
12. THE Imagem_Docker SHALL NÃO incluir segredos da API, AWS, Mercado Pago, Stripe, SES ou Gemini.
13. THE Imagem_Docker SHALL definir a variável de ambiente runtime `API_BASE_URL=http://api:3000` para chamadas server-side internas à API.

---

### Requisito 3 — Pipeline CI/CD — Build e Push Docker

**User Story:** Como desenvolvedor, quero que a pipeline construa e publique a imagem Docker automaticamente em push para `main` e `developer`, para manter o registry atualizado sem intervenção manual.

#### Critérios de Aceite

1. WHEN um push ocorrer na branch `developer` com alterações em `apps/front-seo/**`, THE Pipeline SHALL construir a Imagem_Docker e publicá-la no Docker_Hub com as tags `dev` e `sha-<commit_sha_7_chars>`.
2. WHEN um push ocorrer na branch `main` com alterações em `apps/front-seo/**`, THE Pipeline SHALL construir a Imagem_Docker e publicá-la no Docker_Hub com as tags `latest` e `sha-<commit_sha_7_chars>`.
3. THE Pipeline SHALL utilizar `docker/metadata-action` para derivar as tags automaticamente a partir da branch e SHA, conforme o padrão já usado pela API.
4. WHEN um pull request for aberto ou atualizado, THE Pipeline SHALL executar apenas o job de validação (lint, test, build) sem construir a Imagem_Docker.
5. THE Pipeline SHALL injetar todas as variáveis NEXT_PUBLIC_* como Build_Args obtidos de GitHub Secrets durante o build Docker.
6. THE Pipeline SHALL utilizar cache de layers Docker (GitHub Actions cache) para acelerar builds subsequentes.
7. THE Pipeline SHALL falhar e interromper a execução caso o job de validação (lint, test, build) não passe com sucesso antes do build Docker.

---

### Requisito 4 — Pipeline CI/CD — Deploy SSH na VPS

**User Story:** Como desenvolvedor, quero que a pipeline tenha capacidade de deploy automático via SSH, para atualizar o serviço na VPS após publicação da imagem, com possibilidade de desativar via flag.

#### Critérios de Aceite

1. THE Pipeline SHALL incluir um job de deploy que conecte via SSH à VPS e execute pull e restart do Serviço_Front.
2. THE Pipeline SHALL executar o job de deploy apenas em push na branch `main` (produção), seguindo o mesmo padrão da API.
3. THE Pipeline SHALL aceitar um Deploy_Flag (input do workflow_dispatch com valor padrão `false`) que controle a execução do job de deploy para execuções manuais.
4. WHILE o Deploy_Flag estiver com valor `false` e o trigger for `workflow_dispatch`, THE Pipeline SHALL ignorar o job de deploy sem falhar o workflow.
5. WHEN o Deploy_Flag estiver com valor `true` OU o push ocorrer na branch `main`, THE Pipeline SHALL executar na VPS os comandos: `docker compose pull front` seguido de `docker compose up -d --wait --wait-timeout 90 front`.
6. THE Pipeline SHALL utilizar o diretório `/opt/applin` como working directory dos comandos SSH na VPS.
7. THE Pipeline SHALL armazenar a chave SSH, host e usuário como GitHub Secrets (`VPS_SSH_KEY`, `VPS_HOST`, `VPS_USER`).

---

### Requisito 5 — Serviço Docker Compose de Produção

**User Story:** Como operador de infraestrutura, quero o serviço `front` definido no Compose_Produção, para que a aplicação rode na VPS integrada à rede interna e ao Cloudflare Tunnel.

#### Critérios de Aceite

1. THE Compose_Produção SHALL definir um serviço chamado `front` com imagem `genildodocker/applin-front-seo:${FRONT_TAG:-latest}`.
2. THE Serviço_Front SHALL utilizar `container_name: applin-front-seo`.
3. THE Serviço_Front SHALL expor a porta 3000 internamente na rede `internal-net`.
4. THE Serviço_Front SHALL mapear opcionalmente a porta `127.0.0.1:3001:3000` para diagnósticos locais.
5. THE Serviço_Front SHALL definir limite de memória de 768 MB (`mem_limit: 768m`).
6. THE Serviço_Front SHALL definir limite de CPU de 0.75 (`cpus: "0.75"`).
7. THE Serviço_Front SHALL utilizar a política de restart `unless-stopped`.
8. THE Serviço_Front SHALL configurar log rotation com driver `json-file`, tamanho máximo de 10 MB e máximo de 3 arquivos.
9. THE Serviço_Front SHALL incluir um health check que valide resposta HTTP na porta 3000 com intervalo de 30 segundos, timeout de 5 segundos, 5 retries e start_period de 30 segundos.
10. THE Serviço_Front SHALL estar conectado à rede `internal-net` para ser acessível pelo Cloudflare_Tunnel via `http://front:3000`.
11. THE Serviço_Front SHALL utilizar `init: true` para gerenciamento correto de processos.
12. THE Serviço_Front SHALL definir `stop_grace_period: 20s` para shutdown graceful.
13. THE Serviço_Front SHALL definir a variável de ambiente `API_BASE_URL=http://api:3000` para comunicação server-side com a API.

---

### Requisito 6 — Compatibilidade com Cloudflare Tunnel

**User Story:** Como operador de infraestrutura, quero que o Serviço_Front seja compatível com a configuração existente do Cloudflare Tunnel, para que o domínio `applin.com.br` funcione sem alterações no túnel.

#### Critérios de Aceite

1. THE Serviço_Front SHALL responder a requisições HTTP na porta 3000 com hostname `0.0.0.0`.
2. THE Serviço_Front SHALL utilizar o nome de serviço `front` no Compose para resolução DNS na rede Docker `internal-net` (o Cloudflare Tunnel resolve pelo nome de serviço, não pelo container_name).
3. WHEN o Cloudflare_Tunnel encaminhar requisições para `http://front:3000`, THE Serviço_Front SHALL responder com o conteúdo da aplicação Next.js.

---

### Requisito 7 — Validações Pós-Deploy

**User Story:** Como desenvolvedor, quero uma lista verificável de validações pós-deploy, para garantir que a aplicação Docker funcione corretamente antes de trocar o DNS do Vercel.

#### Critérios de Aceite

1. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL servir imagens otimizadas (resposta HTTP 200 para assets em `/_next/image`).
2. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL servir páginas do blog com resposta HTTP 200.
3. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL servir `sitemap.xml` com resposta HTTP 200 e Content-Type XML.
4. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL servir `robots.txt` com resposta HTTP 200 e Content-Type text/plain.
5. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL incluir tags canonical com domínio `https://applin.com.br` em todas as páginas SEO.
6. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL incluir tags Open Graph (og:title, og:description, og:image) nas páginas de conteúdo.
7. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL manter redirecionamentos configurados funcionando corretamente.
8. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL carregar scripts de analytics (Google Analytics) quando `NEXT_PUBLIC_GA_MEASUREMENT_ID` estiver configurado.
9. WHEN o Serviço_Front estiver rodando, THE Front_SEO SHALL manter links para `app.applin.com.br` funcionais e com target correto.

---

### Requisito 8 — Estratégia de Ativação e Rollback

**User Story:** Como operador de infraestrutura, quero uma estratégia clara de ativação do domínio e rollback, para migrar do Vercel com segurança e reversibilidade.

#### Critérios de Aceite

1. WHILE o Vercel for o deploy primário, THE Compose_Produção SHALL manter o Serviço_Front rodando em paralelo acessível apenas via porta local `127.0.0.1:3001` para testes.
2. WHEN a decisão de ativar o domínio for tomada, THE operador SHALL alterar a configuração do Cloudflare_Tunnel para apontar `applin.com.br` de Vercel para `http://front:3000`.
3. IF uma falha crítica for detectada após ativação do domínio, THEN THE operador SHALL reverter a configuração do Cloudflare_Tunnel para apontar `applin.com.br` de volta ao Vercel em menos de 5 minutos.
4. THE Compose_Produção SHALL suportar rollback de imagem via alteração da variável `FRONT_TAG` para uma Tag_SHA anterior seguido de `docker compose up -d front`.

---

### Requisito 9 — Arquivos a Criar ou Modificar

**User Story:** Como desenvolvedor, quero uma lista objetiva de arquivos impactados, para planejar a implementação de forma organizada.

#### Critérios de Aceite

1. THE implementação SHALL criar o arquivo `apps/front-seo/Dockerfile`.
2. THE implementação SHALL criar o arquivo `apps/front-seo/.dockerignore`.
3. THE implementação SHALL modificar `apps/front-seo/next.config.ts` para adicionar `output: "standalone"`.
4. THE implementação SHALL modificar `apps/front-seo/package.json` para adicionar `sharp` como dependência de produção.
5. THE implementação SHALL criar `.github/workflows/front-seo-ci.yml` com jobs de validação, build Docker, push e deploy SSH (pipeline dedicada, mesmo padrão da API).
6. THE implementação SHALL modificar `infra/docker/docker-compose.yml` para adicionar o Serviço_Front.

---

### Requisito 10 — Limites de Recursos e Monitoramento

**User Story:** Como operador de infraestrutura, quero que o Serviço_Front respeite limites de recursos compatíveis com a VPS, para evitar impacto nos demais serviços.

#### Critérios de Aceite

1. THE Serviço_Front SHALL consumir no máximo 768 MB de memória em operação normal.
2. THE Serviço_Front SHALL consumir no máximo 0.75 CPUs em operação normal.
3. WHEN o consumo de memória do Serviço_Front exceder 768 MB, THE Docker SHALL encerrar o container via OOM killer. O container NÃO será reiniciado automaticamente pelo health check — o restart depende exclusivamente da política `restart: unless-stopped` do Docker daemon, e somente após o container ter sido encerrado (não apenas marcado como unhealthy).
4. IF o health check falhar 5 vezes consecutivas, THEN THE Docker SHALL marcar o container como `unhealthy`, porém NÃO irá reiniciá-lo automaticamente. Um container unhealthy requer intervenção manual ou uma ferramenta externa de monitoramento.
5. THE Serviço_Front SHALL produzir logs estruturados acessíveis via `docker logs applin-front-seo` para monitoramento operacional.
