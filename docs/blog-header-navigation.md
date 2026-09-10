# Evolução do menu do Blog Applin

## Como funciona hoje

O menu editorial é alimentado por uma configuração central em:

`src/content/blog/navigation.ts`

Cada seção possui:

- nome exibido no header;
- link para a seção do blog;
- lista de subcategorias;
- links para hubs de tópicos.

O componente `BlogMegaMenu` utiliza essa configuração no desktop. No mobile, as mesmas seções e subcategorias são exibidas no menu lateral. Dessa forma, o conteúdo da navegação não fica duplicado entre as interfaces.

Essa configuração também define os hubs editoriais candidatos à indexação futura. Por enquanto, nenhum hub de tópico é indexável: as páginas permanecem disponíveis para navegação interna, mas usam `noindex, follow` e não entram no sitemap. Quando a indexação for ativada, um tópico só será promovido após revisão editorial e pelo menos três artigos publicados relacionados. As tags long-tail continuam aparecendo nos artigos para descoberta.

## Como adicionar uma nova seção

1. Adicione a seção em `BLOG_NAVIGATION`.
2. Defina um link para um hub válido ou para uma âncora existente em `/blog`.
3. Adicione apenas subcategorias editoriais relevantes.
4. Confirme que cada link de tópico possui uma página válida em `/blog/topicos/[topic]`.
5. Associe os artigos ao cluster ou seção correspondente.
6. Atualize sitemap, breadcrumbs e testes quando houver um novo hub indexável.

Não use todas as tags dos artigos diretamente no menu. Tags são úteis para descoberta e SEO interno, mas podem gerar uma navegação extensa, inconsistente e difícil de compreender.

## Regra de crescimento

O header deve manter aproximadamente cinco ou seis áreas principais. Se novas áreas forem adicionadas, o próximo passo será agrupá-las em um item **Mais**, por exemplo:

`Início · Currículo · Carreira · Emprego · Profissões · Mais`

O item **Mais** poderá conter temas como entrevistas, salários, direitos trabalhistas, cursos e ferramentas. Isso evita que a barra superior fique congestionada em notebooks e telas menores.

## SEO e acessibilidade

Todos os itens devem continuar sendo links HTML rastreáveis. Cada hub precisa ter título, descrição, canonical, breadcrumbs e inclusão no sitemap quando for indexável.

O mega-menu deve preservar suporte a teclado, foco visível, `aria-expanded`, fechamento com `Escape` e fechamento ao clicar fora. Não criar páginas finas apenas para preencher o menu.

## Checklist antes de publicar

- A nova seção tem conteúdo suficiente?
- Todos os links retornam páginas válidas?
- A seção está representada no blog e no sitemap?
- O menu continua legível em desktop e mobile?
- Os testes de lint, build e links internos passaram?
