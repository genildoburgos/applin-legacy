# Guia de Implementação — Landing Copy Repositioning

Spec: `.kiro/specs/landing-copy-repositioning/`

## Regras Gerais

- Execute **uma wave por sessão** de agent (um prompt por vez)
- Rode `npm run build` (em `apps/front`) entre cada wave para validar
- Se o build quebrar, peça ao agent para corrigir ANTES de avançar
- Nunca altere `apps/front/src/config/landingPages.ts` — o registry é imutável nesta feature

---

## Wave 0 — Config e Dados Estáticos

**Tasks:** 1.1, 1.2

**Prompt:**

```
Implemente as tasks 1.1 e 1.2 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Leia design.md e requirements.md da mesma pasta para entender interfaces e comportamento esperado.

Regras:
- Siga os tipos e padrões já existentes em apps/front/src/components/landing/config.ts
- Importe MICRO_SAAS_PRICE_LABEL de @/lib/billing (já existe no projeto)
- Não crie componentes ainda — apenas exports de config e dados
- Rode npm run build --prefix apps/front ao final e corrija erros antes de concluir
```

**Validação:**
- [ ] Build passa sem erros
- [ ] `mainLandingHeroConfig`, `mainLandingComoFuncionaSteps`, `authorityBlockConfig`, `guaranteesBlockConfig`, `socialCounterConfig` exportados
- [ ] `demoPreviewData.ts` criado com interface `DemoPreviewData` e dados completos
- [ ] Nenhum arquivo existente foi quebrado

---

## Wave 1 — Componentes Novos (Isolados)

**Tasks:** 2.1, 2.2, 2.3, 2.4, 2.5, 2.6

**Prompt:**

```
Implemente as tasks 2.1 a 2.6 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Leia design.md e requirements.md da mesma pasta para contexto completo.

Regras:
- Use os dados e interfaces criados na wave anterior (config.ts e demoPreviewData.ts)
- Todos os componentes devem ser 'use client'
- Use Next.js <Image /> para imagens (priority apenas no hero)
- Use Framer Motion whileInView para animações de entrada (padrão do projeto)
- FloatingCanvasButton deve esconder em /canvas, /admin, /pedido, /dashboard via usePathname
- Rode npm run build --prefix apps/front ao final e corrija erros antes de concluir

Não modifique componentes existentes nesta wave.
```

**Validação:**
- [ ] Build passa sem erros
- [ ] Arquivos criados: `SocialCounter.tsx`, `AuthorityBlockSection.tsx`, `GuaranteesBlockSection.tsx`, `DemoPreviewSection.tsx`, `InlineCta.tsx`, `FloatingCanvasButton.tsx`
- [ ] Componentes são importáveis sem erro de tipo

---

## Wave 2a — Modificações em Componentes (Parte 1)

**Tasks:** 3.1, 3.2, 3.3, 3.4

**Prompt:**

```
Implemente as tasks 3.1 a 3.4 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Leia design.md e requirements.md da mesma pasta.

Regras:
- HeroSection: adicione props opcionais (ctaLabel, subCta, secondaryLink). Props existentes devem manter defaults — channel variants não passam essas props novas
- ComoFuncionaSection: prop steps é OPCIONAL. Use gridColsMap com strings literais para Tailwind (NUNCA interpole md:grid-cols-${n}). Fallback = array de 4 steps atual
- AnnouncementBanner: mude copy, link via buildCanvasUrl(). Mantenha prop autoDismissSeconds funcionando
- BeforeAfterComparison: troque bullets por setor administrativo, adicione badges de score
- Rode npm run build --prefix apps/front ao final e corrija erros antes de concluir

IMPORTANTE: Nenhuma prop nova pode ser obrigatória — isso quebraria as 12 LPs de canal que não passam essas props.
```

**Validação:**
- [ ] Build passa sem erros
- [ ] `LpPageClient.tsx` continua compilando sem alterações (retrocompatibilidade)
- [ ] Todas as pages em `apps/front/src/app/lp/*/page.tsx` continuam válidas

---

## Wave 2b — Modificações em Componentes (Parte 2)

**Tasks:** 3.5, 3.6, 3.7, 3.8, 3.9

**Prompt:**

```
Implemente as tasks 3.5 a 3.9 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Leia design.md e requirements.md da mesma pasta.

Regras:
- GuidedHeroForm: placeholder, helper tip, link "Usar vaga de exemplo" pre-fill de demoPreviewData.jobDescription
- CanvasFlow: validação de arquivo (5MB, extensões), tratamento 429/timeout/401, habit tip, investment copy
- PricingSection: use MICRO_SAAS_PRICE_LABEL dinâmico (nunca hardcode preço)
- Testimonials: suporte a photoUrl com fallback para initials
- Layout/Pages: trocar FloatingFeedbackButton por FloatingCanvasButton, metadata dinâmico, polling fallback no pedido
- IMPORTANTE: apps/front/src/app/page.tsx (rota raiz, applin.com.br) também renderiza LandingPageClient e tem preço hardcoded "R$ 9,90" na metadata — atualize para usar MICRO_SAAS_PRICE_LABEL
- Rode npm run build --prefix apps/front ao final e corrija erros antes de concluir
```

**Validação:**
- [ ] Build passa sem erros
- [ ] Canvas flow funciona (validação de upload, rate limit UX)
- [ ] Nenhum preço hardcoded restante nos componentes modificados

---

## Wave 3 — Wiring Final (LandingPageClient)

**Tasks:** 4.1

**Prompt:**

```
Implemente a task 4.1 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Leia design.md (seção "Section Ordering") para a ordem exata das seções.

Regras:
- Importe todos os componentes novos e configs criados nas waves anteriores
- Remova PricingSection e AnalysisPreviewSection do main LP
- JSON-LD offers.price deve usar MICRO_SAAS_PRICE (import de @/lib/billing)
- Passe mainLandingComoFuncionaSteps para ComoFuncionaSection
- Fire evento landing_sem_pricing_table no useEffect de page load
- Social counter deve usar mesmo count que Footer
- Rode npm run build --prefix apps/front ao final e corrija erros antes de concluir

Não altere LpPageClient.tsx nem landingPages.ts.
```

**Validação:**
- [ ] Build passa sem erros
- [ ] A main LP (`/curriculo-com-ia`) renderiza todas as seções na ordem correta
- [ ] PricingSection e AnalysisPreviewSection NÃO aparecem na main LP
- [ ] Channel LPs continuam funcionando normalmente

---

## Wave 4 — Testes

**Tasks:** 5.1, 5.2 (obrigatória), 5.3, 5.4, 5.5, 5.6

**Prompt:**

```
Implemente as tasks 5.1 a 5.6 da spec em .kiro/specs/landing-copy-repositioning/tasks.md

Regras:
- Task 5.2 é OBRIGATÓRIA — snapshot de imutabilidade do landingPagesRegistry (12 entries)
- Use o framework de testes já configurado no projeto (verifique package.json)
- Property tests: use fast-check se disponível, ou gere valores variados manualmente
- Rode os testes ao final e garanta que todos passam
- Rode npm run build --prefix apps/front para confirmar que testes não quebraram o build
```

**Validação:**
- [ ] Todos os testes passam
- [ ] Snapshot do registry gerado e commitável
- [ ] Build final passa

---

## Checklist Final Pós-Implementação

- [ ] `npm run build` sem erros em `apps/front`
- [ ] `npm run lint` sem erros novos em `apps/front`
- [ ] Navegar `/curriculo-com-ia` — seções na ordem correta, sem PricingSection
- [ ] Navegar `/lp/instagram` (ou qualquer channel LP) — inalterada
- [ ] Clicar "Ver exemplo" — scroll suave para demo preview
- [ ] Preço consistente em hero helper, guarantees, demo lock badge
- [ ] Imagens com fallback (remover uma imagem e verificar que não quebra)
- [ ] Upload de arquivo >5MB no canvas — toast de erro aparece
- [ ] `landingPages.ts` sem diff no git (confirmar imutabilidade)
