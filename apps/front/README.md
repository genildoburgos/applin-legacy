# Frontend Applin — Next.js (App Router)

Interface visual do Applin: funil transacional sem cadastro, suporte a PT/EN/ES, landing pages segmentadas por canal e canvas de edição de currículo com paywall.

---

## Fluxo Principal

```
/lp/* ou /curriculo-*  →  /canvas  →  Mercado Pago / Stripe  →  /pedido/[orderId]
 (aquisição/SEO)         (geração IA    (checkout)               (status + download)
                          + paywall)
```

1. **Landing Pages (`/lp/*`, `/curriculo-*`):** Cada canal tem sua variante de copy. UTMs propagados automaticamente para o `/canvas` via `useUtmParams`.
2. **Canvas (`/canvas`):** Formulário → geração IA → preview + score ATS → paywall → checkout. Estado persistido em `localStorage` por 24h.
3. **Checkout:** `POST /billing/public-checkout` com `billingRegion: 'BR'` (MP) ou `'US'` (Stripe), detectado por `useBillingRegion`.
4. **Pedido (`/pedido/[orderId]`):** Polling de `GET /billing/public-order/:orderId` até `status: APPROVED_CREDITED`. Exibe links de download PDF + DOCX.

---

## Inicialização

```bash
cd apps/front
cp .env.example .env   # configure NEXT_PUBLIC_API_URL
npm install
npm run dev            # http://localhost:3001
npm run build          # build de produção
npm run lint
npm run test           # vitest
```

---

## Regras Críticas para Desenvolvimento

| Regra | Detalhe |
|-------|---------|
| **Preços** | Nunca hardcode. Use `MICRO_SAAS_PRICE_LABEL` de `@/lib/billing` |
| **Gateway** | Detectado por `useBillingRegion`. Envie `billingRegion` no payload de checkout |
| **useSearchParams** | Todo componente que usa `useSearchParams` / `useUtmParams` DEVE estar em `<Suspense>` |
| **landingPages.ts** | Imutável — registro centralizado de todas as cópias de LP. Nunca altere durante features |
| **Tailwind dinâmico** | Nunca interpole classes (`md:grid-cols-${n}`). Use mapas com strings literais |
| **`'use client'`** | Necessário em qualquer componente com hooks, efeitos ou browser APIs |
| **Tipos** | Sem `any`. Defina interfaces em `src/types/` |
| **Imagens** | Use sempre `<Image />` do Next.js. `priority` apenas no hero fold |

---

## Estrutura de Pastas

Consulte [`estrutura.md`](estrutura.md) para o mapa completo de rotas e componentes.

---

## SEO, Metadata e Indexação

- Domínio canônico: `https://applin.com.br`. Não use `https://app.applin.com.br` em metadata pública.
- `src/app/layout.tsx` centraliza `metadataBase`.
- Home `/`, `/curriculo-com-ia`, rotas `/curriculo-*` e `/lp/template-gratis` são superfícies orgânicas indexáveis com canonical, title, description, Open Graph URL e robots próprios.
- `/canvas`, `/canvas/resultado`, `/pedido/*`, `/admin/*`, feedback, unsubscribe e fluxos com login, token, edição, pagamento ou obrigado são `noindex, follow`.
- LPs de campanha em `/lp/*` são `noindex, follow` e não recebem a seção de navegação SEO. Exceção: `/lp/template-gratis`.
- `src/app/sitemap.ts` inclui somente páginas públicas, canônicas e indexáveis, sem `lastModified` artificial com `new Date()`.
- `src/app/robots.ts` permite rastreamento público e declara `https://applin.com.br/sitemap.xml`.
- `src/components/seo/RelatedResumeGuides.tsx` centraliza os links internos entre guias de currículo usando `next/link`.
- `src/components/seo/StructuredData.tsx` centraliza JSON-LD sem ratings fictícios; ofertas usam `MICRO_SAAS_PRICE` e `MICRO_SAAS_PRICE_LABEL`.
- `src/app/opengraph-image.tsx` gera a imagem Open Graph padrão 1200x630 usada por Open Graph e Twitter `summary_large_image`.

Referência completa: [`docs/seo-tecnico.md`](../../docs/seo-tecnico.md).

---

## Internacionalização (i18n)

- Interface disponível em PT, EN e ES via **i18next**.
- Idioma do currículo gerado (campo `targetLanguage`) é independente do idioma da interface.
- Templates de e-mail também são renderizados no idioma da sessão do usuário.

---

## Analytics

Todos os eventos passam por `trackEvent()` em `src/lib/analytics.ts`, que dispara **GA4** e **PostHog** simultaneamente. Eventos mapeados:

- `visitou_landing` — acesso à home/LP
- `resume_generated` — currículo gerado com sucesso
- `checkout_started` — usuário abriu o checkout
- `purchase_completed` — pagamento confirmado

---

## Debug no Browser

```javascript
// Ativar logs detalhados de API no console (produção/staging)
localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();

// Desativar
localStorage.removeItem('APP_DEBUG'); window.location.reload();
```

---

## Documentação

- [`docs/arquitetura-e-produto.md`](../../docs/arquitetura-e-produto.md) — Canvas flow, endpoints, segurança
- [`docs/marketing-e-distribuicao.md`](../../docs/marketing-e-distribuicao.md) — LPs, UTMs, copywriting, analytics
- [`docs/seo-tecnico.md`](../../docs/seo-tecnico.md) — Canonicals, sitemap, robots, JSON-LD, Open Graph e links internos
- [`AGENTS.md`](AGENTS.md) — Instruções específicas do frontend para agentes de IA
- [`estrutura.md`](estrutura.md) — Mapa de rotas e componentes
