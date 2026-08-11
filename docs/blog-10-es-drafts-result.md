# ES blog drafts — etapa 2

## Base e escopo

- Branch: `feature/blog-25-en-es-drafts`
- SHA inicial: `0138554` (`feat(blog): add 15 localized English drafts`)
- SHA final: `9581f2c4ad3c36c9b466b89cda9c127726bb2384`
- Data de recuperação/verificação das fontes: `2026-08-11`
- Resultado: 10 traduções `es-ES` mantidas como `draft`, sem `publishedAt`
- Equivalências em manifests existentes: 7
- Novos `articleId`s: 3

## Matriz final

| Brief | articleId | slug | Decisão | Mercado |
|---:|---|---|---|---|
| 41 | `electrician-resume` | `curriculum-electricista` | tradução existente | LATAM |
| 42 | `older-worker-resume` | `curriculum-mayores-de-50` | tradução existente | LATAM |
| 43 | `return-to-work-resume` | `curriculum-volver-al-mercado-laboral` | tradução existente | LATAM |
| 44 | `self-employed-resume` | `trabajo-autonomo-en-curriculum` | tradução existente | ES |
| 45 | `career-gap-resume` | `laguna-laboral-curriculum` | tradução existente | LATAM |
| 46 | `administrative-assistant-resume` | `curriculum-auxiliar-administrativo` | tradução existente | ES |
| 47 | `production-assistant-resume` | `curriculum-operario-produccion` | tradução existente | LATAM |
| 48 | `cashier-salesperson-resume` | `curriculum-cajero-vendedor` | novo | LATAM |
| 49 | `colombia-resume` | `como-hacer-hoja-de-vida-colombia` | novo | LATAM |
| 50 | `europass-cv-vs-local-resume` | `europass-cv-o-curriculum` | novo | ES |

Os 10 manifests usam `source: "notion"`, `contentLoader: () => import("./es")`, `status: "draft"` e os `notionPageId`s dos briefs. A pauta 48 ficou em um artigo combinado próprio, sem ser anexada a `cashier-resume` ou `retail-salesperson-resume`, conforme a decisão da spec.

## Conteúdo e leitura

Os arquivos `es.tsx` têm espanhol localizado, resposta direta, cinco H2, exemplo antes/después, checklist de adaptação, CTA para `/es/canvas` e FAQs no manifesto. A contagem é do arquivo-fonte do draft e inclui rótulos JSX; o `readingTime` está em `4 min` para este lote.

| articleId | palavras no arquivo-fonte |
|---|---:|
| `electrician-resume` | 388 |
| `older-worker-resume` | 383 |
| `return-to-work-resume` | 372 |
| `self-employed-resume` | 365 |
| `career-gap-resume` | 345 |
| `administrative-assistant-resume` | 359 |
| `production-assistant-resume` | 349 |
| `cashier-salesperson-resume` | 379 |
| `colombia-resume` | 405 |
| `europass-cv-vs-local-resume` | 390 |

## Fontes e desvios

- Os 10 briefs foram recuperados individualmente do Notion em 2026-08-11.
- As fontes editoriais foram reabertas na mesma data. Alguns sites de terceiros retornaram erro ou conteúdo incompleto; quando isso ocorreu, o conteúdo usou apenas recomendações gerais sustentadas por fontes acessíveis do mesmo conjunto, National Careers Service, Europass, SENA e referências colombianas listadas no brief.
- A redação evita tratar licenças elétricas, regras de dados pessoais, foto ou formato como universais para todos os países hispanófonos.
- Pauta 49 separa candidatura privada de formulário ou convocatória oficial colombiana e orienta seguir a fonte da entidade.
- Pauta 50 distingue Europass solicitado por instituição de um CV local para empresa privada.
- Nenhum redirect, imagem, sitemap, hub, rota ou publicação foi alterado.

## Arquivos

- Criados: `EsDraftContent.tsx`, `esDraft.ts`, 10 arquivos `es.tsx` e 3 manifests novos.
- Modificados: 7 manifests existentes e `registry.generated.ts`.
- Conteúdo PT-BR, EN e traduções publicadas não foi alterado semanticamente.

## Validação

- `npm run blog:sync` — passou.
- `npm run blog:sync -- --check` — passou.
- `npx tsc --noEmit --incremental false` — passou.
- `npm test -- --run src/lib/seo/blog.test.ts src/lib/seo/sitemap.test.ts` — passou: 44 testes.
- `npm run build` — passou; TypeScript, geração estática e páginas concluídos.
- `git diff --check` — sem erros de whitespace.
- Auditoria editorial: 10 traduções ES, 3 novos IDs, 10 slugs únicos, 10 loaders, 10 `notionPageId`s únicos, sem TODO/Lorem/placeholder/seção vazia.

## Totais finais

Com a base PT-BR e a etapa EN anteriores: 34 traduções PT-BR, 18 EN e 13 ES; 46 `articleId`s no registro; 25 traduções publicadas e 40 drafts. A contagem de publicadas permaneceu inalterada. Nenhum draft ES aparece em sitemap, hubs, static params ou hreflang público.
