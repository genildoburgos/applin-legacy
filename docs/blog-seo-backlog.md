# Backlog de SEO e evolu??o do Blog Applin

Documento de refer?ncia para implementa??o incremental da arquitetura editorial, SEO t?cnico, desempenho e qualidade do blog.

## Objetivo

Transformar o blog em uma plataforma editorial rastre?vel, r?pida, semanticamente consistente e capaz de crescer sem criar p?ginas finas, URLs ?rf?s, links quebrados ou sinais conflitantes para mecanismos de busca.

## Estado atual auditado

- O blog possui artigos publicados, manifestos editoriais, clusters, pilares e sat?lites.
- Artigos publicados usam URLs est?ticas em `/blog/[slug]`.
- P?ginas de autor existem em `/blog/autor/[author]`.
- P?ginas de t?picos existem em `/blog/topicos/[topic]`, mas atualmente usam `noindex, follow`.
- `BLOG_TOPIC_INDEXING_ENABLED` est? desativado enquanto os hubs possuem pouco conte?do.
- O sitemap inclui artigos publicados e autores; t?picos s? entram quando qualificados.
- Os artigos possuem canonical, Open Graph, JSON-LD de `BlogPosting` e, quando aplic?vel, FAQ.
- A navega??o editorial ? centralizada em `BLOG_NAVIGATION`, mas a taxonomia tamb?m ? representada por `category`, `cluster`, `tags`, `CATEGORY_TO_TOPIC` e `CLUSTER_TO_SECTION`.
- O breadcrumb visual foi corrigido para apontar para hubs de t?picos, mas a representa??o estruturada precisa usar a mesma resolu??o de URL.

## P0 - corrigir antes de aprovar o PR atual

### 1. Unificar breadcrumb visual e JSON-LD

Problema: o breadcrumb visual pode apontar para `/blog/topicos/[topic]`, enquanto o `BreadcrumbList` estruturado aponta para `/#cluster`.

Implementa??o:

- Criar uma resolu??o ?nica de breadcrumb/t?pico.
- Reutilizar a mesma resolu??o no `BlogBreadcrumb` e em `buildBlogPostingStructuredData`.
- Usar a URL real do hub, incluindo `/blog/topicos/[topic]` quando houver t?pico v?lido.
- Garantir que todos os itens do JSON-LD tenham URLs can?nicas e rastre?veis.

Crit?rios de aceite:

- O segundo item do breadcrumb visual e do JSON-LD representa a mesma p?gina.
- Nenhum breadcrumb estruturado aponta para `/#cluster` quando existe hub de t?pico.
- Teste cobre categorias mapeadas, categorias com fallback por tag e artigos sem tags.

### 2. Validar integridade de t?picos e slugs

Problema: `getBlogTopicSlug` deriva o slug de texto livre. Novos labels podem causar colis?es ou links para hubs inexistentes.

Implementa??o:

- Validar que todo t?pico usado em links possui uma rota gerada.
- Validar colis?es entre labels diferentes que resultem no mesmo slug.
- Validar que t?picos do menu aparecem entre as tags publicadas.
- Validar que artigos publicados tenham ao menos um t?pico ou recebam fallback expl?cito para se??o.

Crit?rios de aceite:

- O CI falha com mensagem clara para t?pico inexistente, ?rf?o ou duplicado.
- O teste percorre todos os artigos publicados, n?o apenas exemplos.

### 3. Corrigir encoding dos textos p?blicos

Problema: h� sinais de mojibake em t�tulos, descri��es, headings, labels, documenta��o e dados estruturados, como `Curr�culo`, `T�pico` e `Formata��o`.

Implementa??o:

- Confirmar os bytes dos arquivos e normalizar tudo para UTF-8.
- Corrigir textos p?blicos em metadata, JSON-LD, breadcrumbs, navega??o e componentes.
- Revisar manifests, porque title, description, excerpt, tags e fontes chegam ao HTML e aos mecanismos de busca.
- Adicionar uma valida??o que detecte padr?es conhecidos de mojibake em arquivos SEO/editoriais.

Crit?rios de aceite:

- HTML, title, description, headings e JSON-LD exibem acentos corretamente.
- `rg` n?o encontra padr?es `?`, `?` ou `?` nos artefatos p?blicos validados.
- Build e testes continuam passando.

## P1 - arquitetura SEO e editorial

### 4. Criar uma taxonomia ?nica de t?picos

Problema: a mesma decis?o ? duplicada em `BLOG_NAVIGATION`, `CATEGORY_TO_TOPIC`, `tags`, `cluster` e `CLUSTER_TO_SECTION`.

Implementa??o proposta:

- Criar uma fonte ?nica, por exemplo `BLOG_TOPICS`.
- Cada t?pico deve ter `id`, `slug`, `label`, `section`, `cluster`, `description`, `indexPolicy` e `minimumArticles`.
- `BLOG_NAVIGATION` deve referenciar IDs, n?o repetir URLs.
- Breadcrumbs, sitemap, p?ginas de t?pico e valida??es devem consumir essa fonte.

### 5. Adicionar t?pico prim?rio expl?cito ao manifesto

Problema: usar a primeira tag como fallback ? uma solu??o t?tica e pode alterar o breadcrumb quando a ordem das tags mudar.

Implementa??o proposta:

- Adicionar `primaryTopicId` ao manifesto.
- Usar o t?pico prim?rio para breadcrumb, canonical relacionado e agrupamento editorial.
- Manter tags long-tail para descoberta, filtros e relacionamento sem permitir que elas definam sozinhas a arquitetura.

### 6. Definir pol?tica individual de indexa??o

Problema: uma flag global limita o controle e pode liberar todos os hubs ao mesmo tempo.

Implementa??o proposta:

- Permitir pol?tica por t?pico: `noindex`, `minimum-articles` ou `index`.
- Exigir quantidade m?nima de artigos, revis?o editorial e conte?do introdut?rio exclusivo.
- S? incluir no sitemap t?picos que tenham `index: true` e atendam aos crit?rios.

### 7. Enriquecer p?ginas de t?picos antes de indexar

Cada hub index?vel deve possuir:

- title e description pr?prios;
- introdu??o editorial exclusiva;
- inten??o de busca definida;
- artigo pilar destacado;
- artigos sat?lites agrupados;
- t?picos relacionados;
- FAQ somente quando vis?vel e ?til;
- breadcrumbs visuais e estruturados;
- pagina??o ou estrat?gia para muitos artigos;
- data de atualiza??o editorial.

Tr?s artigos devem ser apenas o m?nimo t?cnico, n?o o ?nico crit?rio de qualidade.

### 8. Fortalecer regras de publica??o

Adicionar valida??es para:

- slug duplicado;
- slug alterado sem redirect 301;
- `primaryTopicId` inexistente;
- sat?lite sem pilar;
- artigo publicado sem title, description, excerpt, heroAnswer ou tags;
- t?pico index?vel sem conte?do exclusivo;
- canonical apontando para rota inexistente;
- links internos apontando para slugs antigos.

## P1 - linking interno e autoridade

### 9. Resolver links internos por `articleId`

Problema: conte?dos usam URLs literais, por exemplo `/blog/curriculo-ats-o-que-e`. Alterar um slug pode quebrar v?rios artigos.

Implementa??o proposta:

- Criar `getBlogPostUrlByArticleId`.
- Permitir `BlogInlineLink` com `articleId`.
- Gerar a URL atual no build.
- Manter uma valida??o de refer?ncias para detectar artigo inexistente.

### 10. Melhorar o grafo de links

- Todo artigo sat?lite deve linkar para o pilar.
- O pilar deve linkar para os sat?lites principais.
- Artigos do mesmo t?pico devem possuir links contextuais, n?o apenas cards no final.
- Usar ?ncoras descritivas e evitar excesso de links repetidos.
- Exibir no artigo o t?pico prim?rio e t?picos relacionados quando fizer sentido.

### 11. Evoluir autores e entidades

- Criar uma p?gina de autor com biografia, experi?ncia, foto, redes e artigos.
- Associar o mesmo `Person` no JSON-LD do artigo e da p?gina do autor.
- Diferenciar autoria, revis?o e publica??o quando houver equipe.
- Adicionar pol?tica editorial e metodologia como p?ginas institucionais ligadas aos artigos.

## P1 - dados estruturados e metadados

### 12. Corrigir imagens no JSON-LD

O `BlogPosting` deve usar a capa real do artigo quando dispon?vel, com fallback para imagem padr?o. A imagem estruturada deve estar alinhada ao Open Graph.

### 13. Revisar BreadcrumbList

- Usar `/blog` como item intermedi?rio quando necess?rio.
- Usar hub de t?pico real quando existir.
- Garantir que `item`, `url`, `name` e posi??es estejam consistentes.
- Testar o JSON-LD serializado, n?o somente a fun??o isolada.

### 14. Validar qualidade de metadata

Adicionar testes e alertas para:

- titles duplicados;
- descriptions duplicadas;
- title muito curto ou excessivamente longo;
- description ausente;
- canonical relativo inesperado;
- OG title/description divergentes do metadata principal;
- dates inv?lidas ou futuras;
- idioma ausente ou incorreto.

### 15. Revisar FAQ estruturado

Manter FAQ JSON-LD somente quando as perguntas e respostas estiverem vis?veis na p?gina, forem originais e realmente ajudarem o usu?rio. N?o tratar FAQ como garantia de rich result.

## P1 - performance e Core Web Vitals

### 16. Reduzir componentes Client desnecess?rios

O header, footer e menu possuem grande superf?cie client. Separar estrutura est?tica server-side de pequenos controles interativos para reduzir JavaScript e hidrata??o.

### 17. Gerar o ?ndice do artigo no servidor

O TOC hoje descobre headings via `document.querySelectorAll` ap?s hidrata??o. Gerar IDs e itens no build/server evita atraso, layout shift e depend?ncia de JavaScript para navega??o b?sica.

### 18. Padronizar imagens

- Substituir `<img>` por `next/image` em artigos relacionados.
- Definir dimens?es e `sizes` corretos.
- Usar `priority` somente na imagem LCP.
- Verificar `alt` descritivo.
- Auditar peso e formato dos arquivos.

### 19. Medir performance real

Instrumentar e acompanhar:

- LCP;
- INP;
- CLS;
- TTFB;
- tamanho de JavaScript por rota;
- tempo de hidrata??o;
- peso total da p?gina.

Medir mobile 4G e dispositivos de baixo desempenho, n?o apenas desktop local.

### 20. Controlar build e escala

- O sitemap n?o deve possuir limite arbitr?rio que exclua artigos publicados.
- Quando o volume crescer, dividir sitemap por tipo ou usar sitemap index.
- Monitorar tempo de gera??o das p?ginas de artigos e t?picos.
- Avaliar cache/revalidate caso o conte?do deixe de ser totalmente est?tico.

## P2 - qualidade de conte?do e produto

### 21. Criar crit?rios de qualidade para indexa??o

Um hub s? deve virar index quando tiver:

- inten??o clara;
- conte?do ?nico;
- artigos suficientes e relacionados;
- pilar atualizado;
- links internos relevantes;
- baixo risco de canibaliza??o;
- revis?o editorial;
- demanda comprovada ou hip?tese validada.

### 22. Monitorar Search Console

Criar rotina para acompanhar:

- p?ginas descobertas, mas n?o indexadas;
- p?ginas rastreadas, mas n?o indexadas;
- consultas e CTR;
- canibaliza??o entre pilar, sat?lite e t?pico;
- p?ginas com queda de cliques;
- erros de canonical;
- Core Web Vitals.

### 23. Criar processo de atualiza??o

Usar `updatedAt` e `reviewedAt` com regras editoriais reais. Atualiza??es devem revisar fatos, links, inten??o e competitividade, n?o apenas alterar a data.

### 24. Evitar p?ginas finas e duplicadas

- N?o criar t?picos somente para preencher menu.
- N?o indexar tags long-tail automaticamente.
- N?o criar p?ginas de autor sem conte?do suficiente.
- Consolidar artigos que disputam a mesma inten??o.
- Usar redirect 301 quando um artigo for substitu?do.

## Ordem recomendada de execu??o

1. Encoding e consist?ncia de breadcrumb/JSON-LD.
2. Testes de integridade de URLs, t?picos, slugs e metadados.
3. Taxonomia ?nica com `primaryTopicId`.
4. Links internos por `articleId`.
5. Conte?do rico para hubs de t?picos.
6. Redu??o de JavaScript e gera??o server-side do TOC.
7. Imagens, m?tricas e otimiza??o de Core Web Vitals.
8. Ativa??o gradual dos t?picos no ?ndice e no sitemap.

## Crit?rio para ativar um t?pico no ?ndice

Antes de alterar `BLOG_TOPIC_INDEXING_ENABLED`, validar individualmente:

- existe conte?do editorial exclusivo;
- existem pelo menos tr?s artigos fortes e relacionados;
- o t?pico est? na taxonomia oficial;
- o pilar est? publicado e atualizado;
- n?o h? colis?o ou duplica??o de inten??o;
- canonical e JSON-LD est?o corretos;
- links internos apontam para o hub;
- a p?gina est? no sitemap;
- Search Console n?o apresenta erro de qualidade ou canonical.
