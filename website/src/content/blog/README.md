# Fluxo Editorial do Blog

O blog usa uma pasta por artigo em `content/blog/<article-id>`. Cada pasta contém um `manifest.ts` e o conteúdo brasileiro em `pt.tsx`.

O registro `registry.generated.ts` é gerado por script. Não edite esse arquivo manualmente.

## Fluxo de publicação

1. Valide pauta, intenção de busca, fontes e relação com o cluster.
2. Crie ou revise o `manifest.ts` e mantenha `status: "draft"`.
3. Escreva ou atualize `pt.tsx` com resposta direta, exemplos, links internos e CTA.
4. Execute `npm run blog:sync`.
5. Revise fatos, linguagem, fontes e links.
6. Rode `npm run lint`, `npm test`, `npm run validate:links` e `npm run build`.
7. Só então altere o status para `published`.
8. Faça lotes pequenos para conseguir acompanhar o Search Console.

## Estrutura editorial

Use clusters estáveis e evite publicar artigos que respondam à mesma intenção de busca. Artigos satélites precisam apontar para um pilar existente em `parentPillarId`.

Os campos `editorial` são privados e servem para prioridade, palavra-chave, papel no cluster e validação de SERP. Eles não são renderizados publicamente nem enviados para JSON-LD.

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

## Comandos obrigatórios

```bash
cd website
npm run blog:sync
npm run lint
npm test
npm run build
```

O CI executa `npm run blog:sync -- --check` e falha quando `registry.generated.ts` está desatualizado.

## Checklist para publicar

- O conteúdo responde à intenção de busca no primeiro bloco visível.
- `status` foi alterado para `published` somente após revisão.
- `title`, `description`, `excerpt` e `heroAnswer` estão completos no idioma.
- `primaryKeyword`, `targetMarket`, `source` e prioridade editorial estão preenchidos.
- Se `contentRole` for `satellite`, `parentPillarId` aponta para um pilar existente.
- Slug localizado está em kebab-case e não altera URLs já publicadas.
- Links internos apontam para `articleId` existente, não para slug.
- Fontes têm URLs válidas e datas reais de acesso quando informadas.
- Canonical, sitemap e JSON-LD foram preservados.
