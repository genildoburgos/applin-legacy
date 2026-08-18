# Fluxo Editorial do Blog

O blog usa uma pasta por artigo em `content/blog/<article-id>`. Cada pasta tem um `manifest.ts` com metadados publicáveis, rastreabilidade editorial privada e loaders explícitos para os arquivos de conteúdo (`pt.tsx`, `en.tsx`, `es.tsx`).

O registro versionado `registry.generated.ts` é gerado por script. Não edite esse arquivo manualmente.

## Fluxo Notion Para Publicação

1. Selecione uma pauta prioridade A no Notion.
2. Revalide a busca, fontes, intenção e relação com pilares existentes.
3. Crie a estrutura local com `npm run blog:new`.
4. Preencha o `manifest.ts` com dados do briefing e mantenha tudo como `draft`.
5. Escreva o conteúdo no arquivo do locale correspondente.
6. Execute `npm run blog:sync`.
7. Revise fatos, linguagem, links internos, fontes e CTA.
8. Rode `npm run lint`, `npm test` e `npm run build`.
9. Só então mude a tradução revisada para `published`.
10. Abra PRs pequenos, com poucos artigos por lote.

## Criar Um Artigo Em Um Idioma

```bash
cd apps/front-seo
npm run blog:new -- --article-id=electrician-resume --locales=pt-BR
npm run blog:sync
```

Isso cria `content/blog/electrician-resume/manifest.ts` e `pt.tsx`. A tradução começa como `draft` com placeholders explícitos.

## Adicionar Uma Tradução Depois

Crie manualmente o arquivo do novo locale dentro da mesma pasta, adicione a entrada correspondente em `translations` com um `contentLoader` estático e rode:

```bash
npm run blog:sync
```

Exemplo de loader analisável pelo Next.js:

```ts
contentLoader: () => import("./en").then((module) => module.default)
```

Não use fallback automático entre idiomas. Tradução ausente ou `draft` não entra no hub, sitemap, `generateStaticParams`, alternates ou `hreflang`.

## Tradução Ou Artigo Independente

Use o mesmo `articleId` apenas quando os conteúdos forem versões localizadas da mesma intenção de busca, com estrutura e resposta principal semanticamente equivalentes.

Exemplo que pode compartilhar `articleId`: `currículo para eletricista`, `electrician resume` e `currículum de electricista`, quando os três tratam a mesma pauta localizada.

Use IDs independentes quando a intenção, mercado, SERP, promessa editorial ou estrutura forem substancialmente diferentes. Artigos apenas parecidos não devem ser conectados artificialmente por `hreflang`.

## Origem Editorial

Cada tradução tem um bloco `editorial` privado:

```ts
editorial: {
  source: "notion",
  notionPageId: "3a76...",
  priority: "A",
  primaryKeyword: "currículo para eletricista",
  secondaryKeywords: ["currículo eletricista predial"],
  contentRole: "satellite",
  parentPillarId: "ats-resume-basics",
  targetMarket: "BR",
  serpValidatedAt: "2026-07-24",
}
```

Esses campos são usados para validação e rastreabilidade. Eles não são renderizados publicamente nem enviados para JSON-LD.

## Clusters E Pilares

Escolha um cluster pelo ID interno estável:

- `ats-fundamentos`
- `formatacao-legibilidade`
- `palavras-chave`
- `plataformas-recrutamento`
- `carreira`
- `profissoes-oficios`
- `profissionais-50-plus`
- `experiencia-informal-autonomo`
- `retorno-mercado`

Artigos satélites precisam de `parentPillarId` apontando para um artigo pilar existente. Não publique satélites órfãos.

## Comandos Obrigatórios

```bash
cd apps/front-seo
npm run blog:sync
npm run lint
npm test
npm run build
```

O CI executa `npm run blog:sync -- --check` e falha quando `registry.generated.ts` está desatualizado.

## Checklist Para Publicar

- O conteúdo responde à intenção de busca no primeiro bloco visível.
- `status` foi alterado para `published` apenas no locale revisado.
- `title`, `description`, `excerpt` e `heroAnswer` estão completos no idioma.
- `primaryKeyword`, `targetMarket`, `source` e prioridade editorial estão preenchidos.
- Se `source` for `notion`, `notionPageId` está presente.
- Se `contentRole` for `satellite`, `parentPillarId` aponta para um pilar existente.
- Slug localizado está em kebab-case e não altera URLs já publicadas.
- Links internos apontam para `articleId` existente, não para slug.
- Fontes têm URLs válidas e datas reais de acesso quando informadas.
- Canonical, sitemap, JSON-LD e `hreflang` foram preservados.
