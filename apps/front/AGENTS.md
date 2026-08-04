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
8. **SEO público:** Use sempre `https://applin.com.br` como domínio canônico. Nunca use `https://app.applin.com.br` em metadata pública.

## Estrutura de Rotas

Consulte `estrutura.md` nesta pasta para o mapa completo de rotas e componentes.

## SEO, Metadata e Indexação

- `metadataBase` fica somente no root layout (`src/app/layout.tsx`) como `new URL("https://applin.com.br")`.
- Páginas orgânicas devem declarar title, description, canonical, Open Graph URL e `robots: { index: true, follow: true }` próprios.
- Home `/` usa canonical `/` e title `Applin | Currículo com IA e Score ATS Grátis`.
- `/curriculo-com-ia` usa canonical `/curriculo-com-ia` e title `Currículo com IA para Cada Vaga | Otimização ATS | Applin`.
- Rotas `/curriculo-*` e `/lp/template-gratis` são indexáveis quando possuem conteúdo único e canonical próprio.
- Rotas operacionais (`/canvas`, `/canvas/resultado`, `/pedido/*`, `/admin/*`, feedback, unsubscribe, login/cadastro/senha/token/retorno de pagamento/obrigado) devem ser `noindex, follow`.
- LPs de campanha (`/lp/google`, `/lp/facebook`, `/lp/instagram`, `/lp/linkedin`, `/lp/whatsapp`, `/lp/reddit`, `/lp/junior`, `/lp/estagio`, `/lp/gupy`, `/lp/tech`, `/lp/ingles`, `/lp/primeiro-emprego`, `/lp/transicao`, `/lp/template-gratis-obrigado`) devem ser `noindex, follow` e manter estratégia anti-fuga.
- `src/app/sitemap.ts` lista apenas páginas públicas, canônicas e indexáveis; não use `new Date()` como `lastModified` artificial.
- `src/app/robots.ts` permite rastreamento público e aponta para `https://applin.com.br/sitemap.xml`. Não bloqueie páginas que precisam ser rastreadas para que o `noindex` seja processado.
- `src/components/seo/RelatedResumeGuides.tsx` centraliza links internos com `next/link`; home lista todos os guias, páginas de nicho mostram 3 a 5 relacionados e nunca linkam para si mesmas. Não inserir em `/lp/*` de tráfego pago.
- `src/components/seo/StructuredData.tsx` centraliza JSON-LD. Não use `aggregateRating` sem avaliações públicas verificáveis; preço de `Offer` vem de `MICRO_SAAS_PRICE`/`MICRO_SAAS_PRICE_LABEL`.
- `src/app/opengraph-image.tsx` gera a imagem padrão 1200x630. Configure Open Graph e Twitter `summary_large_image` com largura, altura e alt descritivo.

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

## Padrão Visual — Evitar Código com "Cara de IA"

O frontend deve parecer feito por um dev senior, não gerado por modelo de linguagem. Antes de criar ou alterar qualquer componente, verifique:

**Proibido:**
- Badges decorativos ("✓ Conteúdo revisado", "✨ AI Optimizer", "DESTAQUE EDITORIAL") — informação vazia.
- Gradientes, sparkles ou animações rainbow em componentes de conteúdo (blog, docs). Reservar para CTAs de landing pages.
- SVGs inline quando `lucide-react` já tem o ícone. Importar da lib.
- Componentes órfãos que não são importados em lugar nenhum. Deletar imediatamente.
- Labels uppercase (`RESPOSTA RÁPIDA`, `NESTE ARTIGO`) que não adicionam informação real.
- Duplicar social links no header do artigo — eles já existem no footer e no share bar.
- Criar mais de 1 variante de CTA (banner, guide, template) com "sistema de posição" configurável quando 1 CTA simples resolve.

**Obrigatório:**
- Componente novo = deve ser importado em algum lugar. Se não for, não crie.
- CTA de blog = texto direto ("Analisar currículo"), não frase publicitária ("Experimente grátis a ferramenta de otimização com IA").
- Artigo destaque no hub = comunicado por posição e tamanho, não por label textual.
- Subtítulo do artigo = parágrafo natural, não box estilizado com borda e label.
- Referência de qualidade: blogs da Linear, Notion, Stripe, Intercom.
