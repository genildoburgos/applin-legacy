# Plano de Implementação — Controle de Posts e SEO no Painel Admin

## 1. Objetivo

Criar uma área centralizada no painel administrativo do Applin para acompanhar, filtrar e priorizar todos os artigos do blog, seguindo o padrão visual e estrutural já usado em `apps/front/src/app/admin`.

A primeira versão deve ajudar a responder:

- quais artigos estão publicados ou em rascunho;
- quais traduções existem;
- quais posts precisam de revisão;
- quais estão recebendo impressões ou cliques;
- quais são oportunidades de otimização;
- quais conteúdos devem ser observados antes de escalar;
- quais novos artigos fazem sentido criar.

Esta primeira fase será **read-only para o conteúdo editorial**. O painel não deve alterar manifests, corpos TSX ou publicar diretamente no repositório.

---

## 2. Contexto atual do projeto

O blog já utiliza:

- artigos organizados por `articleId`;
- manifests por artigo;
- traduções por locale;
- registro gerado com `npm run blog:sync`;
- criação de artigos com `npm run blog:new`;
- status `draft` e `published`;
- clusters editoriais;
- prioridade editorial;
- papel de conteúdo `pillar` ou `satellite`;
- palavra-chave principal e secundárias;
- mercado-alvo;
- fontes;
- FAQs;
- relacionamentos entre artigos;
- rotas localizadas em PT, EN e ES;
- metadata, sitemap e JSON-LD.

O painel admin atual:

- usa uma única página;
- controla o conteúdo por `activeTab`;
- possui sidebar desktop e mobile;
- já tem abas como Geral, Aquisição, Funil, Transações, IA e Logs;
- usa componentes autônomos como `AcquisitionDashboard`;
- utiliza `adminRequest()` para chamadas autenticadas ao backend.

A nova feature deve seguir esse padrão, mas sem aumentar o acoplamento do hook global `useAdminDashboard`.

---

## 3. Escopo da primeira versão

### Incluído

- nova aba `Blog & SEO`;
- catálogo automático de todos os artigos e traduções;
- cartões de resumo;
- tabela central com filtros;
- indicadores de saúde editorial;
- importação manual de CSV do Google Search Console;
- cruzamento de métricas por URL;
- identificação de quick wins;
- ações de abrir, copiar e inspecionar;
- persistência local do último relatório importado;
- testes unitários das regras principais;
- documentação da funcionalidade.

### Fora de escopo

- CMS;
- editor de corpo do artigo;
- edição direta de manifests;
- criação automática de branch ou Pull Request;
- integração com API do Google Search Console;
- integração runtime com Notion;
- banco de dados novo;
- edição de Markdown ou MDX;
- publicação direta em `main` ou `developer`;
- atualização automática de datas;
- geração automática de novos conteúdos;
- alteração do backend NestJS nesta fase.

---

## 4. Arquitetura recomendada

### 4.1. Nova aba

Adicionar ao painel uma categoria:

```text
Conteúdo & SEO
└── Blog & SEO
```

Novo componente principal:

```text
apps/front/src/app/admin/components/BlogSeoTab.tsx
```

Esse componente deve controlar seus próprios:

- estados;
- filtros;
- carregamento;
- importação de CSV;
- erros;
- ordenação;
- persistência local.

Não adicionar os estados do blog dentro de `useAdminDashboard`.

---

### 4.2. Centralizar a navegação do admin

Criar:

```text
apps/front/src/app/admin/lib/adminNavigation.ts
```

Esse arquivo deve definir:

```ts
export type AdminTabId =
  | "general"
  | "transactions"
  | "funnel"
  | "acquisition"
  | "blog"
  | "leads"
  | "candidates"
  | "emails"
  | "ai"
  | "logs"
  | "vps"
  | "requests"
  | "notifications";
```

E uma configuração única:

```ts
export const ADMIN_NAV_SECTIONS = [
  {
    title: "Métricas & Negócios",
    items: [],
  },
  {
    title: "Conteúdo & SEO",
    items: [
      {
        id: "blog",
        label: "Blog & SEO",
        title: "Monitoramento do Blog",
        description: "Inventário editorial, saúde SEO e desempenho dos artigos.",
      },
    ],
  },
  {
    title: "IA & Operações",
    items: [],
  },
  {
    title: "Sistema & Infra",
    items: [],
  },
];
```

A mesma configuração deve alimentar:

- sidebar desktop;
- drawer mobile;
- título da aba;
- descrição da aba;
- renderização do componente ativo.

Objetivo: evitar duplicação de navegação.

---

## 5. Catálogo editorial

Criar:

```text
apps/front/src/app/admin/lib/blogAdminCatalog.ts
```

Função principal:

```ts
getAdminBlogCatalog()
```

Ela deve ler `BLOG_ARTICLES` e produzir apenas dados serializáveis.

### Tipo esperado

```ts
export interface AdminBlogPostRow {
  articleId: string;
  locale: BlogLocale;
  slug: string;
  url: string;
  title: string;
  status: "draft" | "published";

  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  priority: BlogEditorialPriority;
  contentRole: BlogContentRole;
  parentPillarId?: string;
  targetMarket: BlogTargetMarket;

  primaryKeyword: string;
  secondaryKeywords: readonly string[];

  publishedAt: string;
  updatedAt: string;
  reviewedAt?: string;

  sourceCount: number;
  faqCount: number;
  relatedCount: number;
  translationCount: number;
  hasContent: boolean;

  manifestPath: string;
  githubUrl?: string;
}
```

### Regras

Não incluir no DTO:

- `contentLoader`;
- corpo TSX;
- conteúdo integral das fontes;
- objetos que não sejam serializáveis.

A lista deve ser derivada automaticamente do registro atual. Não manter lista manual paralela.

---

## 6. Interface da aba

## 6.1. Cabeçalho

Mostrar:

- título `Monitoramento do Blog`;
- descrição curta;
- data da última importação do Search Console;
- botão `Atualizar`;
- botão `Importar Search Console`;
- botão `Novo artigo`.

O botão `Novo artigo` não cria arquivos nesta fase. Ele abre um modal com:

- `articleId`;
- locale;
- cluster;
- papel editorial;
- prioridade.

Ao confirmar, gerar e copiar um comando como:

```bash
npm run blog:new -- --article-id=novo-artigo --locales=pt-BR
```

Também exibir um checklist de próximos passos:

1. preencher manifest;
2. escrever conteúdo;
3. revisar fontes;
4. executar `npm run blog:sync`;
5. executar testes;
6. abrir Pull Request.

---

## 6.2. Cartões de resumo

Mostrar no topo:

- artigos-base;
- traduções publicadas;
- rascunhos;
- precisam de revisão;
- pilares;
- satélites;
- clusters ativos;
- mercados cobertos.

Os valores devem ser calculados a partir do catálogo.

---

## 6.3. Filtros

Adicionar:

- busca por título, slug, `articleId` ou palavra-chave;
- locale;
- status;
- cluster;
- prioridade;
- papel editorial;
- mercado;
- saúde;
- período de publicação;
- apenas com métricas;
- apenas sem métricas.

---

## 6.4. Tabela principal

Colunas:

- artigo;
- idioma;
- status;
- cluster;
- prioridade;
- papel;
- palavra-chave;
- publicação;
- atualização;
- impressões;
- cliques;
- CTR;
- posição;
- saúde;
- ações.

### Ações por linha

- abrir artigo;
- copiar URL;
- copiar `articleId`;
- copiar slug;
- copiar caminho do manifest;
- abrir manifest no GitHub;
- copiar comando de criação;
- ver detalhes.

---

## 6.5. Drawer ou modal de detalhes

Ao abrir um artigo, mostrar:

### Editorial

- título;
- slug;
- locale;
- status;
- cluster;
- intenção;
- prioridade;
- papel;
- pilar;
- mercado;
- palavra-chave principal;
- palavras-chave secundárias;
- traduções disponíveis;
- artigos relacionados;
- destino comercial.

### Saúde

- fontes;
- FAQ;
- relações;
- revisão;
- conteúdo carregável;
- avisos.

### Métricas

- cliques;
- impressões;
- CTR;
- posição média;
- data do relatório;
- classificação;
- recomendação.

---

## 7. Importação manual do Search Console

Criar:

```text
apps/front/src/app/admin/components/blog/SearchConsoleCsvImport.tsx
apps/front/src/app/admin/lib/searchConsoleCsv.ts
```

### Fluxo

1. usuário exporta CSV do Search Console;
2. seleciona o arquivo no painel;
3. parser detecta as colunas;
4. URLs são normalizadas;
5. métricas são associadas aos artigos;
6. URLs sem correspondência são exibidas;
7. snapshot é salvo no navegador.

### Colunas aceitas

Português:

- Página;
- Cliques;
- Impressões;
- CTR;
- Posição.

Inglês:

- Page;
- Clicks;
- Impressions;
- CTR;
- Position.

### Tipo

```ts
export interface SearchConsolePageMetric {
  url: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}
```

### Normalização

Remover:

- domínio;
- query string;
- hash;
- barra final duplicada.

Exemplo:

```text
https://applin.com.br/blog/curriculo-para-servicos-gerais?x=1
```

deve virar:

```text
/blog/curriculo-para-servicos-gerais
```

### Persistência inicial

Salvar em:

```text
localStorage:
applin_admin_blog_gsc_snapshot_v1
```

Snapshot:

```ts
interface BlogSearchConsoleSnapshot {
  importedAt: string;
  fileName: string;
  periodLabel?: string;
  metrics: SearchConsolePageMetric[];
  unmatchedUrls: string[];
}
```

Exibir aviso:

> Os dados importados ficam somente neste navegador.

---

## 8. Saúde editorial

Criar:

```text
apps/front/src/app/admin/lib/blogHealth.ts
```

### Tipo

```ts
export type BlogHealthStatus =
  | "healthy"
  | "opportunity"
  | "needs-review"
  | "draft"
  | "unmeasured";
```

### Resultado

```ts
export interface BlogHealthResult {
  status: BlogHealthStatus;
  score: number;
  reasons: string[];
  recommendations: string[];
}
```

### Alertas estruturais

- published sem fontes;
- published sem artigos relacionados;
- satélite sem pilar;
- ausência de `reviewedAt`;
- revisão antiga;
- tradução em draft;
- sem conteúdo carregável;
- palavra-chave principal repetida;
- prioridade A sem revisão recente;
- artigo published sem FAQ quando o tema claramente exige FAQ;
- artigo sem destino comercial;
- ausência de versão para mercado planejado.

### Alertas de desempenho

```ts
export const BLOG_SEO_THRESHOLDS = {
  minImpressionsForCtrReview: 20,
  lowCtrThreshold: 0.01,
  quickWinPositionStart: 8,
  quickWinPositionEnd: 30,
  staleAfterDays: 90,
};
```

Regras:

- muitas impressões e zero cliques → revisar title e description;
- posição entre 8 e 30 → quick win;
- cliques existentes → conteúdo com validação inicial;
- poucas impressões → observar;
- sem dados → não medido;
- artigo recente não deve ser classificado como fraco automaticamente.

---

## 9. Blocos de decisão

Na aba, mostrar três listas.

### Otimizar agora

Critérios:

- impressões suficientes;
- CTR baixo;
- posição entre 8 e 30;
- artigo publicado;
- sem erro estrutural grave.

### Revisar conteúdo

Critérios:

- fontes ausentes;
- relações incompletas;
- revisão antiga;
- pilar ausente;
- palavra-chave duplicada;
- tradução incompleta.

### Observar

Critérios:

- artigo novo;
- pouca amostra;
- poucas impressões;
- nenhum erro grave.

Essas listas devem ser geradas por funções puras, não por regras espalhadas nos componentes.

---

## 10. Componentes sugeridos

```text
apps/front/src/app/admin/components/
├── BlogSeoTab.tsx
└── blog/
    ├── BlogOverviewCards.tsx
    ├── BlogPostsTable.tsx
    ├── BlogHealthBadge.tsx
    ├── BlogSeoOpportunities.tsx
    ├── BlogPostDetails.tsx
    ├── SearchConsoleCsvImport.tsx
    └── NewBlogArticleCommand.tsx
```

Hooks:

```text
apps/front/src/app/admin/hooks/useBlogSeoDashboard.ts
```

Lib:

```text
apps/front/src/app/admin/lib/
├── adminNavigation.ts
├── blogAdminCatalog.ts
├── blogHealth.ts
└── searchConsoleCsv.ts
```

Tipos:

```text
apps/front/src/app/admin/types.ts
```

---

## 11. Hook da feature

Criar:

```ts
useBlogSeoDashboard()
```

Responsabilidades:

- carregar catálogo;
- ler snapshot local;
- aplicar filtros;
- ordenar;
- importar CSV;
- persistir snapshot;
- recalcular saúde;
- gerar listas de decisão;
- expor métricas resumidas.

Não usar chamadas de backend nesta primeira fase.

---

## 12. Testes

Adicionar testes para:

### Catálogo

- todos os manifests aparecem;
- todas as traduções aparecem;
- URLs são corretas por locale;
- `contentLoader` não vaza;
- tradução count está correto;
- caminhos de manifest estão corretos.

### CSV

- colunas PT;
- colunas EN;
- CTR em percentual;
- números com vírgula;
- normalização de URL;
- query string removida;
- hash removido;
- URLs desconhecidas;
- arquivo inválido.

### Saúde

- published sem fontes;
- satélite sem pilar;
- artigo novo com poucas impressões;
- quick win;
- CTR baixo;
- artigo validado;
- draft;
- sem métricas;
- revisão antiga.

### Navegação

- aba aparece no desktop;
- aba aparece no mobile;
- título e descrição corretos;
- renderização do componente correto.

---

## 13. Critérios de aceite

- todos os 19 artigos-base aparecem automaticamente;
- todas as traduções aparecem por locale;
- novos manifests entram após `blog:sync` e novo build;
- nenhuma lista manual paralela é criada;
- tabela funciona em desktop e mobile;
- filtros funcionam;
- CSV do Search Console é importado;
- métricas são associadas por URL;
- URLs desconhecidas são exibidas;
- saúde editorial é calculada;
- listas `Otimizar`, `Revisar` e `Observar` funcionam;
- nenhum arquivo editorial é alterado;
- nenhum segredo é colocado no frontend;
- nenhum backend novo é criado;
- lint, TypeScript, testes e build passam.

---

## 14. Próximas fases

## Fase 2 — Persistência e Search Console automático

Somente depois de validar o MVP:

- endpoint backend;
- credenciais seguras;
- API do Search Console;
- snapshots históricos;
- comparação de períodos;
- gráficos de evolução;
- métricas por consulta;
- persistência centralizada.

## Fase 3 — Edição de manifests via GitHub

Fluxo:

```text
Painel
→ formulário editorial
→ backend autenticado
→ branch
→ alteração do manifest
→ blog:sync
→ Pull Request draft
→ revisão
→ merge
```

Permitir editar inicialmente:

- title;
- description;
- status;
- cluster;
- prioridade;
- palavra-chave;
- mercado;
- relações;
- datas;
- CTA.

Nunca escrever diretamente em `main`.

## Fase 4 — Editor de conteúdo

Avaliar somente quando necessário:

- blocos estruturados;
- Markdown;
- MDX;
- preview;
- validação editorial;
- revisão de tradução.

Não migrar o blog atual antes de o painel provar valor.

---

## 15. Sequência recomendada de implementação

### PR 1

- centralizar navegação;
- adicionar aba;
- catálogo;
- filtros;
- tabela;
- saúde editorial;
- testes.

### PR 2

- importação CSV;
- persistência local;
- métricas;
- quick wins;
- listas de decisão;
- testes.

### PR 3 futuro

- integração automática com Search Console.

### PR 4 futuro

- criação e edição via GitHub Pull Request.

---

## 16. Comandos de validação

Em `apps/front`:

```bash
npm run blog:sync
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

Não considerar deployment ignorado da Vercel como build validado.

---

## 17. Entrega esperada do agent

Ao concluir, o agent deve apresentar:

1. arquivos criados;
2. arquivos alterados;
3. arquitetura adotada;
4. funcionamento da nova aba;
5. métricas disponíveis;
6. regras de saúde;
7. comportamento do CSV;
8. limitações;
9. testes executados;
10. resultado real do build;
11. próximos passos recomendados.
