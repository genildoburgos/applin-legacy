# Frontend Developer Instructions — CLAUDE.md

> Para instruções completas de agente, consulte [`AGENTS.md`](AGENTS.md) nesta pasta.
> Para arquitetura geral do sistema, consulte [`AGENTS.md`](../../AGENTS.md) na raiz do monorepo.

## Comandos de Desenvolvimento

```bash
npm run dev      # servidor local (http://localhost:3001)
npm run build    # build de produção
npm run start    # serve o build de produção
npm run lint     # ESLint / Next lint
npm run test     # Vitest
```

## Stack

- **Framework:** Next.js (App Router)
- **Linguagem:** TypeScript + React
- **Estado global:** Zustand (`src/store/`)
- **Estilo:** Tailwind CSS, Framer Motion (animações), Shadcn/UI (componentes base)
- **HTTP:** Axios (`src/lib/api.ts`)
- **i18n:** i18next (PT/EN/ES)
- **Analytics:** `src/lib/analytics.ts` — centraliza GA4 + PostHog via `trackEvent()`

## Princípios de Código

- Sem `any` — sempre defina interfaces e tipos explícitos em `src/types/`.
- Componentes pequenos e focados. Separe lógica de negócio da UI.
- Use `"use client"` apenas quando necessário (hooks de estado, efeitos, browser APIs).
- Estilos via Tailwind CSS. Sem inline styles ou CSS ad-hoc.
- Framer Motion com `whileInView` para animações de entrada.
- `<Image />` do Next.js para todas as imagens. `priority` apenas no hero.

## Arquitetura Micro-SaaS

O Applin usa um modelo **transacional de pagamento único por uso** — sem planos, sem assinatura.

- **`/canvas`:** Página central de conversão.
  - Coluna esquerda: `GuidedHeroForm` (email, currículo, vaga).
  - Coluna direita: `ResumePreviewCanvas` (preview HTML + score ATS).
  - Estado persistido em `localStorage` por 24h (`applin_canvas_resume_state`).
- **Checkout:** `useBillingRegion` detecta `BR` (Mercado Pago) ou `US` (Stripe). Envia `billingRegion` no payload de `POST /billing/public-checkout`.
- **`/pedido/[orderId]`:** Polling de status. Exibe download links quando `APPROVED_CREDITED`.
- **Preços:** Use `MICRO_SAAS_PRICE_LABEL` de `@/lib/billing`. Nunca hardcode.
- **UTMs:** `useUtmParams` lê da URL e propaga para o canvas. Sempre em `<Suspense>`.
- **`landingPages.ts`:** Imutável. É o registry de todas as cópias de LP.

## Debug no Browser

```javascript
localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();   // ativar
localStorage.removeItem('APP_DEBUG'); window.location.reload();         // desativar
```
