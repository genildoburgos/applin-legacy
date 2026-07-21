# SEO Tecnico — Applin

Use [`docs/seo-tecnico.md`](../docs/seo-tecnico.md) como referencia operacional antes de alterar metadata, sitemap, robots, JSON-LD, Open Graph ou links internos SEO.

Resumo obrigatorio:

- dominio canonico publico: `https://applin.com.br`;
- nunca usar `https://app.applin.com.br` em metadata publica;
- `metadataBase` centralizado em `apps/front/src/app/layout.tsx`;
- paginas organicas precisam de title, description, canonical, Open Graph URL e `robots: { index: true, follow: true }`;
- `/canvas`, `/pedido/*`, `/admin/*`, fluxos com token/ID/login e paginas de obrigado sao `noindex, follow`;
- LPs de campanha em `/lp/*` sao `noindex, follow`, exceto `/lp/template-gratis`;
- sitemap inclui somente paginas publicas, canonicas e indexaveis, sem `new Date()` artificial;
- dados estruturados nao podem conter avaliacoes ficticias;
- preco em JSON-LD vem de `MICRO_SAAS_PRICE`/`MICRO_SAAS_PRICE_LABEL`;
- links internos SEO usam `RelatedResumeGuides` com `next/link`, sem self-link e sem inserir navegacao em LPs pagas.
