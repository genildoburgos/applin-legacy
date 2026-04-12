# 📐 Plano de Especificação de Templates — Design Blueprint

> **Documento de referência para o Engenheiro Frontend.**
> Cada ficha técnica abaixo contém todas as decisões de design necessárias para codificar o template sem ambiguidade.

---

## Convenções Globais (aplicam-se a todos os templates)

| Regra | Valor |
|---|---|
| Unidade de página | `@page { size: A4; }` — margens em `mm` (absolutas) |
| Print color | `print-color-adjust: exact; -webkit-print-color-adjust: exact;` |
| Quebra de página | Classe utilitária `.avoid-break { break-inside: avoid; page-break-inside: avoid; }` |
| Ordem DOM | Sempre lógica/sequencial para ATS: Header → Summary → Experience → Education → Certifications → Skills → Projects → Languages |
| Engine HTML | Handlebars (mesma interface `ITemplateStrategy.buildView()`) |
| CSS Framework | Tailwind CDN (`cdn.tailwindcss.com`) com override via `tailwind.config` inline |
| Links de contato | `<a>` com estilo herdado (`color: inherit; text-decoration: none;`) |

---

## 1. Minimalista (CORE)

| Campo | Especificação |
|---|---|
| **ID** | `minimalist` |
| **Categoria UX** | Clean / Essential |
| **ATS Score** | ⭐ Very High — zero ruído visual, DOM linear puro |

### Tipografia

| Elemento | Fonte | Classe Tailwind |
|---|---|---|
| **Família** | **Inter** (Google Fonts, sans-serif) | `font-sans` (override config: `fontFamily: { sans: ['Inter', 'sans-serif'] }`) |
| Nome (h1) | Inter Bold, 22px | `text-[22px] font-bold leading-tight tracking-tight` |
| Título profissional | Inter Regular, 13px | `text-[13px] font-normal text-neutral-500 leading-snug` |
| Section heading (h2) | Inter Semibold, 11px, UPPERCASE | `text-[11px] font-semibold uppercase tracking-widest text-neutral-400` |
| Body text | Inter Regular, 12px | `text-xs leading-snug` |
| Datas / meta | Inter Regular, 11px | `text-[11px] text-neutral-400` |

### Estrutura Base

```
Layout: Flexbox coluna única (flex flex-col)
Largura: 100% (sem max-width — preenchimento total da área útil A4)
```

```
┌─────────────────────────────────────────────────┐
│          NOME (centralizado)                    │
│       título profissional (centralizado)        │
│   email | telefone | local | linkedin | github  │
├─────────────────────────────────────────────────┤
│  RESUMO                                         │
│  texto corrido justify                          │
├─────────────────────────────────────────────────┤
│  EXPERIÊNCIA                                    │
│  ├─ Cargo               Jan 2022 – Presente     │
│  │  Empresa · Local                              │
│  │  • bullet 1                                   │
│  │  • bullet 2                                   │
├─────────────────────────────────────────────────┤
│  FORMAÇÃO                                       │
├─────────────────────────────────────────────────┤
│  HABILIDADES                                    │
├─────────────────────────────────────────────────┤
│  IDIOMAS                                        │
└─────────────────────────────────────────────────┘
```

### Paleta de Cores (Tailwind)

| Elemento | Classe |
|---|---|
| Background | `bg-white` |
| Texto principal | `text-neutral-800` |
| Texto secundário / datas | `text-neutral-400` |
| Títulos de seção | `text-neutral-400` |
| Bordas / separadores | **Nenhuma** — usa apenas espaço em branco |

### Micro-interações de Impressão

- **Sem bordas, sem linhas horizontais.** A separação entre seções é feita exclusivamente por `margin-bottom` e contraste tipográfico.
- Section headings em `uppercase tracking-widest` criam hierarquia visual sem elementos gráficos.
- Nenhum fundo colorido.

### Regras de Espaçamento

| Propriedade | Valor |
|---|---|
| `@page margin` | `12mm 14mm` (margens equilibradas, generosas) |
| Espaço entre seções | `mb-5` |
| Espaço entre itens de seção | `mb-3` |
| Line-height body | `leading-snug` (1.375) |
| Letter-spacing headings | `tracking-widest` (0.1em) |
| Letter-spacing body | `tracking-normal` |

---

## 2. Profissional 2 Colunas (CORE)

| Campo | Especificação |
|---|---|
| **ID** | `professional` |
| **Categoria UX** | Corporate / Two-Column |
| **ATS Score** | ⭐ High — DOM order mantém sequência lógica apesar do layout visual em duas colunas (coluna lateral vem DEPOIS no DOM) |

### Tipografia

| Elemento | Fonte | Classe Tailwind |
|---|---|---|
| **Família** | **Roboto** (Google Fonts, sans-serif) | `font-sans` (override config: `fontFamily: { sans: ['Roboto', 'sans-serif'] }`) |
| Nome (h1) | Roboto Bold, 24px | `text-2xl font-bold leading-tight tracking-tight` |
| Título profissional | Roboto Regular, 13px | `text-[13px] font-normal text-slate-500 leading-snug` |
| Section heading (h2) | Roboto Bold, 11px, UPPERCASE | `text-[11px] font-bold uppercase tracking-wide text-slate-700 border-b border-slate-300 pb-1` |
| Body text | Roboto Regular, 12px | `text-xs leading-snug` |

### Estrutura Base

```
Layout: CSS Grid — grid-cols-[1fr_0.42fr]
A coluna principal (esquerda, ~70%) contém: Summary, Experience, Education, Projects
A coluna lateral (direita, ~30%) contém: Skills, Certifications, Languages
```

> [!IMPORTANT]
> **Ordem DOM para ATS:** O HTML deve renderizar TODO o conteúdo da coluna principal primeiro, depois a coluna lateral. O CSS Grid com `grid-row` posiciona visualmente.

```
┌───────────────────────────────┬──────────────┐
│  NOME                         │              │
│  título · contatos            │              │
├───────────────────────────────┼──────────────┤
│  RESUMO                       │ HABILIDADES  │
│  texto corrido                │ • item       │
│                               │ • item       │
│  EXPERIÊNCIA                  │              │
│  ├─ Cargo         datas       │ CERTIFICAÇÕES│
│  │  Empresa · Local           │ • cert 1     │
│  │  • bullet                  │              │
│  │  • bullet                  │ IDIOMAS      │
│                               │ • Inglês     │
│  FORMAÇÃO                     │              │
│  ├─ Grau          datas       │              │
│  │  Instituição               │              │
│                               │              │
│  PROJETOS                     │              │
│  ├─ Título                    │              │
│  │  Stack: ...                │              │
└───────────────────────────────┴──────────────┘
```

### Paleta de Cores (Tailwind)

| Elemento | Classe |
|---|---|
| Background geral | `bg-white` |
| Background sidebar | `bg-slate-50` |
| Texto principal | `text-slate-800` |
| Texto secundário | `text-slate-500` |
| Bordas section h2 | `border-slate-300` |
| Separador vertical | `border-l border-slate-200` (aplicado via padding na col da direita) |

### Micro-interações de Impressão

- **Section headings** com `border-b border-slate-300` (linha fina abaixo do título).
- **Sidebar** com `bg-slate-50` (fundo cinza muito suave) + `border-l border-slate-200` para separação vertical.
- **Header** ocupa as duas colunas (`col-span-2`) e é centralizado.

### Regras de Espaçamento

| Propriedade | Valor |
|---|---|
| `@page margin` | `8mm 10mm` (maximizar área útil para duas colunas) |
| Gap entre colunas | `gap-x-5` (20px) |
| Espaço entre seções | `mb-4` |
| Espaço entre itens | `mb-2.5` |
| Padding sidebar | `pl-5` |
| Line-height body | `leading-snug` |
| Letter-spacing headings | `tracking-wide` (0.025em) |

---

## 3. Moderno (INTERMEDIÁRIO)

| Campo | Especificação |
|---|---|
| **ID** | `modern` |
| **Categoria UX** | Creative / Tech |
| **ATS Score** | ⭐ Medium-High — usa cor de forma moderada; DOM continua linear |

### Tipografia

| Elemento | Fonte | Classe Tailwind |
|---|---|---|
| **Família** | **Outfit** (Google Fonts, sans-serif moderna/geométrica) | `font-sans` (override config: `fontFamily: { sans: ['Outfit', 'sans-serif'] }`) |
| Nome (h1) | Outfit Bold, 26px | `text-[26px] font-bold leading-none tracking-tight` |
| Título profissional | Outfit Medium, 14px | `text-sm font-medium text-indigo-600 leading-snug` |
| Section heading (h2) | Outfit Semibold, 12px, uppercase | `text-xs font-semibold uppercase tracking-wider text-indigo-700` |
| Body text | Outfit Regular, 12px | `text-xs leading-relaxed` |
| Datas / meta | Outfit Regular, 11px | `text-[11px] text-slate-400 font-normal` |

### Estrutura Base

```
Layout: Flexbox coluna única (flex flex-col)
Header diferenciado com faixa de cor + informações de contato em grid horizontal
```

```
┌─────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │  ← bg-indigo-600
│ ▓  NOME                                       ▓ │  ← text-white
│ ▓  título profissional                        ▓ │  ← text-indigo-200
│ ▓  ✉ email  📞 tel  📍 local  🔗 linkedin    ▓ │  ← text-indigo-100 (ícones opcionais como texto UTF-8)
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├─────────────────────────────────────────────────┤
│  RESUMO                                         │
│  texto corrido                                  │
├─ ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ─┤ ← border-b-2 border-indigo-100 (dashed feel)
│  EXPERIÊNCIA                                    │
│  ┌───────────────────────────────────────────┐  │
│  │ bg-slate-50 rounded-lg p-3               │  │  ← card com fundo suave
│  │ Cargo                          datas      │  │
│  │ Empresa · Local                           │  │
│  │ • bullet                                  │  │
│  └───────────────────────────────────────────┘  │
├─ ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ─┤
│  FORMAÇÃO                                       │
├─────────────────────────────────────────────────┤
│  HABILIDADES (tags/badges layout)               │
│  ┌──────┐ ┌──────┐ ┌───────┐ ┌──────┐          │
│  │ Node │ │ React│ │ Python│ │ AWS  │          │  ← inline-flex badges
│  └──────┘ └──────┘ └───────┘ └──────┘          │
└─────────────────────────────────────────────────┘
```

### Paleta de Cores (Tailwind)

| Elemento | Classe |
|---|---|
| Header background | `bg-indigo-600` |
| Header texto | `text-white` |
| Header subtítulo | `text-indigo-200` |
| Body background | `bg-white` |
| Texto principal | `text-slate-700` |
| Texto secundário | `text-slate-400` |
| Section heading | `text-indigo-700` |
| Card background | `bg-slate-50` |
| Separadores | `border-indigo-100` |
| Skill badges bg | `bg-indigo-50` |
| Skill badges text | `text-indigo-700` |
| Skill badges border | `border border-indigo-200 rounded-full px-2.5 py-0.5` |

### Micro-interações de Impressão

- **Header** com fundo sólido `bg-indigo-600` (garantir `print-color-adjust: exact`).
- **Cards de experiência** com `bg-slate-50 rounded-lg p-3` — fundo suave sem peso visual excessivo.
- **Separadores entre seções** com `border-b-2 border-indigo-100` (linhas coloridas sutis).
- **Skills como badges/pills** em layout `flex flex-wrap gap-2` com bordas arredondadas.
- Títulos de seção com `border-l-4 border-indigo-500 pl-2` (barra lateral esquerda de cor).

### Regras de Espaçamento

| Propriedade | Valor |
|---|---|
| `@page margin` | `0mm` (header full-bleed) + `px-8 py-0` no body content |
| Header padding | `px-8 py-5` |
| Espaço entre seções | `mb-5` |
| Espaço entre cards | `mb-3` |
| Line-height body | `leading-relaxed` (1.625) |
| Letter-spacing headings | `tracking-wider` (0.05em) |

> [!WARNING]
> O header full-bleed exige `@page { margin: 0mm; }`. Todo o padding interno deve ser controlado via classes Tailwind no HTML. Testar impressão para evitar clipping.

---

## 4. LinkedIn-style (DIFERENCIAÇÃO)

| Campo | Especificação |
|---|---|
| **ID** | `linkedin` |
| **Categoria UX** | Social / Network-Familiar |
| **ATS Score** | ⭐ High — estrutura simples, linearidade no DOM |

### Tipografia

| Elemento | Fonte | Classe Tailwind |
|---|---|---|
| **Família** | **Inter** (Google Fonts, sans-serif — mesma família que o LinkedIn real) | `font-sans` (override config: `fontFamily: { sans: ['Inter', 'sans-serif'] }`) |
| Nome (h1) | Inter Bold, 24px | `text-2xl font-bold text-slate-900 leading-tight` |
| Título profissional | Inter Regular, 14px | `text-sm font-normal text-slate-600 leading-snug` |
| Section heading (h2) | Inter Semibold, 14px | `text-sm font-semibold text-slate-900` — **Não uppercase** (emula estilo LinkedIn) |
| Body text | Inter Regular, 12px | `text-xs leading-relaxed text-slate-700` |
| Company / Institution | Inter Semibold, 12px | `text-xs font-semibold text-slate-800` |
| Datas / meta | Inter Regular, 11px | `text-[11px] text-slate-400` |

### Estrutura Base

```
Layout: Flexbox coluna única (flex flex-col)
Estrutura em "cards" empilhados com bordas arredondadas, emulando o design de seções do LinkedIn
```

```
┌─────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────┐│
│  │  NOME                                       ││  ← card header (bg-white border rounded-xl)
│  │  título profissional                        ││
│  │  📍 local · ✉ email · 📞 tel               ││
│  │  linkedin.com/in/user · github.com/user     ││
│  └─────────────────────────────────────────────┘│
│                                                 │
│  ┌─────────────────────────────────────────────┐│
│  │  📋 Resumo                                  ││  ← section card
│  │  texto corrido                              ││
│  └─────────────────────────────────────────────┘│
│                                                 │
│  ┌─────────────────────────────────────────────┐│
│  │  💼 Experiência                             ││  ← section card
│  │  ──────────────────────────────────────────  ││  ← hr fino dentro do card
│  │  Cargo                                      ││
│  │  Empresa · Tipo                  datas      ││
│  │  📍 Local                                   ││
│  │  • bullet 1                                 ││
│  │  ──────────────────────────────────────────  ││
│  │  Cargo anterior...                          ││
│  └─────────────────────────────────────────────┘│
│                                                 │
│  ┌─────────────────────────────────────────────┐│
│  │  🎓 Formação                                ││
│  └─────────────────────────────────────────────┘│
│                                                 │
│  ┌─────────────────────────────────────────────┐│
│  │  🛠 Habilidades                             ││
│  │  Tag · Tag · Tag · Tag                      ││  ← inline separado por " · "
│  └─────────────────────────────────────────────┘│
│                                                 │
│  ┌─────────────────────────────────────────────┐│
│  │  🌐 Idiomas                                 ││
│  └─────────────────────────────────────────────┘│
└─────────────────────────────────────────────────┘
```

### Paleta de Cores (Tailwind)

| Elemento | Classe |
|---|---|
| Page background | `bg-stone-100` |
| Card background | `bg-white` |
| Card border | `border border-stone-200 rounded-xl` |
| Card shadow | `shadow-sm` (sutilíssimo — visível em print com `print-color-adjust`) |
| Texto principal | `text-slate-700` |
| Texto nome (h1) | `text-slate-900` |
| Texto secundário / datas | `text-slate-400` |
| Separador interno (hr) | `border-t border-stone-200` |
| Section icon color | `text-slate-500` |

### Micro-interações de Impressão

- **Cards com `border border-stone-200 rounded-xl`** — bordas arredondadas suaves emulam o LinkedIn.
- **Background da página `bg-stone-100`** gera contraste com os cards `bg-white`.
- **Separadores internos** entre itens de experiência: `<hr class="border-t border-stone-200 my-2.5">`.
- **Section headings sem uppercase** — diferencial propositalmente casual/familiar.
- **Ícones opcionais** como caracteres UTF-8 (💼, 🎓, 🛠, 🌐) antes dos títulos de seção — **sem dependência de imagem** (ATS-safe).
- Skills apresentadas como texto inline separado por ` · ` (ponto médio), não como badges.

### Regras de Espaçamento

| Propriedade | Valor |
|---|---|
| `@page margin` | `10mm 12mm` |
| Card padding | `px-5 py-4` |
| Gap entre cards | `space-y-3` (12px) |
| Espaço entre itens dentro do card | `space-y-2.5` |
| Line-height body | `leading-relaxed` (1.625) |
| Letter-spacing | `tracking-normal` (sem tracking extra nos headings) |

---

## Checklist de Implementação (por template)

Para cada novo template, o Engenheiro Frontend deve:

- [ ] Criar `src/infrastructure/renderer/templates/{id}.template.html` (Handlebars)
- [ ] Criar `src/infrastructure/renderer/strategies/{id}.strategy.ts` implementando `ITemplateStrategy`
- [ ] Registrar o novo ID em `ResumeTemplateId` e `SUPPORTED_RESUME_TEMPLATE_IDS` (`pdf-renderer.types.ts`)
- [ ] Registrar a Strategy no `TemplateStrategyFactory`
- [ ] Adicionar testes unitários para a nova strategy
- [ ] Validar geração de PDF via Gotenberg com conteúdo real (multi-seção, 1 e 2 páginas)
- [ ] Validar parsability ATS (copiar texto do PDF gerado e verificar ordem/completude)

---

## Referência: Padrões Herdados do Template Harvard

| Aspecto | Valor no Harvard | Recomendação para novos templates |
|---|---|---|
| Font | Times New Roman (serif) | Cada template define sua própria (ver fichas acima) |
| `@page margin` | `6mm 0mm` | Varia por template (ver seções de espaçamento) |
| Layout | Single-column Flexbox | Varia: Flexbox (1-col) ou CSS Grid (2-col) |
| Section separator | `border-b border-[#333]` | Cada template define seu estilo (ver micro-interações) |
| Heading style | `uppercase font-bold text-sm` | Varia conforme identidade do template |
| Contato | Pipe-separated inline | Varia: pipes, grid, stacked |
| Body size | `text-xs` (~12px) | Mantido como padrão em todos |
