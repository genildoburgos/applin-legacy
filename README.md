# Applin

Aplicativo Next.js do Applin, focado em conteúdo editorial sobre currículos e no fluxo transacional de serviços de currículo.

## Estrutura

Este repositório contém somente o aplicativo web:

```text
applin/
├── src/              # App Router, componentes, conteúdo e integrações
├── public/           # Imagens e arquivos públicos
├── scripts/          # Sincronização e validações editoriais
├── docs/             # Documentação do frontend e matriz de URLs
├── Dockerfile
├── package.json
└── .github/workflows/ # CI, build e deploy do frontend
```

A API de geração, pagamentos e entrega foi extraída para outro repositório/serviço. O frontend continua consumindo essa API através de `NEXT_PUBLIC_API_URL`.

## Desenvolvimento local

Requisitos: Node.js 20.18.1 ou compatível com `>=20.9.0`.

```bash
cp .env.example .env.local
npm ci
npm run dev
```

O aplicativo fica disponível em `http://localhost:3000`.

Configure `NEXT_PUBLIC_API_URL` no `.env.local` para apontar para a API externa. O fluxo de serviços usa essa URL para gerar currículos, criar checkout e consultar pedidos.

## Validações

```bash
npm run lint
npm test
npm run validate:redirects
npm run validate:links
npm run build
```

O build também executa automaticamente a validação dos destinos de redirect.

## Deploy

O workflow [`front-seo-ci.yml`](.github/workflows/front-seo-ci.yml) instala as dependências, valida o conteúdo, executa lint/testes/build, publica a imagem Docker e, quando configurado, atualiza o serviço frontend na infraestrutura compartilhada.

Variáveis usadas no build Docker incluem:

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- preços `NEXT_PUBLIC_SERVICE_*_PRICE_BRL`
- `NEXT_PUBLIC_DEBUG_MODE`

## SEO

As rotas públicas, redirects, sitemap, robots, metadata e conteúdo editorial estão implementados em `src/`. A estratégia está descrita em [`docs/seo-tecnico.md`](docs/seo-tecnico.md).

O endpoint `/api/health` é uma rota interna do próprio Next.js para health check do frontend; ele não representa a API de negócio extraída.
