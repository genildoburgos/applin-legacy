# Estrutura do Projeto — Frontend (apps/front)

> **Nota:** Este arquivo é uma referência de alto nível. A estrutura real pode conter subpastas adicionais.
> Última atualização: reflete o estado atual do projeto Micro-SaaS.

```
apps/front/src/
├── app/                          # Next.js App Router (rotas e páginas)
│   ├── admin/                    # Painel administrativo (protegido por JWT)
│   ├── ajuda/                    # Central de ajuda
│   ├── api/                      # Route handlers Next.js (ex: unsubscribe)
│   ├── canvas/                   # Editor de currículo — página principal de conversão
│   ├── curriculo-ats-gupy/       # LP canônica SEO — nicho Gupy/Kenoby
│   ├── curriculo-com-ia/         # LP canônica SEO — principal orgânico
│   ├── curriculo-em-ingles/      # LP canônica SEO — currículo em inglês
│   ├── curriculo-para-estagio/   # LP canônica SEO — nicho estágio
│   ├── curriculo-primeiro-emprego/  # LP canônica SEO — primeiro emprego
│   ├── curriculo-programador-junior/# LP canônica SEO — dev júnior
│   ├── curriculo-transicao-de-carreira/ # LP canônica SEO — transição
│   ├── feedback/                 # Página de feedback pós-venda (links dos e-mails)
│   ├── lp/                       # Landing pages de tráfego pago (uma pasta por variante)
│   │   ├── instagram/
│   │   ├── whatsapp/
│   │   ├── google/
│   │   ├── facebook/
│   │   ├── reddit/
│   │   ├── linkedin/
│   │   ├── estagio/
│   │   ├── junior/
│   │   ├── gupy/
│   │   ├── tech/
│   │   ├── transicao/
│   │   ├── ingles/
│   │   ├── template-gratis/
│   │   └── template-gratis-obrigado/
│   ├── modelos/                  # Galeria de templates de currículo
│   ├── pedido/[orderId]/         # Página de status do pedido (polling)
│   ├── precos/                   # Página de preços
│   ├── privacidade/              # Política de privacidade
│   ├── reembolso/                # Política de reembolso
│   ├── termos/                   # Termos de uso
│   ├── unsubscribe/              # Descadastro de e-mails (RFC 8058)
│   ├── globals.css
│   ├── layout.tsx                # Root layout (PostHog, GA4, i18n)
│   └── page.tsx                  # Home (/)
│
├── components/
│   ├── canvas/                   # CanvasFlow, GuidedHeroForm, ResumePreviewCanvas, EditResumeModal
│   ├── landing/                  # LpPageClient, LandingPageClient, seções da LP principal
│   ├── layout/                   # RootHeader, LpMinimalHeader, Footer
│   ├── admin/                    # Componentes do painel administrativo
│   └── ui/                       # Componentes Shadcn/UI (button, input, dialog, etc.)
│
├── config/
│   └── landingPages.ts           # Registry imutável de todas as variantes de LP
│
├── hooks/
│   ├── useUtmParams.ts           # Lê e propaga UTMs da URL
│   ├── useBillingRegion.ts       # Detecta BR vs US para selecionar gateway de pagamento
│   └── ...
│
├── i18n/                         # Configuração i18next + arquivos de tradução (pt/en/es)
│
├── lib/
│   ├── analytics.ts              # trackEvent() — centraliza GA4 + PostHog
│   ├── billing.ts                # MICRO_SAAS_PRICE, MICRO_SAAS_PRICE_LABEL
│   └── utils.ts
│
├── services/
│   ├── resume.service.ts         # Chamadas à API de currículos
│   ├── billing.service.ts        # Chamadas à API de billing
│   └── ...
│
├── store/                        # Zustand stores (estado global)
│
├── test/                         # Testes (Vitest)
│
└── types/                        # Interfaces e tipos TypeScript globais
```

## Pontos-Chave da Arquitetura Frontend

- **Preços:** Nunca hardcode. Use `MICRO_SAAS_PRICE_LABEL` de `@/lib/billing`.
- **Gateway de pagamento:** Detectado automaticamente pelo hook `useBillingRegion` (timezone/lang). Envia `billingRegion: 'BR'` ou `'US'` no payload de checkout.
- **UTMs:** Propagados da LP para o canvas via `useUtmParams` + `sessionStorage`. Sempre encapsule `HeaderCTA` em `<Suspense>`.
- **Canvas state:** Persistido em `localStorage` por 24h (`applin_canvas_resume_state`). Restaura sessão em refresh, redirect MP/Stripe, e links de recovery por e-mail.
- **LPs de canal:** Todas importam `LpPageClient` com a prop `variant`. O arquivo `landingPages.ts` é imutável — alterações de copy devem ser feitas lá.
- **i18n:** Interface em PT/EN/ES via i18next. Idioma do currículo gerado é independente do idioma da interface.
- **Analytics:** Todos os eventos passam por `trackEvent()` em `lib/analytics.ts`, que dispara GA4 (`window.gtag`) e PostHog simultaneamente.
