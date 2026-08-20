# Requirements Document

## Introduction

Este documento especifica os requisitos para a consolidação de rotas SEO e remoção da arquitetura comercial e internacional do portal editorial `apps/front-seo`. O pré-requisito é que o portal editorial já esteja funcional (spec `seo-media-portal-foundation` concluída). O objetivo é simplificar o site para conter exclusivamente conteúdo editorial em PT-BR, removendo rotas EN/ES, páginas comerciais obsoletas, e consolidando o hub `/blog` na home. O domínio canônico é `https://applin.com.br` e a aplicação transacional permanece em `https://app.applin.com.br` sem alterações.

## Glossary

- **Portal_Editorial**: A aplicação `apps/front-seo` no Next.js 16 App Router que serve o conteúdo público em `https://applin.com.br`.
- **Router**: O sistema de roteamento do Next.js 16 App Router no grupo de rotas `(pt)/`.
- **Redirect_Engine**: O mecanismo de redirecionamentos configurado em `next.config.ts` via `redirects()`.
- **Sitemap_Generator**: A função `sitemap()` em `src/app/sitemap.ts` que gera o sitemap XML dinâmico.
- **Blog_Registry**: O registro de artigos em `src/content/blog/registry.generated.ts` que contém metadados de todos os posts publicados.
- **Locale_Config**: A configuração de locales em `src/content/blog/config.ts` que define PT-BR, EN-US e ES-ES.
- **URL_Matrix**: Documento explícito mapeando cada URL removida ao seu destino (redirect 301, 410 Gone, ou manutenção).
- **Search_Console**: Google Search Console, ferramenta de monitoramento de indexação e performance orgânica.
- **Canonical_URL**: A URL definitiva de uma página para fins de indexação, sempre sob `https://applin.com.br`.
- **Chain_Redirect**: Sequência de dois ou mais redirecionamentos encadeados (A → B → C), a ser evitada.

## Requirements

### Requisito 1 — Remoção do hub /blog e consolidação na Home

**User Story:** Como visitante do portal, quero que a home (`/`) seja o ponto de entrada principal do conteúdo editorial, sem necessidade de navegar a `/blog` como hub intermediário.

#### Critérios de Aceite

1. WHEN um visitante acessa `/blog` (com ou sem query parameters), THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) para `/`, descartando quaisquer query parameters da URL original.
2. WHEN um visitante acessa `/blog/[slug]` onde `[slug]` corresponde a um artigo publicado no registry, THE Router SHALL servir o artigo com HTTP 200 sem qualquer redirecionamento.
3. IF um visitante acessa `/blog/[slug]` onde `[slug]` não corresponde a nenhum artigo publicado, THEN THE Router SHALL responder com HTTP 404.
4. THE Portal_Editorial SHALL atualizar breadcrumbs dos artigos para o formato: Início > Categoria > Título do Artigo, onde "Início" linka para `/` e "Categoria" linka para a seção correspondente na home.
5. THE Portal_Editorial SHALL remover referências ao hub `/blog` dos dados estruturados JSON-LD dos artigos, garantindo que nenhum campo `@id`, `url`, `mainEntityOfPage` ou `isPartOf` aponte para `/blog`.
6. THE Home (`/`) SHALL incluir schema JSON-LD do tipo `CollectionPage` combinado com `WebSite`, contendo no mínimo os campos `@type`, `@id`, `url`, `name`, `description` e `hasPart` referenciando os artigos listados.
7. THE artigos SHALL manter schema JSON-LD do tipo `BlogPosting` ou `Article` sem alteração nos campos existentes, exceto a remoção de referências ao hub `/blog` conforme critério 5.
8. THE Sitemap_Generator SHALL remover a entrada `/blog` do sitemap e manter apenas `/` como ponto de entrada principal, preservando todas as entradas individuais `/blog/[slug]` dos artigos publicados.

---

### Requisito 2 — Remoção de rotas EN/ES

**User Story:** Como mantenedor do portal, quero remover toda a infraestrutura de internacionalização para simplificar o código e evitar conteúdo duplicado em idiomas não suportados.

#### Critérios de Aceite

1. WHEN um usuário requisitar qualquer URL sob os prefixos `/en/` ou `/es/` (incluindo `/en` e `/es` exatos), THE Router SHALL retornar HTTP 404 (página não encontrada) sem redirecionar para outra rota.
2. THE Locale_Config (`src/content/blog/config.ts`) SHALL conter exclusivamente a entrada `"pt-BR"` no objeto `BLOG_LOCALE_CONFIG`, sem nenhuma chave `"en-US"` ou `"es-ES"`.
3. THE Portal_Editorial SHALL não conter os arquivos de manifesto EN/ES: `src/content/blog/enDraft.ts`, `src/content/blog/esDraft.ts`, `src/content/blog/EnDraftContent.tsx` e `src/content/blog/EsDraftContent.tsx`.
4. THE Portal_Editorial SHALL não conter componentes TSX que existam exclusivamente para renderizar conteúdo traduzido EN/ES e que não sejam importados por nenhuma rota pt-BR nem compartilhados pela aplicação transacional (`app.applin.com.br`).
5. THE Portal_Editorial SHALL não conter tags `<link rel="alternate" hreflang="en" ...>` nem `<link rel="alternate" hreflang="es" ...>` no HTML renderizado de nenhuma página.
6. THE Portal_Editorial SHALL não conter a tag `<link rel="alternate" hreflang="x-default" ...>` no HTML renderizado de nenhuma página.
7. THE Portal_Editorial SHALL não incluir propriedades `languages` (com chaves `en`, `es` ou `x-default`) em nenhum objeto `alternates` retornado por funções `generateMetadata` ou constantes `metadata` de páginas e layouts.
8. THE Portal_Editorial SHALL não renderizar elementos de UI para seleção de idioma (seletores, dropdowns ou links para versões EN/ES) no Header ou Footer de nenhuma página.
9. THE Portal_Editorial SHALL remover os tipos `BlogLocale`, `BlogHreflang`, `BlogUiLocale`, `RouteHtmlLang` (união com `en-US`/`es-ES`) e `RouteUiLanguage` (união com `en`/`es`), substituindo-os por tipos literais ou constantes fixas em `"pt-BR"` / `"pt"`, de modo que a compilação TypeScript (`npm run build`) conclua sem erros.
10. THE implementação SHALL NÃO modificar nenhum arquivo dentro do diretório `apps/front/` (aplicação transacional `app.applin.com.br` permanece intocada).
11. WHEN o sitemap for gerado (`/sitemap.xml`), THE Portal_Editorial SHALL não incluir nenhuma URL contendo os segmentos `/en/` ou `/es/`.
12. WHEN o build de produção for executado (`npm run build` em `apps/front-seo`), THE Portal_Editorial SHALL concluir a compilação TypeScript e a geração estática sem erros, e todos os testes existentes (`npm run test` com flag `--run`) SHALL passar.

---

### Requisito 3 — Destino para URLs internacionais removidas

**User Story:** Como motor de busca, quero receber sinais claros sobre o destino de cada URL internacional removida, para atualizar o índice corretamente sem penalizar o domínio.

#### Critérios de Aceite

1. THE implementação SHALL produzir uma URL_Matrix explícita antes de qualquer alteração de roteamento, mapeando cada URL EN/ES encontrada no código (padrões `/en/blog/{slug}` e `/es/blog/{slug}`) ao seu destino.
2. WHEN uma URL EN/ES possui `articleId` que também existe como tradução `pt-BR` com `status: "published"` no blog registry, THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) apontando para a URL PT correspondente (`/blog/{slug-pt}`).
3. WHEN uma URL EN/ES possui `articleId` sem tradução `pt-BR` no blog registry, ou cuja tradução `pt-BR` possui `status: "draft"`, THE Router SHALL responder com HTTP 410 Gone.
4. THE Redirect_Engine SHALL NÃO redirecionar genericamente todas as URLs internacionais para `/`.
5. THE URL_Matrix SHALL conter colunas: URL original, locale de origem (en-US | es-ES), articleId (se aplicável), URL destino (URL PT completa ou vazio para 410), código HTTP (301 | 410), justificativa (uma das: "equivalente PT publicado", "sem equivalente PT", "equivalente PT em rascunho").
6. IF uma URL EN/ES redirecionada (301) apontar para um artigo PT cuja URL também possui redirecionamento configurado, THEN THE implementação SHALL resolver a cadeia e apontar diretamente ao destino final, garantindo no máximo 1 salto de redirecionamento para qualquer URL de origem.
7. WHEN o blog registry é atualizado via `npm run blog:sync` e uma tradução `pt-BR` muda de `status: "draft"` para `status: "published"`, THEN THE URL_Matrix SHALL ser regenerada para refletir a mudança de 410 para 301 na próxima execução de build.

---

### Requisito 4 — Remoção de páginas comerciais

**User Story:** Como visitante, quero que as antigas URLs comerciais me levem ao destino mais relevante (aplicação ou conteúdo editorial equivalente), sem encontrar páginas 404.

#### Critérios de Aceite

1. WHEN um visitante acessa `/precos`, THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) para `https://app.applin.com.br`.
2. WHEN um visitante acessa `/curriculo-com-ia`, THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) para o artigo editorial com slug `/blog/curriculo-com-ia` no Portal_Editorial.
3. WHEN um visitante acessa `/modelos`, THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) para o artigo editorial com slug `/blog/curriculo-simples-pronto` no Portal_Editorial.
4. WHEN um visitante acessa `/lp/template-gratis`, THE Redirect_Engine SHALL responder com redirecionamento permanente (HTTP 301) para o artigo editorial com slug `/blog/curriculo-com-ia` no Portal_Editorial.
5. IF o artigo editorial de destino referenciado nos critérios 2, 3 ou 4 não existir no momento do deploy, THEN THE build SHALL falhar com erro indicando o slug ausente.
6. WHEN um visitante acessa qualquer rota de campanha LP (`/lp/instagram`, `/lp/facebook`, `/lp/google`, `/lp/reddit`, `/lp/linkedin`, `/lp/whatsapp`, `/lp/junior`, `/lp/estagio`, `/lp/gupy`, `/lp/tech`, `/lp/ingles`, `/lp/primeiro-emprego`, `/lp/transicao`), THE Router SHALL responder com HTTP 410 Gone.
7. WHEN um visitante acessa uma rota sob `/lp/` cujo slug não está listado nos critérios 4 ou 6, THE Router SHALL responder com HTTP 410 Gone.
8. THE Router SHALL manter as rotas `/ajuda`, `/termos`, `/privacidade` e `/reembolso` ativas, retornando HTTP 200 e incluindo a meta tag `<meta name="robots" content="index, follow">` na resposta HTML.
9. WHEN um visitante acessa uma URL redirecionada (critérios 1–4) com query string, THE Redirect_Engine SHALL preservar a query string na URL de destino.
10. THE implementação SHALL produzir uma URL_Matrix em formato tabular (CSV ou Markdown) contendo todas as URLs comerciais encontradas no código antes da remoção, com as colunas: URL de origem, URL de destino, código HTTP, justificativa da decisão.
11. THE Portal_Editorial SHALL remover os componentes de página e arquivos de rota das páginas comerciais removidas (`/precos`, `/modelos`, `/curriculo-com-ia`, todas as LPs).

---

### Requisito 5 — Sitemap e indexação

**User Story:** Como motor de busca, quero um sitemap limpo contendo apenas URLs canônicas que retornam HTTP 200, para indexar o portal de forma eficiente sem desperdiçar crawl budget.

#### Critérios de Aceite

1. THE Sitemap_Generator SHALL incluir apenas as seguintes categorias de URL: `/` (home), artigos PT-BR com status `published` no Blog_Registry (`/blog/[slug]`), e páginas institucionais/legais indexáveis (`/ajuda`, `/termos`, `/privacidade`, `/reembolso`).
2. THE Sitemap_Generator SHALL NÃO incluir rotas comerciais removidas (`/precos`, `/modelos`, `/curriculo-com-ia`, `/lp/*`).
3. THE Sitemap_Generator SHALL NÃO incluir rotas EN/ES (artigos ou páginas cujo locale não seja `pt-BR`).
4. THE Sitemap_Generator SHALL NÃO incluir URLs com parâmetros de busca (query strings), ou seja, toda URL no sitemap não deve conter o caractere `?`.
5. THE Sitemap_Generator SHALL prefixar todas as URLs com o domínio canônico `https://applin.com.br` sem barra final (trailing slash).
6. THE Sitemap_Generator SHALL incluir apenas URLs canônicas (sem duplicatas, variações de caixa ou trailing slashes alternativos para o mesmo recurso).
7. WHEN um artigo do Blog_Registry possui o campo `updatedAt` preenchido, THE Sitemap_Generator SHALL utilizar esse valor como `lastModified` da respectiva entrada no sitemap, em formato ISO 8601 (YYYY-MM-DD ou timestamp completo).
8. IF um artigo do Blog_Registry não possui o campo `updatedAt` preenchido, THEN THE Sitemap_Generator SHALL omitir o atributo `lastModified` dessa entrada em vez de gerar uma data artificial.
9. THE Sitemap_Generator SHALL NÃO utilizar `new Date()` ou qualquer geração de data no momento do build para preencher `lastModified` em nenhuma entrada.
10. THE Sitemap_Generator SHALL NÃO incluir a entrada `/blog` como URL separada no sitemap (o hub de blog foi substituído por `/`).
11. THE Sitemap_Generator SHALL produzir no máximo 1000 URLs no sitemap gerado, e cada URL listada deve corresponder a uma rota que, quando acessada via HTTP GET, retorna status 200 em produção.

---

### Requisito 6 — Busca na home sem duplicação indexável

**User Story:** Como mantenedor SEO, quero que a funcionalidade de busca (`/?q=termo`) não crie páginas indexáveis duplicadas, para proteger o crawl budget e evitar canibalização.

#### Critérios de Aceite

1. WHEN a URL contém o parâmetro `?q=`, THE Portal_Editorial SHALL renderizar no HTML retornado pelo servidor (SSR) uma tag `<link rel="canonical" href="https://applin.com.br/" />` apontando para a URL raiz sem parâmetros de query.
2. THE Sitemap_Generator SHALL NÃO incluir nenhuma URL que contenha query strings (incluindo `?q=`); apenas paths sem parâmetros devem figurar no sitemap.xml.
3. WHEN a busca retorna zero resultados, THE Portal_Editorial SHALL renderizar a tag `<link rel="canonical" href="https://applin.com.br/" />` e NÃO adicionar meta tag `noindex` (mantendo a estratégia de canonical como único mecanismo de deduplicação).
4. THE Portal_Editorial SHALL NÃO declarar nenhuma regra `Disallow` em `robots.txt` que impeça o rastreamento de URLs com o parâmetro `?q=`.
5. WHEN a URL contém o parâmetro `?q=`, THE Portal_Editorial SHALL NÃO incluir a meta tag `<meta name="robots" content="noindex">` na resposta HTML (permitindo que o crawler siga links na página enquanto o canonical resolve a duplicação).

---

### Requisito 7 — Segurança da migração (pré-deploy)

**User Story:** Como mantenedor do portal, quero ter uma baseline documentada do estado atual de indexação antes do deploy, para poder identificar e corrigir regressões após a migração.

#### Critérios de Aceite

1. WHEN o processo de baseline pré-deploy é executado, THE implementação SHALL exportar do Google Search Console a lista completa de URLs indexadas e as 100 queries com maior número de cliques nos últimos 28 dias, gerando um arquivo estruturado (CSV ou JSON) com URL, query, cliques, impressões e posição média por registro.
2. WHEN o processo de baseline pré-deploy é executado, THE implementação SHALL registrar as métricas agregadas de cliques, impressões e posição média dos últimos 28 dias para cada URL de artigo do blog presente no sitemap do portal.
3. WHEN o processo de baseline pré-deploy é executado, THE implementação SHALL criar inventário de todas as URLs listadas no array `redirects()` de `next.config.ts` mais quaisquer URLs do domínio applin.com.br retornadas pelo Search Console, registrando para cada uma o status HTTP atual (obtido via requisição HEAD) e o destino do redirect quando aplicável.
4. WHEN a validação de redirects é executada, THE implementação SHALL verificar que cada URL de origem definida em `next.config.ts` `redirects()` resolve em no máximo 1 hop até o destino final (status 200), reportando como falha qualquer cadeia com 2 ou mais redirecionamentos consecutivos.
5. WHEN a validação de links internos é executada, THE implementação SHALL varrer todos os componentes React (arquivos `.tsx`) e conteúdo de blog (arquivos `.mdx`/`.md` em `src/content/blog/`) e reportar como falha qualquer link interno (`href` com origem no domínio ou path relativo) cujo destino corresponda a uma URL presente no array `redirects()` de `next.config.ts`.
6. IF o processo de baseline pré-deploy falha ao conectar-se ao Google Search Console ou ao obter resposta HTTP de alguma URL do inventário, THEN THE implementação SHALL registrar o erro com a URL afetada e prosseguir com as demais URLs, marcando as entradas com falha como "status: erro de conexão" no relatório final.

---

### Requisito 8 — Segurança da migração (pós-deploy)

**User Story:** Como mantenedor do portal, quero um protocolo claro de monitoramento pós-deploy, para detectar e corrigir problemas de indexação rapidamente.

#### Critérios de Aceite

1. WHEN o deploy é concluído, THE mantenedor SHALL submeter o sitemap atualizado no Search Console em até 1 hora após a conclusão do deploy.
2. WHEN o deploy é concluído, THE mantenedor SHALL inspecionar via URL Inspection as seguintes URLs em até 24 horas: `/`, `/blog` (verificar que retorna redirect 301 para `/`), os 3 artigos com maior número de impressões nos últimos 90 dias conforme relatório do Search Console, e todas as rotas comerciais removidas listadas no sitemap anterior que não constam no sitemap atual.
3. WHILE o período de monitoramento pós-deploy estiver ativo (mínimo 4 semanas), THE mantenedor SHALL verificar no Search Console, no mínimo 2 vezes por semana, os relatórios de erros 404, respostas 410, redirecionamentos e status de indexação.
4. THE implementação SHALL garantir que cada URL antiga removida ou movida possua um redirecionamento 301 permanente configurado, que as tags canonical apontem para a URL final correta, que links internos não apontem para URLs redirecionadas ou removidas, e que o sitemap contenha exclusivamente URLs com status HTTP 200.
5. IF o monitoramento pós-deploy detectar queda superior a 20% em impressões de artigos individuais durante as primeiras duas semanas, THEN THE mantenedor SHALL iniciar investigação em até 48 horas e registrar um relatório descrevendo a causa identificada e a ação corretiva aplicada ou planejada.
6. IF o monitoramento pós-deploy detectar mais de 5 URLs retornando erro 404 inesperado (URLs que deveriam estar redirecionadas ou ativas), THEN THE mantenedor SHALL corrigir os redirecionamentos ou restaurar as URLs em até 24 horas após a detecção.
