# Estratégia editorial do Blog Applin

A arquitetura editorial indexável do blog é formada por cinco hubs: `/blog/curriculo`, `/blog/carreira`, `/blog/emprego`, `/blog/profissoes` e `/blog/mercado-de-trabalho`.

O agrupamento é determinado exclusivamente pelo campo `cluster` dos manifests e pelo mapa `CLUSTER_TO_HUB` em `src/content/blog/hubs.ts`. A mesma configuração alimenta navegação, breadcrumbs, metadata, páginas dos hubs e sitemap.

Tags e `primaryTopicId` permanecem nos manifests para contexto editorial, relacionamento e validações internas. Tags não geram páginas SEO nem links públicos automáticos.
