# Boas Praticas Frontend MVP (Applin)

> **ATENCAO AGENTES**: Este documento e a fonte de verdade absoluta para qualquer modificacao no frontend.
> Qualquer geracao de codigo que viole estas regras deve ser rejeitada imediatamente.
> Em caso de duvida, consulte os arquivos-fonte referenciados — NAO invente valores.

---

## Objetivo

Padronizar o frontend para acelerar entregas do MVP com consistencia visual, tecnica e de experiencia no modelo atual de creditos com TTL. Este documento serve como guardrail contra alucinacoes e geracoes indevidas.

---

## Stack e Diretriz

- `Next.js 15 (App Router)` + `Tailwind CSS v4` + `shadcn/Radix`.
- Estado global com `Zustand` (stores em `front/src/store/`).
- Servicos HTTP centralizados em `front/src/services/*`.
- BFF/proxy em `front/src/app/api/[...path]/route.ts` para trafego browser -> backend.
- Evitar chamadas diretas ao backend no client quando ja existir servico/BFF.

### Stores Existentes (NAO criar novos sem justificativa)
- `authStore.ts` — sessao, credits, creditsExpiry, user
- `curriculosFlowStore.ts` — FSM de geracao, jobDescription, draft
- `dashboardStore.ts` — dados do dashboard
- `toastStore.ts` — notificacoes toast

### Services Existentes (NAO duplicar funcionalidade)
- `app.service.ts` — config geral, billingPackages
- `auth.service.ts` — login, registro, tokens
- `billing.service.ts` — checkout, historico
- `candidate-profile.service.ts` — perfil do candidato
- `dashboard.service.ts` — metricas
- `health.service.ts` — healthcheck
- `resumes.service.ts` — CRUD de curriculos
- `users.service.ts` — dados do usuario

---

## PROIBICOES ABSOLUTAS (Zero Tolerancia)

Qualquer agente que gere codigo violando estas regras esta ERRADO:

1. **NAO usar `accountPlan`** em logica de UI/negocio. Fonte de verdade: `credits` e `creditsExpiry`.
2. **NAO adicionar `backdrop-filter`** ou `blur()` em backgrounds de componentes (exceto overlay de modais).
3. **NAO usar `hover:translate-y`** em botoes. Hover e comunicado via mudanca de cor/opacidade.
4. **NAO usar `shadow-md`, `shadow-lg`, `shadow-xl`** em cards ou containers. Maximo permitido: `shadow-sm`.
5. **NAO usar `bg-primary/12`** ou qualquer teal-tinted hover em botoes secondary/ghost/outline.
6. **NAO usar `glow-brand` ou `glow-cyan`** como classe em componentes (as classes existem mas nao devem ser usadas).
7. **NAO usar `surface-glass`** como classe em componentes (a classe existe mas nao deve ser usada).
8. **NAO adicionar `radial-gradient`** no body ou backgrounds de secao.
9. **NAO usar `tracking-widest`** ou `tracking-[0.1em+]`. Maximo: `tracking-[0.05em]`.
10. **NAO hardcodar precos/pacotes** em regras de negocio. Usar `appService.getConfig()`.
11. **NAO criar novos componentes UI** sem antes verificar se ja existe em `src/components/ui/`.
12. **NAO usar cores hex diretas** quando existir token semantico equivalente.
13. **NAO usar `transition-all`**. Usar transicoes especificas (`transition-colors`, `transition-opacity`, etc.).
14. **NAO usar `duration-300`** ou valores acima de 200ms para transicoes interativas.

---

## Design System — Tokens Canonicos (globals.css)

### Cores de Superficie (Light / Dark)
| Token | Light | Dark |
|-------|-------|------|
| `--background` | `#f4f8f9` | `#031126` |
| `--surface` | `#ffffff` | `#081b34` |
| `--elevated` | `#edf4f6` | `#0b2543` |
| `--surface-hover` | `#e5eef2` | `#0f2f52` |
| `--card` | `var(--surface)` | `#081b34` (opaco) |

### Cores de Texto
| Token | Light | Dark |
|-------|-------|------|
| `--text-primary` | `#10233f` | `#ebf5ff` |
| `--text-secondary` | `#5c7087` | `#a3bdd6` |
| `--muted-foreground` | `#6f8297` | `#8ea5bf` |

### Cor Brand (Teal) — USO RESTRITO
| Token | Light | Dark |
|-------|-------|------|
| `--primary` | `#0f9ea6` | `#14aeb5` |
| `--primary-foreground` | `#f2fffd` | `#052229` |

**Onde usar Teal**: SOMENTE em botoes CTA primarios (`default`/`brand` variant), indicadores de estado ativo, e focus ring.
**Onde NAO usar**: icones de nav, bordas de input, cards, textos informativos, badges genericos, hover de botoes secundarios.

### Bordas e Inputs
| Token | Light | Dark |
|-------|-------|------|
| `--border` | `rgba(16, 53, 77, 0.08)` | `rgba(150, 201, 235, 0.12)` |
| `--input` | `rgba(15, 112, 136, 0.16)` | `rgba(150, 201, 235, 0.28)` |

### Sombras (MINIMAS — nao alterar para valores maiores)
| Token | Light | Dark |
|-------|-------|------|
| `--shadow-soft` | `0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)` | `0 1px 3px rgba(4,10,27,0.12), 0 1px 2px rgba(4,10,27,0.08)` |
| `--shadow-interactive` | `0 2px 8px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04)` | `0 2px 8px rgba(4,10,27,0.18), 0 1px 3px rgba(4,10,27,0.12)` |

### Duracoes (NAO exceder 200ms para interacoes)
| Token | Valor |
|-------|-------|
| `--duration-fast` | `150ms` |
| `--duration-base` | `180ms` |
| `--duration-slow` | `200ms` |

### Border Radius
| Token | Valor |
|-------|-------|
| `--radius` | `0.9rem` |
| `--radius-md` | `0.72rem` (botoes, inputs) |
| `--radius-lg` | `0.9rem` (cards) |

---

## Componentes UI — Contratos Imutaveis

### Button (`src/components/ui/button.tsx`)

**Variants permitidas**: `default`, `brand`, `outline`, `secondary`, `ghost`, `destructive`, `link`
**Sizes permitidos**: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

| Variant | Background | Hover | Uso |
|---------|-----------|-------|-----|
| `default` | `bg-primary` | `hover:bg-primary/90` | CTA principal |
| `brand` | `bg-primary` | `hover:bg-primary/90` | CTA principal (alias) |
| `outline` | `bg-transparent` | `hover:bg-surface-hover` | Acao secundaria com borda |
| `secondary` | `bg-surface` | `hover:bg-surface-hover` | Acao secundaria solida |
| `ghost` | transparente | `hover:bg-surface-hover` | Acao terciaria |
| `destructive` | `bg-destructive/12` | `hover:bg-destructive/20` | Acoes destrutivas |
| `link` | transparente | underline | Links inline |

**REGRAS**:
- Somente `default` e `brand` usam cor Teal como fundo.
- Nenhum variant usa `translate-y`, `shadow`, ou `glow` no hover.
- Hover de secondary/outline/ghost e SEMPRE `bg-surface-hover` (neutro).

### Card (`src/components/ui/card.tsx`)

**Classes canonicas do Card root**:
```
bg-card border border-border flex flex-col gap-4 overflow-hidden rounded-2xl py-4 text-sm text-card-foreground shadow-sm
```

**REGRAS**:
- Fundo SOLIDO (`bg-card`), nunca semi-transparente.
- Sombra MAXIMA: `shadow-sm`. Nunca `shadow-md` ou maior.
- Borda: `border-border` (8% light, 12% dark).
- CardFooter: `bg-transparent`, sem fundo colorido.

### Input (`src/components/ui/input.tsx`)

**Classes canonicas**:
```
h-8 w-full min-w-0 rounded-lg border border-input bg-surface px-2.5 py-1 text-base text-text-primary
```

**REGRAS**:
- Fundo SOLIDO (`bg-surface`), nunca `bg-surface/70` ou semi-transparente.
- Sem `inset-shadow` ou efeitos decorativos.
- Borda usa token `border-input` (visivel em dark mode com 28% opacity).

---

## Hierarquia Visual — Regras de Cor

### Onde usar `text-primary` (cor Teal como texto)
- Links interativos (`link` variant)
- Indicador de aba/nav ativa
- Icone de destaque em badges de feature (ex: Sparkles no hero)

### Onde NAO usar `text-primary`
- Labels de secao (usar `text-text-secondary font-semibold`)
- Textos informativos
- Icones de navegacao inativa
- Subtitulos

### Onde usar `bg-primary` (fundo Teal solido)
- Botoes CTA (`default`/`brand` variant)
- Badge de destaque unico por secao (ex: "PACOTE AVULSO")
- Indicadores de progresso (barras, dots de status ativo)

### Onde NAO usar `bg-primary`
- Cards, containers, secoes
- Hover de botoes secundarios
- Backgrounds de header/sidebar
- Badges genericos de status

---

## Regras de Monetizacao no Front

- Fonte de verdade: `credits` e `creditsExpiry` (vindos de `authStore`).
- Antes de gerar curriculo e antes de exportar PDF, sempre chamar `fetchCredits()`.
- Se `credits <= 0`, transicionar para estado `PAYWALL`.
- Exibir validade no header e marcar urgencia em amarelo quando vencimento < 3 dias.
- Carregar pacotes via `appService.getConfig()` (`GET /app/config`).
- Tratar `billingPackages` como dinamico (IDs e precos vindos do backend/env).

---

## Fluxo Principal (`/app`)

- Estado dirigido por `fsmState` em `curriculosFlowStore`.
- Estados validos em producao:
  - `BOOTSTRAPPING`, `NEW_GENERATION`, `GENERATING`, `ANALYZING`, `RENDERING`, `REVIEW_MODE`, `PAYWALL`, `RESUME_LIST`, `EMPTY_STATE`, `SETTINGS`, `ERROR`, `FINAL_GEN`.
- Persistir rascunho com `persistDraft()` nas transicoes relevantes.
- Ao aplicar edicoes locais, fazer autosave para backend antes de exportar.

### URL vs Acao Transiente
- Query params: apenas views navegaveis (`state=NEW_GENERATION`, `state=RESUME_LIST`, `state=SETTINGS`).
- Acoes transientes (generate, analyzing, loading) NAO controladas por URL.
- Fonte de verdade: FSM no Zustand + callbacks internos.
- Durante `GENERATING`, oferecer cancelamento explicito; cancelar aborta request e retorna para `NEW_GENERATION`.

---

## Persistencia de Rascunho

- `localStorage` (`applin_draft`) guarda estado serializado.
- Arquivos pequenos em IndexedDB (`applin_draft_db`), grandes em `metadata_only`.
- NAO quebrar compatibilidade do contrato `PersistedDraft` sem migracao.
- Ao alterar schema, versionar e garantir fallback para dados antigos.

---

## Contratos e Tipos

- Manter `front/src/types/index.ts` alinhado aos DTOs reais da API.
- Campos obrigatorios:
  - Sessao: `credits`, `creditsExpiry?`
  - Billing history: `packageId` e `packageTitle` podem ser `null`
- Toda mudanca de contrato deve atualizar: type/interface → service → store/componentes.

---

## Estrutura de Componentes

```
src/components/
├── app/          # Componentes do app autenticado (ResumeList, Generation, etc.)
├── billing/      # Paywall, Checkout, ContextualCreditPaywall
├── brand/        # Logo, identidade visual
├── curriculos/   # Editor, Preview, Export de curriculos
├── landing/      # Pagina publica de marketing (Hero, Precos, FAQ, etc.)
├── layout/       # AppHeader, RootHeader, Footer
├── providers/    # ThemeProvider, AuthProvider
├── shared/       # Componentes compartilhados entre app e landing
└── ui/           # Primitivos (Button, Card, Input, Dialog, Sheet, etc.)
```

**REGRA**: Sempre verificar se o componente ja existe antes de criar novo. Reusar `ui/` como base.

---

## Layout, UI e Acessibilidade

- Usar tokens semanticos: `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `bg-surface`.
- Garantir foco visivel (`focus-visible:ring-2 focus-visible:ring-ring/35`).
- Contraste minimo WCAG AA (4.5:1) para texto sobre superficie.
- Navegacao por teclado funcional em todos os elementos interativos.
- Testar responsividade em `375px`, `768px` e `1440px`.
- Modais e sheets: fundo SOLIDO opaco, nunca glassmorphism no conteudo.
- Header: maximo 56px de altura, fundo neutro (`bg-background/72 backdrop-blur-xl`).

---

## Dark Mode (Obsidian)

- Ativado via `[data-theme="obsidian"]` ou `.dark`.
- Card background: OPACO (`#081b34`), nunca rgba com alpha < 1.
- Input borders: minimo 28% opacity para visibilidade.
- `--text-secondary`: `#a3bdd6` (contraste 8.88:1 contra surface — WCAG AAA).
- Separacao clara entre `--background` e `--surface` (luminance diff > 4%).

---

## Rotas Ativas do Front

- `/` — login principal
- `/cadastro`
- `/esqueci-senha`
- `/resetar-senha`
- `/auth/google/callback`
- `/app` — hub principal (geracao/revisao/paywall/lista)
- `/app/resumes` — lista de curriculos
- `/app/resumes/[id]` — editor/viewer de curriculo
- `/app/resumes/new` — novo curriculo
- `/app/account` — configuracoes da conta
- `/gerar` — entrada de geracao
- `/ajuda`, `/privacidade`, `/termos`

---

## Checklist de PR (Frontend)

- [ ] Sem referencia nova a `accountPlan`.
- [ ] Sem `backdrop-filter`/`blur` em componentes (exceto overlay de modal).
- [ ] Sem `shadow-md`/`shadow-lg`/`shadow-xl` em cards.
- [ ] Sem `hover:translate-y` em botoes.
- [ ] Sem `hover:bg-primary/12` em botoes secondary/ghost/outline.
- [ ] Sem `glow-brand`/`glow-cyan` como classe em componentes.
- [ ] Sem `tracking-widest` ou tracking > 0.05em.
- [ ] Sem `transition-all` ou duracoes > 200ms.
- [ ] Sem cores hex diretas quando token semantico existe.
- [ ] Sem preco/pacote hardcoded em regra de negocio.
- [ ] Fluxo de creditos validado em geracao e exportacao.
- [ ] `billingPackages` consumido via API de config.
- [ ] Draft continua persistindo e restaurando sem regressao.
- [ ] Build passando (`npm run build`).
- [ ] Lint dos arquivos alterados executado.
- [ ] Componentes novos justificados (nao duplicam `ui/` existente).
- [ ] Dark mode testado (contraste, bordas visiveis, fundo opaco).

---

## Anti-Patterns Conhecidos (Historico de Erros)

Estes patterns ja foram removidos do codebase. Se um agente os reintroduzir, esta ERRADO:

| Anti-Pattern | Correcao |
|-------------|----------|
| `shadow-[var(--shadow-interactive)]` em cards | Usar `shadow-sm` |
| `bg-[image:var(--gradient-brand)]` em CTAs | Usar `bg-primary` |
| `bg-[image:var(--gradient-surface)]` em cards | Usar `bg-card` |
| `hover:brightness-110` | Usar `hover:bg-primary/88` ou `hover:bg-primary/90` |
| `bg-primary/20 text-primary` em avatares | Usar `bg-muted text-text-secondary` |
| `hover:border-primary/40` em nav | Usar `hover:border-border` |
| `bg-card/70` ou `bg-surface/70` | Usar `bg-card` ou `bg-surface` (solido) |
| `color-mix(in oklab, ...)` em backgrounds | Usar `var(--card)` solido |
| `blur-[120px]` divs decorativas | Remover completamente |
| `opacity-40` no hero-grid | Usar `opacity-20` |
| `tracking-[0.16em]` em labels | Usar `tracking-[0.05em]` |
| `text-primary` em labels de secao | Usar `text-text-secondary font-semibold` |

---

## Validacao Rapida para Agentes

Antes de gerar qualquer codigo frontend, o agente DEVE verificar:

1. **O componente ja existe?** → Checar `src/components/ui/` primeiro.
2. **O token existe?** → Checar `globals.css` antes de inventar cores/sombras.
3. **O service existe?** → Checar `src/services/` antes de criar chamadas HTTP.
4. **O store existe?** → Checar `src/store/` antes de criar estado global.
5. **A rota existe?** → Checar `src/app/` antes de criar paginas.
6. **O variant existe?** → Checar `button.tsx` antes de inventar estilos de botao.
7. **O pattern e permitido?** → Checar a tabela de Anti-Patterns acima.

Se a resposta for "nao sei", LER O ARQUIVO antes de gerar. Nunca assumir.
