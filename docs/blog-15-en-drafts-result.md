# EN blog drafts — etapa 1

## Base e escopo

- Branch: `feature/blog-25-en-es-drafts`
- Base: `3442971` (`developer`, já contendo o lote PT-BR e a correção de fonte duplicada)
- Data da implementação e verificação de fontes: `2026-08-11`
- Resultado: 15 traduções `en-US` mantidas como `draft`, sem `publishedAt`
- Novos `articleId`s: 9
- Traduções adicionadas a manifests existentes: 6

## Matriz final

| Brief | articleId | slug | Decisão | Mercado |
|---:|---|---|---|---|
| 26 | `older-worker-resume` | `resume-for-older-workers` | tradução existente | INTL |
| 27 | `resume-after-retirement` | `resume-after-retirement` | novo | INTL |
| 28 | `blue-collar-resume` | `blue-collar-resume` | novo | US |
| 29 | `electrician-resume` | `electrician-resume` | tradução existente | US |
| 30 | `returning-to-work-after-caregiving-resume` | `returning-to-work-after-caregiving-resume` | novo | INTL |
| 31 | `self-employed-resume` | `how-to-list-self-employment-on-resume` | tradução existente | US |
| 32 | `freelance-contract-work-resume` | `freelance-contract-work-on-resume` | novo | US |
| 33 | `career-gap-resume` | `employment-gaps-on-resume` | tradução existente | INTL |
| 34 | `resume-results-without-numbers` | `resume-achievements-without-numbers` | tradução existente | INTL |
| 35 | `select-job-description-keywords` | `tailor-resume-to-job-description` | tradução existente | INTL |
| 36 | `greenhouse-resume-parsing` | `greenhouse-resume-parsing` | novo | US |
| 37 | `lever-resume-parsing` | `lever-resume-parsing` | novo | US |
| 38 | `usajobs-federal-resume` | `usajobs-federal-resume` | novo | US |
| 39 | `uk-cv-vs-us-resume` | `uk-cv-vs-us-resume` | novo | INTL |
| 40 | `canadian-resume-for-newcomers` | `canadian-resume-for-newcomers` | novo | CA |

Todos os manifests usam `source: "notion"`, o `notionPageId` correspondente ao brief e `contentLoader: () => import("./en")`. O registro foi regenerado pelo script oficial.

## Conteúdo e leitura

Os arquivos `en.tsx` têm conteúdo localizado, resposta direta, seções H2, exemplos before/after, checklists, CTA para o Canvas e FAQs no manifesto. A contagem abaixo é a contagem aproximada do arquivo-fonte do draft (inclui rótulos JSX), usada como auditoria de volume inicial; a leitura está configurada como `4 min` para este lote.

| articleId | palavras no arquivo-fonte |
|---|---:|
| `older-worker-resume` | 447 |
| `resume-after-retirement` | 425 |
| `blue-collar-resume` | 419 |
| `electrician-resume` | 420 |
| `returning-to-work-after-caregiving-resume` | 423 |
| `self-employed-resume` | 408 |
| `freelance-contract-work-resume` | 438 |
| `career-gap-resume` | 299 |
| `resume-results-without-numbers` | 425 |
| `select-job-description-keywords` | 381 |
| `greenhouse-resume-parsing` | 423 |
| `lever-resume-parsing` | 412 |
| `usajobs-federal-resume` | 447 |
| `uk-cv-vs-us-resume` | 415 |
| `canadian-resume-for-newcomers` | 429 |

## Fontes e desvios

- Os 15 briefs foram recuperados individualmente do Notion em 2026-08-11.
- Fontes foram reabertas/verificadas para os temas de plataformas e localização, priorizando Greenhouse, Lever, USAJOBS e Canada Job Bank oficiais.
- O brief do USAJOBS pressupunha um limite universal de duas páginas. A documentação atual confirma o limite padrão de duas páginas, mas também informa que alguns anúncios exigem currículo longo. O título, a resposta direta e o corpo registram essa exceção; o anúncio específico continua sendo a autoridade.
- Nenhum URL do brief precisou ser removido por inacessibilidade durante a verificação.
- Não foram adicionadas imagens, redirects, rotas, sitemap, hubs ou hreflang. Drafts continuam fora das superfícies indexáveis.

## Arquivos

- Criados: `EnDraftContent.tsx`, `enDraft.ts`, 9 diretórios/manifests novos e 15 arquivos `en.tsx` no total.
- Modificados: os 6 manifests de traduções equivalentes e `registry.generated.ts`.
- Não houve alteração semântica em traduções PT-BR ou em traduções publicadas já existentes.

## Validação

- `npm run blog:sync` — passou.
- `npm run blog:sync -- --check` — passou.
- `npm test -- --run src/lib/seo/blog.test.ts src/lib/seo/sitemap.test.ts` — passou: 44 testes.
- `npm run build` — passou após remover o artefato `.next` antigo que referenciava a rota inexistente `/en/ats-resume-checker`.
- TypeScript — passou dentro do build limpo; o `npx tsc --noEmit` inicial foi afetado pelo mesmo artefato `.next/dev` stale.
- `git diff --check` — sem erros de whitespace.

## Estado editorial

Há exatamente 15 traduções `en-US`, 9 novos `articleId`s e 15 `notionPageId`s distintos. Todos estão em `draft`, sem `publishedAt`; não aparecem no sitemap, hub, static params, related links públicos ou hreflang publicado. A etapa espanhola não foi iniciada.
