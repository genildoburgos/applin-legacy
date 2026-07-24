# Arquitetura editorial do Blog Applin

## Objetivo

O blog existe para publicar guias informacionais sobre currículo, ATS, legibilidade, palavras-chave e carreira sem competir diretamente com as páginas comerciais do Applin. Ele deve crescer gradualmente, com revisão humana e sem CMS pesado.

## Artigo vs. página comercial

- **Artigo:** responde uma pergunta específica, explica contexto e direciona para uma página comercial quando fizer sentido.
- **Página comercial:** apresenta a solução Applin, prova de valor, preço, CTA e conversão.

Um artigo não deve repetir a mesma intenção de uma landing page existente. Quando a intenção for transacional, a página comercial continua sendo a URL principal.

## Campos do registro

Cada entrada em `apps/front/src/lib/seo/blog.ts` define governança editorial e técnica:

- `status`: `draft` ou `published`;
- `cluster`: agrupamento editorial;
- `searchIntent`: intenção informacional ou investigação comercial;
- `primaryQuestion`: pergunta principal que o artigo responde;
- `locale`: idioma real do conteúdo;
- `publishedAt`, `updatedAt`, `reviewedAt`: datas materiais em `YYYY-MM-DD`;
- `commercialTarget`: destino principal do CTA;
- `recommendedOn`: páginas onde o artigo pode ser recomendado;
- `relatedSlugs`: relações editoriais entre artigos;
- `sources`: fontes visíveis opcionais;
- `faq`: perguntas visíveis opcionais;
- `keyTakeaways`: conclusões visíveis opcionais.

## Clusters iniciais

- `ats-fundamentos`;
- `formatacao-legibilidade`;
- `palavras-chave`;
- `plataformas-recrutamento`;
- `carreira`.

## Regras de publicação

Um artigo só deve mudar para `published` depois de:

1. revisão humana;
2. validação factual;
3. definição da intenção;
4. definição do cluster;
5. definição da página comercial correspondente;
6. confirmação de que o conteúdo não repete uma landing page existente.

Fluxo recomendado: `draft` → revisão editorial → validação do registro → `published`.

## Links internos

- Artigos usam `relatedSlugs` para links entre si.
- Páginas comerciais usam `recommendedOn` para exibir artigos contextuais.
- Links internos não usam UTMs.
- Não há fallback genérico para “primeiros artigos”; sem relação contextual, o bloco não aparece.

## Prevenção de canibalização

Antes de publicar, confirme se a pergunta principal não deve ser respondida por uma página comercial já existente. A matriz inicial fica restrita às URLs públicas já existentes:

| URL | Função |
|---|---|
| `/` | Home transacional ampla |
| `/curriculo-com-ia` | Página comercial principal |
| `/curriculo-ats-gupy` | Página comercial para Gupy/Kenoby |
| `/curriculo-programador-junior` | Página comercial para dev júnior |
| `/curriculo-para-estagio` | Página comercial para estágio |
| `/curriculo-primeiro-emprego` | Página comercial para primeiro emprego |
| `/curriculo-transicao-de-carreira` | Página comercial para transição |
| `/curriculo-em-ingles` | Página comercial para currículo em inglês |
| `/lp/template-gratis` | Isca digital orgânica |
| `/blog` | Hub editorial |
| `/blog/curriculo-ats-o-que-e` | Artigo pilar inicial publicado sobre currículo ATS |

## Fontes

Use `sources` somente quando houver fonte real e ela aparecer visivelmente no artigo. Não publique estatísticas sem fonte. Fontes não devem ficar escondidas em tooltip ou modal.

## Datas

Não atualize datas sem mudança material. `updatedAt` indica alteração editorial relevante. `reviewedAt` indica revisão factual real e só aparece quando for diferente de `updatedAt`.

## Schema

Schema não substitui conteúdo útil. O JSON-LD deve refletir o conteúdo visível:

- `Blog` e `CollectionPage` no hub;
- `WebPage`, `BreadcrumbList` e `BlogPosting` nos artigos;
- `FAQPage` somente quando o FAQ estiver visível;
- `citation` somente quando fontes estiverem visíveis.

## Mecanismos de resposta com IA

A estratégia é HTML semântico, resposta objetiva no início, entidades consistentes e fontes visíveis quando existirem. Mecanismos de IA não garantem citação. Answer-first não significa resposta rasa.

## Como cadastrar um artigo futuro

1. Criar entrada no registro com `status: "draft"`.
2. Criar o componente em `apps/front/src/content/blog/<slug>.tsx`.
3. Registrar o componente em `apps/front/src/content/blog/index.ts`.
4. Rodar a validação/testes.
5. Publicar apenas após revisão humana.

## Como vincular artigo a página comercial

- Use `commercialTarget` para o CTA principal.
- Use `recommendedOn` para exibir o artigo em páginas comerciais contextuais.
- Use `relatedSlugs` apenas para relação entre artigos.

## Como retirar temporariamente um artigo do índice

Troque `status` para `draft`. O artigo sai de `/blog`, sitemap, rotas estáticas e links contextuais sem apagar seu conteúdo do repositório.

## Limites explícitos

- Não gerar dezenas de URLs programaticamente.
- Não criar `hreflang` sem tradução real.
- Não prometer ranking, tráfego ou citação por IA.
- Não usar keyword stuffing.
- Não publicar estatísticas sem fonte.
