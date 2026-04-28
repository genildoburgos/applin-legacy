# Boas Praticas Frontend MVP (Applin)

## Objetivo
Padronizar o frontend para acelerar entregas do MVP com consistencia visual, tecnica e de experiencia.

## Stack e Diretriz
- `Next.js (App Router)` + `Tailwind CSS v4` + `shadcn/Radix`.
- Estilizacao via utilitarios Tailwind e tokens globais em `front/src/app/globals.css`.
- Reuso maximo de componentes em `front/src/components/ui`.
- Evitar CSS customizado e estilos inline em telas de produto.

## Paleta Clean e Minimalista (Padrao MVP)
- `--background`: `#FFFFFF`
- `--foreground`: `#0F172A`
- `--muted`: `#F8FAFC`
- `--muted-foreground`: `#64748B`
- `--border` e `--input`: `#E2E8F0`
- `--primary`: `#0F172A`
- `--primary-foreground`: `#FFFFFF`
- `--brand`: `#EAB308`
- `--brand-foreground`: `#111827`
- `--destructive`: `#DC2626`
- `--ring`: `#EAB308`

Uso de cor:
- `brand` apenas para CTA principal, destaque ativo, foco e pequenos acentos.
- Base visual neutra em `background/card/muted` + texto `foreground/muted-foreground`.

## Layout, Espacamento e Tipografia
- Container padrao: `container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`.
- Secoes principais: `py-16 md:py-24`.
- Cards e blocos: `rounded-lg` ou `rounded-xl`, borda `border-border`, sombra leve.
- Tipografia:
- Titulos: `font-semibold` + tracking normal.
- Corpo: `text-muted-foreground` para texto de apoio.
- Evitar caixa alta excessiva fora de labels curtas.

## Componentes e Reuso
- Priorizar `Button`, `Input`, `Card`, `Dialog`, `Badge`, `Tooltip` de `src/components/ui`.
- `Button`:
- `variant="default"` para acoes principais sobrias.
- `variant="brand"` para CTA comercial/decisao.
- `variant="outline"` para secundarias.
- Novas interfaces devem compor componentes existentes antes de criar novos.

## Acessibilidade e Responsividade
- Garantir foco visivel (`ring`) e navegacao por teclado.
- Contraste minimo AA em CTA, texto e estados de erro/sucesso.
- Testar breakpoints base em `375`, `768` e `1440` px.
- Evitar texto truncado sem contexto e overflow visual em cards/botoes.

## Checklist de PR (MVP)
- Sem hardcode de cor (`#hex`) em telas principais.
- Sem `style={{ ... }}` para cor, espacamento ou tipografia.
- Uso de tokens semanticos (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-brand`).
- Componentes de `src/components/ui` reutilizados quando possivel.
- `npm run lint` e `npm run build` passando em `front`.

## Escopo de Refatoracao Prioritario
- Rotas criticas do MVP:
- `/`
- `/curriculos` (Landing e Início de Geração)
- `/app` (Dashboard e Geração para Logados)
- `/curriculos/login`
- `/curriculos/cadastro`
- `/curriculos/planos`, `/curriculos/planos/sucesso`, `/curriculos/planos/falha`, `/curriculos/planos/pendente`

## Fora do Escopo MVP (Pos-fase)
- Storybook e catalogo visual completo.
- Plugin adicional de lint focado em Tailwind.
- Refatoracao total de todas as telas legadas nao criticas.
