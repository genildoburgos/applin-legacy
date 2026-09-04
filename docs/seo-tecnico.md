# SEO Tecnico — Applin

Este documento registra a estrategia de SEO tecnica implementada no frontend Next.js do Applin. Ele deve ser lido junto com [`marketing-e-distribuicao.md`](marketing-e-distribuicao.md) antes de alterar metadata, rotas publicas, sitemap, robots ou dados estruturados.

## Dominio Canonico

O dominio publico principal e:

```text
https://applin.com.br
```

Nao use `https://app.applin.com.br` em metadata publica:

- `metadataBase`
- canonical
- Open Graph
- Twitter Card
- JSON-LD
- sitemap
- robots

O `metadataBase` fica centralizado no `website` como `new URL("https://applin.com.br")`. Paginas individuais devem usar URLs relativas em `alternates.canonical`, `openGraph.url` e imagens quando possivel, deixando o Next resolver contra o `metadataBase`.

## Paginas Organicas Indexaveis

Cada pagina organica precisa ter `title`, `description`, canonical proprio, `openGraph.url` proprio e `robots: { index: true, follow: true }`.

| Rota | Papel SEO | Canonical |
|------|-----------|-----------|
| `/` | Home transacional e entrada ampla para curriculo com IA | `https://applin.com.br/` |
| `/blog` | Hub editorial de guias ATS, IA e carreira | `https://applin.com.br/blog` |
| `/blog/[slug]` | Artigo editorial publicado | URL canônica do artigo |
| `/servicos` | Catálogo e contratação de serviços | `https://applin.com.br/servicos` |
| `/ajuda` | Conteúdo institucional de suporte | `https://applin.com.br/ajuda` |
| `/privacidade` | Política de privacidade | `https://applin.com.br/privacidade` |
| `/termos` | Termos de uso | `https://applin.com.br/termos` |
| `/reembolso` | Política de reembolso | `https://applin.com.br/reembolso` |

`/curriculo-com-ia` é uma URL histórica e redireciona permanentemente para `/blog/curriculo-com-ia`. A home e o artigo possuem intenções, titles, descriptions e canonicals diferentes.

## Sitemap e Robots

[`website/src/app/sitemap.ts`](../website/src/app/sitemap.ts) deve incluir somente paginas publicas, canonicas e indexaveis:

- `/`
- `/blog`
- `/blog/[slug]` para artigos publicados
- `/servicos`
- `/ajuda`
- `/privacidade`
- `/termos`
- `/reembolso`

Nao use `new Date()` como `lastModified` para todas as URLs a cada request. Omita `lastModified` quando nao houver fonte real de alteracao.

[`website/src/app/robots.ts`](../website/src/app/robots.ts) deve permitir rastreamento publico e declarar `https://applin.com.br/sitemap.xml`. Nao bloqueie no `robots.txt` paginas que precisam ser rastreadas para que buscadores leiam `noindex`.

## Rotas Nao Indexaveis

Rotas operacionais devem usar:

```ts
robots: {
  index: false,
  follow: true,
}
```

Inclui `/admin/*`, feedback, unsubscribe, logins, cadastro, recuperacao/redefinicao de senha, retorno de pagamento, paginas com IDs ou tokens, edicao e paginas de obrigado.

Landing pages de campanha e páginas de conversão legadas devem permanecer fora do sitemap e usar `noindex, follow` ou redirect permanente:

- `/lp/google`
- `/lp/facebook`
- `/lp/instagram`
- `/lp/linkedin`
- `/lp/whatsapp`
- `/lp/reddit`
- `/lp/junior`
- `/lp/estagio`
- `/lp/gupy`
- `/lp/tech`
- `/lp/ingles`
- `/lp/primeiro-emprego`
- `/lp/transicao`
- `/lp/template-gratis`
- `/lp/template-gratis-obrigado`

As rotas `/lp/template-gratis` e `/lp/template-gratis-obrigado` atualmente redirecionam para o conteúdo editorial canônico.

## Links Internos

O componente reutilizavel de guias relacionados fica em `website/src/components/` e usa `next/link`.

Regras:

- a home aponta para o hub editorial e para a contratação quando apropriado;
- `/blog` aponta para os artigos publicados e seus clusters;
- paginas de nicho mostram 3 a 5 paginas relacionadas;
- uma pagina nunca linka para ela mesma;
- os links precisam aparecer no HTML inicial;
- nao inserir essa navegacao em `/lp/*` de trafego pago;
- nao criar lista enorme de links no footer.

## Dados Estruturados

Dados estruturados ficam em [`website/src/components/seo/StructuredData.tsx`](../website/src/components/seo/StructuredData.tsx).

Home `/`:

- `Organization` com nome `Applin`, URL `https://applin.com.br`, logo absoluto e `sameAs` somente com perfis sociais ja existentes no projeto;
- `WebSite` apontando para a Organization;
- `SoftwareApplication` e opcional e deve ser usado apenas quando nao criar conflito com entidades mais especificas.

Páginas de produto e artigos devem emitir somente os dados estruturados correspondentes à página atual. Artigos usam `BlogPosting`, `BreadcrumbList` e `FAQPage` apenas quando o FAQ também estiver visível no HTML. Ofertas pertencem às páginas de contratação e usam preços reais das constantes de billing.

Nao use `aggregateRating`, `reviewCount` ou `ratingValue` sem avaliacoes reais, publicas, verificaveis e visiveis na pagina. Volume de curriculos analisados nao e review.

`FAQPage` so deve existir quando as perguntas e respostas estiverem visiveis no HTML inicial e o JSON-LD corresponder exatamente ao conteudo mostrado.

## Open Graph

A imagem padrao de compartilhamento e gerada por [`website/src/app/opengraph-image.tsx`](../website/src/app/opengraph-image.tsx) com `ImageResponse`, aproximadamente `1200x630`, sem dependencia pesada.

Metadata global, Open Graph e Twitter devem apontar para `/opengraph-image`, resolvido pelo `metadataBase`, com:

- largura `1200`;
- altura `630`;
- alt descritivo;
- Twitter `summary_large_image`.

A imagem deve manter marca Applin, "Curriculo com IA", referencia a Score ATS e visual limpo e legivel.

## Estrutura inicial de Blog SEO/AEO

A estrutura inicial de blog organico fica em `/blog` e deve continuar enxuta ate haver calendario editorial validado. O objetivo e preparar a base tecnica para SEO tradicional e AEO sem abrir grande escopo de CMS.

Regras iniciais:

- o registro tipado dos posts fica em `website/src/content/blog/`;
- cada artigo deve ter metadata unica, canonical proprio, Open Graph, resposta rapida visivel no topo e conteudo em HTML inicial;
- artigos indexaveis entram no sitemap somente quando estiverem publicados e com conteudo revisado;
- JSON-LD de blog usa `BlogPosting`, `BreadcrumbList` e `FAQPage` apenas quando as perguntas frequentes tambem aparecem no HTML da pagina;
- o tom editorial deve ser answer-first: responder objetivamente no primeiro bloco, depois expandir com contexto, checklist e exemplos;
- nao usar avaliacoes ficticias, promessas de ranking ou tecnicas de keyword stuffing.

Rotas iniciais:

| Rota | Papel SEO | Canonical |
|------|-----------|-----------|
| `/blog` | Hub editorial de guias ATS, IA e carreira | `https://applin.com.br/blog` |
| `/blog/curriculo-ats-o-que-e` | Artigo pilar inicial sobre curriculo ATS | `https://applin.com.br/blog/curriculo-ats-o-que-e` |

Complemento de manutencao:

- artigos novos entram em producao apenas quando `status` for `published`; rascunhos nao aparecem em `/blog`, sitemap, rotas estaticas ou blocos de links internos;
- cada artigo precisa responder a pergunta principal no inicio, com bloco de resposta objetiva visivel proximo ao H1;
- autoria, data de publicacao e data de atualizacao devem aparecer no HTML e no JSON-LD;
- o conteudo deve ser factual, verificavel, com titulos descritivos e sem estatisticas sem fonte;
- links internos devem ser contextuais, sem UTMs, separando intencao informacional do CTA comercial;
- nao usar keyword stuffing nem prometer citacao ou posicionamento em respostas generativas;
- `FAQPage` so deve ser emitido quando o FAQ existir no registro e estiver visivel no HTML do artigo;
- a rota generica `/blog/[slug]` centraliza metadata, canonical, Open Graph, Twitter Card, breadcrumb, schema e CTA; artigos futuros precisam apenas de entrada no registro tipado e componente de conteudo.

A arquitetura editorial detalhada do blog fica em [`docs/seo-blog.md`](seo-blog.md). Ela define clusters, fluxo `draft` → revisão → `published`, prevenção de canibalização, fontes, datas, schema e limites para mecanismos de resposta com IA.
