# Fluxo Editorial do Blog

O blog usa um registro central em `content/blog/registry.ts`. Cada artigo vive em uma pasta própria e exporta um `articleManifest` com metadados, slugs localizados, relações e os componentes de conteúdo disponíveis.

## Como Publicar

1. Crie uma pasta em `content/blog/nome-estavel-do-artigo`.
2. Defina um `articleId` estável em kebab-case no `manifest.ts`. Esse ID é compartilhado por todas as traduções e não deve mudar depois da publicação.
3. Adicione `pt.tsx`, `en.tsx` e `es.tsx` conforme as traduções existentes. Não crie tradução artificial: se um idioma ainda não está pronto, deixe-o fora de `translations` ou marque como `draft`.
4. Configure slugs naturais por idioma no manifesto. Preserve URLs já publicadas.
5. Adicione o artigo uma única vez em `content/blog/registry.ts`.
6. Configure `relatedArticleIds` usando `articleId`, nunca slug localizado.
7. Verifique no build que canonical e `hreflang` aparecem apenas para traduções publicadas. O português é o `x-default`.
8. Antes do commit, rode:

```bash
cd apps/front
npm run lint
npm test
npm run build
```

## Rascunhos

Use `status: "draft"` quando a tradução ainda não deve ser publicada. Drafts não entram no hub, no sitemap, em `generateStaticParams`, nos alternates ou nos artigos relacionados.

## Checklist Editorial

[ ] O conteúdo não inventa informações sobre o Applin
[ ] O artigo responde à intenção de busca
[ ] O título e a descrição estão localizados
[ ] O slug é natural no idioma
[ ] Os links internos existem
[ ] O CTA aponta para uma rota válida
[ ] As traduções preservam o sentido, sem tradução literal
[ ] Canonical e hreflang foram verificados
[ ] Testes e build passaram
