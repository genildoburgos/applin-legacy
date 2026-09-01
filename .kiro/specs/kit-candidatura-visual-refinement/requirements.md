# Requirements Document — Kit Candidatura: Refinamento Visual e Estrutural

## Introduction

Este documento especifica os requisitos para o refinamento visual e estrutural do fluxo "Kit Candidatura" (`/kitCandidatura`) no frontend Applin (`apps/front`). O objetivo é:

1. **Padronizar a paleta de cores do projeto** — substituir o amarelo-creme atual por um branco profissional limpo, mantendo o amarelo/dourado apenas como accent em botões e progress bar.
2. **Alinhar o layout do modal e botões de navegação** ao padrão do fluxo de Troca de Titularidade (site_omnilink) — botões Voltar/Continuar fixos no rodapé, full-width, empilhados, com o mesmo CSS e comportamento.
3. **Criar a página landing do Kit Candidatura** com seções informativas (Como funciona, Para começar, FAQ) seguindo o modelo estrutural da página `/trocaTitularidade` do site_omnilink.

## Glossary

- **Kit_Page**: A página `/kitCandidatura` com seções informativas + start section
- **Flow_Modal**: O modal step-by-step do Kit Candidatura existente
- **Fixed_Footer**: O rodapé sticky do modal com botões Voltar e Continuar empilhados (full-width)
- **Troca_Titularidade_Modal**: O componente `TitularidadeFlowModal` do site_omnilink usado como referência visual
- **Professional_White_Theme**: O tema visual branco limpo com tons de slate para texto e bordas

## Requirements

### Requirement 1: Tema Branco Profissional — CSS Tokens

**User Story:** Como designer, quero que o projeto Applin use um tema base branco profissional (não amarelo-creme), para transmitir profissionalismo e limpeza visual.

#### Acceptance Criteria

1. A variável `--background` no `:root` de `globals.css` SHALL ser alterada de `#ffffff` (manter) mas `--surface` SHALL ser `#ffffff`, `--elevated` SHALL ser `#f8fafc` (slate-50), `--surface-hover` SHALL ser `#f1f5f9` (slate-100)
2. A variável `--muted` SHALL ser alterada de `#f8f1df` (amarelo-creme) para `#f8fafc` (slate-50/neutro)
3. A variável `--muted-foreground` SHALL ser alterada de `#5f728a` para `#64748b` (slate-500 padrão)
4. A variável `--secondary` SHALL ser alterada de `#f3ebd7` (amarelo claro) para `#f1f5f9` (slate-100)
5. A variável `--secondary-foreground` SHALL permanecer mapeada ao `--text-primary`
6. As variáveis `--primary`, `--brand`, `--ring`, `--accent` SHALL permanecer com os valores dourados atuais (esses são accent, não fundo)
7. A variável `--card` SHALL mapear para `#ffffff` e `--popover` SHALL mapear para `#ffffff`
8. AS variáveis de dark mode correspondentes SHALL ser ajustadas para manter contraste (fundo escuro neutro em vez de tom amarelado)
9. NENHUM componente fora de botões primários e progress bar SHALL ter fundo amarelo/dourado visível — cards, inputs e seções usam branco ou slate neutro

### Requirement 2: Footer Fixo do Modal — Padrão Troca Titularidade

**User Story:** Como usuário, quero que os botões Voltar e Continuar do modal estejam sempre visíveis no rodapé fixo, em layout full-width empilhado, igual ao fluxo de Troca de Titularidade.

#### Acceptance Criteria

1. O componente `StepNavigation.tsx` SHALL renderizar os botões em layout **vertical empilhado** (flex-col), com o botão "Continuar" primeiro (topo) e "Voltar" abaixo
2. O botão "Continuar" SHALL ocupar **100% da largura** (`w-full`), ter altura mínima de 48px (`h-12`), background na cor primária do brand (`bg-brand` / `bg-[#1d71b8]` se omnilink, `bg-brand` para applin), texto branco, e `font-bold`
3. O botão "Voltar" SHALL ocupar **100% da largura** (`w-full`), ter altura mínima de 48px (`h-12`), variante `outline` (borda + fundo transparente), texto na cor foreground
4. O footer SHALL ter `position: sticky`, `bottom: 0`, `z-index: 10`, borda superior `border-t border-slate-200`, fundo branco (`bg-white`), e padding `px-5 py-4`
5. QUANDO não houver botão "Voltar" (step 1), o footer SHALL exibir apenas o botão "Continuar" full-width
6. O footer SHALL permanecer visível mesmo que o conteúdo do step tenha scroll longo
7. O padrão SHALL ser idêntico visualmente ao footer dos modais do fluxo `TitularidadeFlowModal` (referência: `NewTitularModal`, `ReviewTitularidadeModal`)

### Requirement 3: Layout do Modal — Alinhado com Troca Titularidade

**User Story:** Como usuário, quero que o modal do Kit Candidatura tenha o mesmo padrão visual do modal de Troca de Titularidade: header com título azul/brand bold, progress bar abaixo, X no canto, corpo scrollável, e footer fixo.

#### Acceptance Criteria

1. O header do modal SHALL ter: título em `text-lg font-bold text-foreground` (não azul hardcoded), progress bar logo abaixo com separação `mt-2`, e botão X no canto superior direito com `aria-label="Fechar"`
2. O header SHALL ter `sticky top-0 z-10`, borda inferior `border-b border-slate-200`, e fundo branco `bg-white`
3. O corpo do modal SHALL ter `flex-1 overflow-y-auto` com padding `p-5` no conteúdo
4. O modal SHALL usar o componente `TitularidadeFlowModal` como referência para dimensões: full-screen sheet no mobile (`h-[100dvh] w-full rounded-none`), dialog centrado no desktop (`max-h-[96vh] sm:max-w-2xl rounded-2xl`)
5. O modal SHALL ter backdrop `bg-black/50 backdrop-blur-sm`
6. O modal SHALL ter sombra `shadow-2xl` e borda `border border-slate-200`
7. O modal NÃO SHALL conter nenhum fundo amarelo/creme em nenhum elemento interno

### Requirement 4: Página Landing com Seções Informativas

**User Story:** Como usuário, quero ver uma página completa em `/kitCandidatura` com seções explicativas sobre o produto antes da start section, para entender o que estou contratando.

#### Acceptance Criteria

1. A página SHALL conter uma seção hero no topo com título principal (h1), subtítulo explicativo, e gradiente ou imagem de fundo
2. A página SHALL conter a `KitCandidaturaStartSection` (formulário de email) renderizada após o hero, com o mesmo layout de card arredondado usado no `TitularidadeStartSection` (grid 2 colunas no desktop: texto à esquerda, form à direita)
3. A página SHALL conter uma seção "Como funciona" com 4 cards em grid (1 col mobile, 2 col tablet, 4 col desktop), cada card com ícone (lucide-react), título e descrição, usando o mesmo pattern de `comoFunciona` da página `/trocaTitularidade`
4. A página SHALL conter uma seção de FAQ com perguntas expandíveis usando `<details>/<summary>`, com o mesmo layout grid (text esquerda + FAQs direita) da página `/trocaTitularidade`
5. A página SHALL ter fundo `bg-linear-to-b from-white to-slate-50` (gradiente branco para slate-50)
6. TODAS as seções SHALL usar espaçamento `max-w-7xl mx-auto px-6 my-10`
7. Os cards SHALL usar `rounded-2xl border border-slate-200 bg-white p-6 shadow-sm`
8. NENHUM elemento da página SHALL usar cores Omnilink (`#1d71b8`, `#f9b233`) — usar tokens Applin (`text-brand`, `bg-brand`)

### Requirement 5: Start Section — Layout 2 Colunas

**User Story:** Como usuário, quero que a seção de início siga o padrão do TitularidadeStartSection: texto explicativo à esquerda e formulário à direita em um card destacado.

#### Acceptance Criteria

1. A start section SHALL renderizar em grid `lg:grid-cols-[1.05fr_0.95fr]` (texto 55% | form 45%) no desktop
2. O lado esquerdo SHALL conter: badge/tag com nome do produto, título h2 bold, parágrafo descritivo, e um card informativo com ícone Shield
3. O lado direito SHALL conter o formulário de email dentro de um card com fundo `bg-slate-50/85` e `rounded-3xl border border-slate-200`
4. O container SHALL usar `rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm md:p-7 lg:p-10`
5. O botão de submit SHALL ter estilo `h-12 w-full font-bold bg-brand text-brand-foreground shadow-[0_6px_14px_rgba(var(--brand-rgb),0.22)]`

### Requirement 6: Opções de Seleção (Situation/Experience) — Estilo Limpo

**User Story:** Como usuário, quero que as opções de seleção no wizard tenham visual branco limpo: borda slate, sem fundo amarelo-creme quando selecionado, apenas borda brand + fundo brand/5.

#### Acceptance Criteria

1. AS opções não selecionadas SHALL ter: `border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50`
2. A opção selecionada SHALL ter: `border-brand bg-brand/5 ring-1 ring-brand/30 font-medium`
3. NENHUMA opção SHALL usar `bg-brand/10` amarelado — usar `bg-brand/5` (quase imperceptível) combinado com a borda como indicador principal
4. O texto das opções SHALL ser `text-slate-900` (não selecionado) e `text-slate-900 font-medium` (selecionado)

### Requirement 7: Consistência de Input Fields

**User Story:** Como usuário, quero que os campos de input tenham o visual profissional: borda slate-300, fundo branco, focus com ring na cor brand.

#### Acceptance Criteria

1. TODOS os inputs e textareas no flow SHALL usar: `border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25`
2. Os labels SHALL usar `text-[0.95rem] font-semibold text-slate-900`
3. As mensagens de erro inline SHALL usar `text-destructive text-sm`
4. As mensagens auxiliares SHALL usar `text-sm text-slate-600`
