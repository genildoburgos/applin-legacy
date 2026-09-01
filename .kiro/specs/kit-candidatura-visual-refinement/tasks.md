# Implementation Plan — Kit Candidatura: Refinamento Visual e Estrutural

## Overview

Este plano implementa 3 frentes de melhoria no Kit Candidatura:
1. Padronização do tema para branco profissional (CSS tokens)
2. Alinhamento do modal e footer com o padrão Troca de Titularidade
3. Reestruturação da página `/kitCandidatura` como landing page completa

## Tasks

- [x] 1. Padronizar CSS Tokens para tema branco profissional
  - [x] 1.1 Alterar tokens em `globals.css` (:root)
    - Alterar `--elevated` de `#fff6e6` para `#f8fafc`
    - Alterar `--surface-hover` de `#f9efd9` para `#f1f5f9`
    - Alterar `--muted` de `#f8f1df` para `#f8fafc`
    - Alterar `--muted-foreground` de `#5f728a` para `#64748b`
    - Alterar `--secondary` de `#f3ebd7` para `#f1f5f9`
    - Manter `--primary`, `--brand`, `--ring`, `--accent` inalterados (dourado como accent)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 1.2 Alterar tokens do dark mode (se existirem)
    - Ajustar os mesmos tokens para tons slate escuros em vez de amarelados
    - _Requirements: 1.8_

  - [x] 1.3 Verificar componentes que dependiam dos tons amarelados
    - Revisar se algum componente existente (fora do kit-candidatura) quebrou visualmente
    - Corrigir quaisquer usos explícitos de tokens que agora são neutros
    - _Requirements: 1.9_

- [x] 2. Refatorar StepNavigation para padrão Troca Titularidade
  - [x] 2.1 Refatorar `StepNavigation.tsx` com layout vertical
    - Layout: `flex flex-col gap-2` dentro do sticky footer
    - Botão Continuar: `h-12 w-full font-bold bg-brand text-brand-foreground`
    - Botão Voltar: `h-12 w-full variant="outline" border-slate-300`
    - Footer: `sticky bottom-0 z-10 border-t border-slate-200 bg-white px-5 py-4`
    - Ordem: Continuar no topo, Voltar abaixo (como TitularidadeFlowModal)
    - Disabled state: `disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 3. Refatorar KitCandidaturaModal para padrão visual Troca Titularidade
  - [x] 3.1 Ajustar classes do modal shell
    - Header: `sticky top-0 z-10 border-b border-slate-200 bg-white px-5 py-3`
    - Título: `text-lg font-bold text-slate-900`
    - Body: `flex-1 overflow-y-auto` com children em `p-5 text-slate-700`
    - Backdrop: `bg-black/50 backdrop-blur-sm`
    - Modal container: `bg-white shadow-2xl border border-slate-200`
    - Desktop: `max-h-[96vh] sm:max-w-2xl rounded-2xl`
    - Mobile: `h-[100dvh] w-full rounded-none`
    - Remover qualquer fundo amarelo/creme interno
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

- [x] 4. Refatorar opções de seleção (Situation/Experience Steps)
  - [x] 4.1 Atualizar classes de opções em SituationStep e ExperienceStep
    - Não selecionado: `border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50`
    - Selecionado: `border-brand bg-brand/5 ring-1 ring-brand/30 font-medium text-slate-900`
    - Remover `bg-brand/10` (amarelo visível demais)
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 4.2 Padronizar inputs e textareas
    - Classes: `border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25`
    - Labels: `text-[0.95rem] font-semibold text-slate-900`
    - Helper text: `text-sm text-slate-600`
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 5. Checkpoint - Verificar visual e testes passam
  - Rodar `npm run test` e `npm run lint`
  - Verificar que nenhum componente existente quebrou

- [x] 6. Reestruturar página `/kitCandidatura` como landing page
  - [x] 6.1 Criar componente HeroSection
    - Background: `bg-gradient-to-br from-slate-50 to-white` com padding generoso
    - Título h1: `text-3xl md:text-5xl font-bold text-foreground`
    - Subtítulo: `text-base md:text-lg text-muted-foreground max-w-2xl`
    - CTA button ou scroll indicator
    - _Requirements: 4.1_

  - [x] 6.2 Refatorar KitCandidaturaStartSection para grid 2 colunas
    - Container: `rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm lg:grid-cols-[1.05fr_0.95fr]`
    - Coluna esquerda: badge, título h2, parágrafo, card com Shield icon
    - Coluna direita: form dentro de card `bg-slate-50/85 rounded-3xl border`
    - Botão submit: `h-12 w-full font-bold bg-brand text-brand-foreground`
    - _Requirements: 4.2, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 6.3 Criar componente ComoFuncionaSection
    - 4 cards: (1) Envie seu currículo — Upload icon, (2) IA analisa — Sparkles icon, (3) Pague e receba — CreditCard icon, (4) Candidatura pronta — CheckCircle2 icon
    - Grid: `grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4`
    - Card style: `rounded-2xl border border-slate-200 bg-white p-6 shadow-sm`
    - Icon em cor brand, título `font-semibold text-slate-900`, descrição `text-sm text-slate-600`
    - _Requirements: 4.3, 4.6, 4.7_

  - [x] 6.4 Criar componente FaqSection
    - Grid 2 colunas: texto à esquerda + FAQ details à direita
    - Details: `rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white`
    - Summary: `font-semibold text-slate-900` com ChevronDown rotacionável
    - Perguntas pré-definidas sobre o Kit Candidatura
    - _Requirements: 4.4, 4.6, 4.7_

  - [x] 6.5 Montar página completa
    - Importar e compor: HeroSection → StartSection → ComoFuncionaSection → FaqSection
    - Main wrapper: `min-h-screen bg-linear-to-b from-white to-slate-50`
    - _Requirements: 4.5, 4.8_

- [x] 7. Final checkpoint
  - Rodar `npm run test` e `npm run lint`
  - Verificar responsividade em mobile/desktop
  - Confirmar que NENHUMA cor hardcoded azul omnilink ou amarelo-creme aparece

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "2.1"] },
    { "id": 2, "tasks": ["3.1", "4.1", "4.2"] },
    { "id": 3, "tasks": ["5"] },
    { "id": 4, "tasks": ["6.1", "6.2", "6.3", "6.4"] },
    { "id": 5, "tasks": ["6.5"] },
    { "id": 6, "tasks": ["7"] }
  ]
}
```

## Notes

- Referência principal: `site_omnilink/src/features/troca-titularidade/` (modal, page, storage, steps)
- Referência CSS: `site_omnilink/src/components/ui/titularidadeFlowModal.tsx` (layout modal, footer)
- Referência página: `site_omnilink/src/app/trocaTitularidade/page.tsx` (seções, grid, FAQ)
- Manter preços via `@/lib/billing` — nunca hardcode
- Ícones apenas `lucide-react`
- ZERO `#1d71b8` (azul Omnilink) — usar tokens Applin (`bg-brand`, `text-brand`)
- ZERO `#f9b233` (amarelo Omnilink) — usar tokens Applin
