# Requirements Document

## Introduction

Este documento especifica os requisitos para transformar a home do `apps/front-seo` de uma landing page comercial em um portal editorial de mídia especializado em carreira e empregabilidade. A identidade visual é inspirada na hierarquia do InfoMoney, com fundo cinza claro (`#E5E7EB`), cards brancos, header/footer amarelo (`#F2C94C`) e tipografia com forte legibilidade. O escopo se limita à primeira entrega: substituição da home, novo header/footer editorial, remoção de CTAs comerciais dos artigos e busca funcional. URLs de artigos e indexação permanecem inalteradas.

## Glossary

- **Home_Editorial**: Nova página inicial (`/`) organizada como um portal de conteúdo com destaque principal, publicações recentes e seções por tema.
- **Header_Editorial**: Novo header com navegação editorial, busca, marca Applin centralizada (desktop) e CTA único "Acessar o Applin" (link externo para `https://app.applin.com.br`).
- **Footer_Institucional**: Novo footer com seções sobre a publicação, categorias editoriais, autor, política editorial, contato, termos/privacidade e redes sociais. Sem CTA comercial.
- **Navegação_Editorial**: Links de navegação: Início, Currículo, Carreira, Emprego, Profissões, Mercado de trabalho. Na primeira fase, apontam para seções/âncoras da própria home.
- **CTA_Global**: Único CTA em toda a interface, presente apenas no header: "Acessar o Applin" com link externo para `https://app.applin.com.br`.
- **Artigos_Existentes**: Os ~46 artigos publicados no blog, mantidos em suas URLs atuais.
- **Busca_Editorial**: Funcionalidade de pesquisa que filtra os artigos existentes por título, descrição, excerpt e categoria.
- **Paleta_Editorial**: Fundo `#E5E7EB`, cards `#FFFFFF`, header/footer `#F2C94C`, texto sobre amarelo `#171717`, CTA `bg-#171717 text-white`, bordas cinza neutro discreto.
- **WCAG_AA**: Nível mínimo de contraste de acessibilidade (4.5:1 para texto normal, 3:1 para texto grande).

## Requirements

### Requisito 1 — Novo Header Editorial

**User Story:** Como visitante do portal, quero um header com identidade editorial e navegação por temas, para navegar o conteúdo de forma intuitiva sem elementos de produto SaaS.

#### Critérios de Aceite

1. THE Header_Editorial SHALL exibir a marca "Applin" centralizada no desktop e à esquerda no mobile.
2. THE Header_Editorial SHALL exibir a Navegação_Editorial como links horizontais no desktop (Início, Currículo, Carreira, Emprego, Profissões, Mercado de trabalho).
3. THE Header_Editorial SHALL exibir um ícone de busca que, ao ser clicado, abre um campo de pesquisa (overlay ou expandido).
4. THE Header_Editorial SHALL exibir o CTA_Global "Acessar o Applin" como botão com fundo `#171717` e texto branco, linkando para `https://app.applin.com.br` com `target="_blank"` e `rel="noopener noreferrer"`.
5. THE Header_Editorial SHALL ter fundo `#F2C94C` e texto `#171717`.
6. THE Header_Editorial SHALL possuir um menu mobile (hamburger) que exibe a Navegação_Editorial, busca e CTA_Global em um drawer/sheet.
7. THE Header_Editorial SHALL ser responsivo e funcionar corretamente em viewports de 320px a 2560px.
8. THE Header_Editorial SHALL ter contraste de cores validado em WCAG AA (mínimo 4.5:1 para texto sobre fundo amarelo).
9. THE Header_Editorial SHALL substituir completamente o `RootHeader` atual no layout `(pt)/layout.tsx`.
10. THE Header_Editorial SHALL ser sticky (fixo no topo durante scroll).

---

### Requisito 2 — Novo Footer Institucional

**User Story:** Como visitante do portal, quero um footer informativo sobre a publicação, sem apelos comerciais, para entender a credibilidade editorial do conteúdo.

#### Critérios de Aceite

1. THE Footer_Institucional SHALL ter fundo `#F2C94C` e texto `#171717`.
2. THE Footer_Institucional SHALL exibir as seguintes seções: Sobre o Applin (breve descrição editorial), Categorias editoriais (Currículo, Carreira, Emprego, Profissões, Mercado de trabalho), Autor (nome e breve bio), Política editorial, Contato, Termos e Privacidade, Redes sociais (LinkedIn, Instagram, TikTok, YouTube, Facebook).
3. THE Footer_Institucional SHALL NÃO conter CTAs comerciais, preços, benefícios ou argumentos de venda.
4. THE Footer_Institucional SHALL NÃO conter links para `/canvas`, `/precos` ou qualquer rota de checkout/produto.
5. THE Footer_Institucional SHALL ser responsivo, com layout em coluna no mobile e grid no desktop.
6. THE Footer_Institucional SHALL ter contraste de cores validado em WCAG AA.
7. THE Footer_Institucional SHALL substituir completamente o componente `Footer` atual.

---

### Requisito 3 — Home Editorial (substituição da landing page)

**User Story:** Como visitante, quero encontrar uma home organizada por seções editoriais (destaque, recentes, temas), para consumir o conteúdo de carreira como um portal de mídia.

#### Critérios de Aceite

1. THE Home_Editorial SHALL substituir completamente o conteúdo comercial atual de `/` (remoção de `LandingPageClient`).
2. THE Home_Editorial SHALL exibir as seguintes seções, nesta ordem: Destaque principal (1 artigo featured, com imagem grande e título destacado), Conteúdos secundários (2-4 artigos com cards menores ao lado do destaque), Publicações recentes (lista cronológica dos artigos mais recentes), Seções por tema (artigos agrupados por cluster/categoria: Currículo, Carreira, Emprego, Profissões, Mercado de trabalho), Seleção do editor (artigos marcados como destaque editorial).
3. THE Home_Editorial SHALL consumir os dados dos artigos existentes via o blog registry (`registry.generated.ts`).
4. THE Home_Editorial SHALL ter fundo geral `#E5E7EB` e cards de conteúdo com fundo `#FFFFFF`.
5. THE Home_Editorial SHALL utilizar bordas cinza neutro discreto nos cards (e.g. `border-gray-200`).
6. THE Home_Editorial SHALL NÃO conter gradientes, ilustrações 3D, animações decorativas ou elementos visuais de SaaS.
7. THE Home_Editorial SHALL utilizar tipografia com forte legibilidade e aparência tradicional (família serif ou sans-serif de alta legibilidade para títulos).
8. THE Home_Editorial SHALL ser responsiva, com layout em coluna no mobile e grid hierárquico no desktop.
9. THE Home_Editorial SHALL ter metadata e JSON-LD atualizados para representar uma publicação editorial (tipo `WebSite` ou `NewsMediaOrganization`), não um produto SaaS.

---

### Requisito 4 — Busca Editorial na Home

**User Story:** Como visitante, quero pesquisar artigos por palavras-chave diretamente da home, para encontrar conteúdo relevante rapidamente.

#### Critérios de Aceite

1. THE Busca_Editorial SHALL ser acessível a partir do ícone de busca no Header_Editorial.
2. THE Busca_Editorial SHALL filtrar os Artigos_Existentes por título, descrição, excerpt e categoria (busca client-side).
3. THE Busca_Editorial SHALL exibir resultados em tempo real conforme o usuário digita (debounce de 300ms).
4. THE Busca_Editorial SHALL exibir mensagem amigável quando nenhum resultado for encontrado.
5. THE Busca_Editorial SHALL funcionar com todos os artigos existentes (~46 artigos publicados).
6. THE Busca_Editorial SHALL suportar navegação por teclado (Escape fecha, Enter seleciona).
7. THE Busca_Editorial SHALL ser acessível via ARIA (role, labels, live region para resultados).

---

### Requisito 5 — Remoção de CTAs Comerciais dos Artigos

**User Story:** Como visitante lendo um artigo, quero uma experiência puramente editorial sem apelos comerciais, exceto o CTA global do header.

#### Critérios de Aceite

1. THE layout de artigos SHALL NÃO renderizar o componente `BlogArticleCta` (CTA final do artigo).
2. THE layout de artigos SHALL NÃO renderizar o componente `BlogProductBanner`.
3. THE layout de artigos SHALL NÃO renderizar o componente `BlogProductGuide`.
4. THE layout de artigos SHALL preservar todos os links editoriais internos (links para outros artigos, breadcrumb, related posts).
5. THE layout de artigos SHALL preservar o CTA_Global no header (único CTA em toda a interface).
6. THE layout de artigos SHALL adaptar-se ao novo fundo `#E5E7EB` e superfícies brancas.
7. THE layout de artigos SHALL manter a classe `blog-layout` para preservar a tipografia do corpo.

---

### Requisito 6 — Adaptação Visual dos Artigos ao Novo Design

**User Story:** Como visitante, quero que os artigos tenham visual consistente com a home editorial (fundo cinza, cards brancos, sem elementos de SaaS).

#### Critérios de Aceite

1. THE artigos SHALL utilizar fundo geral `#E5E7EB` (cinza claro) em vez do branco puro atual.
2. THE artigos SHALL utilizar cards/superfícies de conteúdo com fundo `#FFFFFF`.
3. THE artigos SHALL utilizar bordas cinza neutro discreto.
4. THE artigos SHALL preservar a legibilidade de texto (contraste WCAG AA).
5. THE artigos SHALL NÃO alterar suas URLs (slugs permanecem idênticos).
6. THE artigos SHALL carregar com o novo Header_Editorial e Footer_Institucional.

---

### Requisito 7 — Paleta de Cores e Sistema de Design Editorial

**User Story:** Como desenvolvedor, quero que as novas variáveis de cor e tokens de design estejam definidos no CSS, para que todos os componentes compartilhem a mesma identidade visual editorial.

#### Critérios de Aceite

1. THE sistema de design SHALL definir variáveis CSS customizadas no escopo editorial: `--editorial-bg: #E5E7EB`, `--editorial-surface: #FFFFFF`, `--editorial-header: #F2C94C`, `--editorial-text-on-header: #171717`, `--editorial-cta-bg: #171717`, `--editorial-cta-text: #FFFFFF`, `--editorial-border: #D1D5DB`.
2. THE sistema de design SHALL garantir que todos os pares de cor (texto/fundo) atendam ao mínimo WCAG AA (4.5:1 para texto normal).
3. THE sistema de design SHALL NÃO utilizar gradientes, sombras decorativas ou efeitos 3D.
4. THE sistema de design SHALL utilizar `border-radius` moderado (8px ou menos) para cards e botões.
5. THE sistema de design SHALL definir as novas variáveis no `globals.css` sem sobrescrever as variáveis existentes (coexistência via escopo de classe ou data-attribute).

---

### Requisito 8 — Navegação Editorial (links por tema)

**User Story:** Como visitante, quero clicar nos itens de navegação e ser levado às respectivas seções da home, para explorar conteúdo por área de interesse.

#### Critérios de Aceite

1. THE Navegação_Editorial SHALL conter os seguintes itens: Início (`/`), Currículo (`#curriculo`), Carreira (`#carreira`), Emprego (`#emprego`), Profissões (`#profissoes`), Mercado de trabalho (`#mercado-de-trabalho`).
2. THE Navegação_Editorial SHALL apontar para âncoras/seções dentro da home na primeira fase (sem páginas de categoria separadas).
3. THE Navegação_Editorial SHALL ter scroll suave (smooth scroll) ao clicar em âncoras.
4. THE Navegação_Editorial SHALL destacar visualmente o item ativo quando a seção correspondente estiver visível (highlight via IntersectionObserver ou similar).
5. THE Navegação_Editorial SHALL funcionar corretamente a partir de qualquer página (artigos incluídos), redirecionando para `/#ancora` quando navegação vem de outra rota.

---

### Requisito 9 — Metadata e JSON-LD da Home Editorial

**User Story:** Como mecanismo de busca, quero que a home tenha metadata e dados estruturados de publicação editorial, para indexar corretamente o site como um portal de conteúdo.

#### Critérios de Aceite

1. THE Home_Editorial SHALL definir `<title>` como "Applin — Portal de Carreira e Empregabilidade" (ou variação editorial adequada).
2. THE Home_Editorial SHALL definir `<meta name="description">` com descrição focada em conteúdo editorial sobre carreira, emprego e currículo.
3. THE Home_Editorial SHALL incluir JSON-LD do tipo `WebSite` com `name`, `url`, `description` e `potentialAction` (SearchAction) para a busca.
4. THE Home_Editorial SHALL incluir JSON-LD do tipo `Organization` com dados da publicação Applin.
5. THE Home_Editorial SHALL manter `metadataBase` como `https://applin.com.br`.
6. THE Home_Editorial SHALL atualizar as tags OpenGraph para refletir a identidade editorial (og:type como "website", og:title, og:description, og:image).

---

### Requisito 10 — Preservação de Performance (Core Web Vitals)

**User Story:** Como desenvolvedor, quero que as mudanças não causem regressão significativa nos Core Web Vitals, para manter a qualidade SEO técnica do portal.

#### Critérios de Aceite

1. THE Home_Editorial SHALL carregar com LCP (Largest Contentful Paint) ≤ 2.5s em conexão 4G simulada.
2. THE Home_Editorial SHALL manter CLS (Cumulative Layout Shift) ≤ 0.1.
3. THE Home_Editorial SHALL NÃO aumentar o bundle JavaScript da home em mais de 20KB gzipped comparado ao estado atual.
4. THE Header_Editorial e Footer_Institucional SHALL NÃO introduzir layout shift visível durante o carregamento.
5. THE Busca_Editorial SHALL utilizar lazy loading (dynamic import) para não impactar o carregamento inicial.
6. THE artigos SHALL manter tempos de carregamento similares ao estado atual (variação máxima de 10%).

---

### Requisito 11 — Compatibilidade e Não-Regressão

**User Story:** Como desenvolvedor, quero garantir que as URLs existentes continuem funcionando e que a indexação não seja afetada.

#### Critérios de Aceite

1. THE implementação SHALL NÃO alterar URLs de artigos existentes (todos os slugs permanecem idênticos).
2. THE implementação SHALL NÃO remover a rota `/blog` (hub de artigos continua acessível).
3. THE implementação SHALL NÃO remover rotas `en/` ou `es/` existentes (artigos em outros idiomas continuam acessíveis).
4. THE implementação SHALL NÃO remover páginas comerciais existentes (`/precos`, `/modelos`, `/curriculo-com-ia`), apenas ocultar seus links da navegação editorial.
5. THE implementação SHALL manter `sitemap.xml` e `robots.txt` funcionais e atualizados.
6. THE implementação SHALL manter o `canonical` de todas as páginas como `https://applin.com.br/...`.
7. THE implementação SHALL NÃO criar páginas de categoria, CMS, newsletter ou sistema de métricas automáticas (fora do escopo).

