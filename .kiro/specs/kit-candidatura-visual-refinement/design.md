# Design Document — Kit Candidatura: Refinamento Visual e Estrutural

## Overview

Este refinamento adapta o Kit Candidatura para usar um tema branco profissional (sem amarelo-creme), alinha o layout do modal/botões exatamente ao padrão do fluxo de Troca de Titularidade (site_omnilink), e transforma a página `/kitCandidatura` numa landing page com seções informativas.

### Decisões de Design

1. **Tema branco profissional** — `--muted`, `--secondary`, `--elevated` mudam de tons amarelados para neutros (slate). O brand amarelo/dourado permanece apenas em botões, progress bar e accent marks.
2. **Footer fixo com botões empilhados** — Replica exatamente o pattern do `TitularidadeFlowModal`: botão primário (Continuar) full-width no topo + botão outline (Voltar) full-width abaixo.
3. **Página landing** — Seguindo a estrutura de `/trocaTitularidade`: hero → start section (2 colunas) → como funciona (4 cards) → para começar + info → FAQ → footer.

---

## Mudanças nos CSS Tokens (`globals.css`)

### `:root` (light mode) — Antes vs Depois

| Variável | Antes | Depois |
|----------|-------|--------|
| `--surface` | `#ffffff` | `#ffffff` (mantém) |
| `--elevated` | `#fff6e6` | `#f8fafc` |
| `--surface-hover` | `#f9efd9` | `#f1f5f9` |
| `--muted` | `#f8f1df` | `#f8fafc` |
| `--muted-foreground` | `#5f728a` | `#64748b` |
| `--secondary` | `#f3ebd7` | `#f1f5f9` |
| `--card` | `var(--surface)` | `#ffffff` |
| `--popover` | `var(--surface)` | `#ffffff` |

### `.dark` — Ajustes correspondentes

| Variável | Antes | Depois |
|----------|-------|--------|
| `--elevated` | (tom amarelado escuro) | `#1e293b` (slate-800) |
| `--surface-hover` | (tom amarelado) | `#334155` (slate-700) |
| `--muted` | (tom amarelado escuro) | `#1e293b` |
| `--secondary` | (tom amarelado escuro) | `#1e293b` |

---

## StepNavigation — Novo Layout

```tsx
// Referência visual: footer do TitularidadeFlowModal
<div className="sticky bottom-0 z-10 border-t border-slate-200 bg-white px-5 py-4">
  <div className="flex flex-col gap-2">
    {/* Botão primário — sempre presente */}
    <Button
      onClick={onContinue}
      disabled={continueDisabled}
      className="h-12 w-full font-bold bg-brand text-brand-foreground hover:bg-brand/90 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
    >
      {continueLabel}
    </Button>
    
    {/* Botão Voltar — condicional */}
    {showBack && (
      <Button
        variant="outline"
        onClick={onBack}
        className="h-12 w-full border-slate-300 text-slate-700 hover:bg-slate-50"
      >
        {backLabel}
      </Button>
    )}
  </div>
</div>
```

---

## Estrutura da Página Landing

```
/kitCandidatura/page.tsx
├── <main className="min-h-screen bg-linear-to-b from-white to-slate-50">
│   ├── HeroSection (título + subtítulo + CTA)
│   ├── KitCandidaturaStartSection (2 colunas: info | form)
│   ├── ComoFuncionaSection (4 cards grid)
│   ├── InfoSection (2 cards side-by-side)
│   ├── FaqSection (grid: texto | details/summary)
│   └── </main>
```

### Seções da Página

**HeroSection:**
- Background sutil (`bg-gradient-to-br from-slate-50 to-white`)
- Título h1: `text-3xl md:text-5xl font-bold text-foreground`
- Subtítulo: `text-base md:text-lg text-muted-foreground`

**ComoFuncionaSection (4 fases):**
1. Envie seu currículo (Upload)
2. IA analisa e otimiza (Sparkles)
3. Pague e receba o Kit (CreditCard)
4. Candidatura pronta (CheckCircle2)

**FaqSection:**
- Perguntas como "O que é o Kit Candidatura?", "Quanto tempo leva?", "Posso editar depois?", "Quais formatos recebo?"

---

## Componentes Afetados

| Arquivo | Mudança |
|---------|---------|
| `app/globals.css` | Tokens de cor: `--muted`, `--secondary`, `--elevated`, `--surface-hover` |
| `components/shared/StepNavigation.tsx` | Layout vertical, botões full-width, h-12, sticky footer |
| `components/KitCandidaturaModal.tsx` | Ajustar header/body/footer classes para match TitularidadeFlowModal |
| `components/KitCandidaturaStartSection.tsx` | Grid 2 colunas, card form, badge, shield info |
| `components/steps/SituationStep.tsx` | Classes de opção: slate border, bg-brand/5 selected |
| `components/steps/ExperienceStep.tsx` | Idem |
| `app/(pt)/kitCandidatura/page.tsx` | Expandir para landing completa com seções |

---

## Referência Visual — TitularidadeFlowModal

O padrão visual de referência é:
- **Header**: título bold à esquerda, X à direita, progress bar abaixo do título
- **Body**: scrollável, padding 20px
- **Footer**: sticky bottom, borda top, fundo branco, botões empilhados full-width
- **Backdrop**: preto 50% com blur
- **Modal**: branco puro, `rounded-2xl`, `shadow-2xl`, `border border-slate-200`
- **Mobile**: full screen (sheet), sem border-radius
- **Desktop**: centrado, `max-h-[96vh]`, `sm:max-w-2xl`
