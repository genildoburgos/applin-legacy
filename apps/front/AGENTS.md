# Frontend Agent Instructions — apps/front

## Stack e Convenções

- **Framework:** Next.js (App Router) com TypeScript e Tailwind CSS.
- **Estado global:** Zustand. **Estado de formulário:** React state local.
- **HTTP:** Axios via serviços em `src/services/`.
- **UI base:** Shadcn/UI (`src/components/ui/`). Não instale bibliotecas de UI alternativas.
- **Animações:** Framer Motion com `whileInView` para animações de entrada (padrão do projeto).
- **Imagens:** Sempre use `<Image />` do Next.js (`priority` apenas no hero fold).
- **i18n:** i18next. Textos de interface traduzidos em PT/EN/ES. Consulte `src/i18n/`.

## Regras Críticas

1. **Preços:** NUNCA hardcode valores monetários. Use `MICRO_SAAS_PRICE_LABEL` importado de `@/lib/billing`.
2. **Gateway de pagamento:** O hook `useBillingRegion` detecta se o usuário é BR ou internacional e o resultado deve ser enviado como `billingRegion` no payload de `POST /billing/public-checkout`.
3. **useSearchParams / useUtmParams:** Todo componente que use esses hooks DEVE estar dentro de um `<Suspense>` boundary para não quebrar o Static Generation do Next.js.
4. **landingPages.ts é imutável:** Nunca altere o arquivo `src/config/landingPages.ts` durante implementações de feature. Ele é o registro de cópia de marketing e tem snapshot de teste.
5. **Sem `any`:** Defina sempre interfaces/tipos. O projeto usa TypeScript estrito.
6. **Classes Tailwind dinâmicas:** Nunca interpole valores em classes Tailwind (ex: `md:grid-cols-${n}`). Use `gridColsMap` com strings literais.
7. **`'use client'`:** Todo componente que usa hooks de estado, efeitos ou contexto do browser precisa da diretiva. Server Components são o padrão.

## Estrutura de Rotas

Consulte `estrutura.md` nesta pasta para o mapa completo de rotas e componentes.

## Comunicação com a API

- Base URL configurada em `.env` (`NEXT_PUBLIC_API_URL`).
- Debug de requisições em produção: `localStorage.setItem('APP_DEBUG', 'true'); location.reload()`.
- O frontend nunca expõe o `publicEditToken` em URLs públicas — ele é enviado apenas via header `x-resume-edit-token`.

## Canvas Flow

O componente `CanvasFlow.tsx` é o orquestrador central. Ele gerencia:
- Estado do formulário de entrada
- Chamada a `POST /resumes/public/generate`
- Persistência do estado em `localStorage` (24h TTL, chave `applin_canvas_resume_state`)
- Preview do currículo via `ResumePreviewCanvas`
- Fluxo de checkout (MP ou Stripe, dependendo da região)
- Banner de pedido pendente (`applin_pending_order_id`)
- Recuperação de sessão via `?resumeId=X&token=Y` (links dos e-mails de recovery)
