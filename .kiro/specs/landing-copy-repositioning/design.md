# Design Document: Landing Copy Repositioning

## Overview

This design describes the technical approach for repositioning the Applin main landing page copy from a generic "generate a resume with AI" message to a pain-driven "your resume is being eliminated by ATS" narrative. It also introduces a static "Ver exemplo" demo preview, new authority/guarantee blocks, and a social counter — all without backend changes.

The scope is limited to the **Main_Landing_Page** (`/curriculo-com-ia` default route via `LandingPageClient.tsx`). The 12 channel-variant LPs (`LpPageClient.tsx` + `landingPagesRegistry`) remain untouched.

### Pricing Strategy (resolved)

| Surface | Pricing table | Soft price anchor |
|---|---|---|
| Main_Landing_Page | Hidden (`PricingSection` removed) | Hero helper, Guarantees_Block, MicroSaasValueSection |
| Canvas_Unlock_Screen | Full checkout CTA + investment copy | Shown after user sees value |
| Channel_Variant_LPs | Unchanged | Unchanged |

All price strings use `MICRO_SAAS_PRICE_LABEL` from `@/lib/billing` — never hardcode amounts in config or JSX.

## Architecture

### High-Level Approach

All changes are **frontend-only** and follow the existing pattern of centralized configuration:

1. **Copy constants** live in `apps/front/src/components/landing/config.ts` (existing file, extended)
2. **Demo preview data** lives in a new dedicated file `apps/front/src/components/landing/demoPreviewData.ts`
3. **Components** read from config — no copy is hardcoded in JSX
4. **Section ordering** is controlled by `LandingPageClient.tsx` composition order
5. **No API calls** for the demo — purely static pre-computed data

### File Structure (Changes)

```
apps/front/src/
├── components/landing/
│   ├── config.ts                    # Extended: hero, authority, guarantees, social counter config
│   ├── demoPreviewData.ts           # NEW: static demo preview data
│   ├── HeroSection.tsx              # Modified: accepts new props (secondaryLink, socialCounter)
│   ├── ComoFuncionaSection.tsx      # Modified: reads steps from config instead of hardcoded
│   ├── AuthorityBlockSection.tsx    # NEW component
│   ├── GuaranteesBlockSection.tsx   # NEW component
│   ├── SocialCounter.tsx            # NEW component
│   ├── DemoPreviewSection.tsx       # NEW component
│   ├── BeforeAfterComparison.tsx    # Modified: added ATS Score badges
│   └── InlineCta.tsx                # NEW component
├── components/shared/
│   ├── AnnouncementBanner.tsx       # Modified: changed to point to /canvas with ATS curiosity copy
│   └── FloatingCanvasButton.tsx     # NEW: replaced FloatingFeedbackButton to link to /canvas
├── app/curriculo-com-ia/
│   └── LandingPageClient.tsx        # Modified: new section ordering
```


## Components and Interfaces

### 1. HeroSection (Modified)

The existing `HeroSection` already accepts `title`, `subtitle`, and `ctaHelper` props with defaults. The modification:

- Add optional props: `ctaLabel`, `secondaryLink` (object with `label` and `href`)
- The main LP passes the new ATS-pain copy from config
- Channel variants continue using the existing prop defaults or their own overrides

```typescript
interface HeroSectionProps {
  variant: "A" | "B";
  landingVersion: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHelper?: string;
  secondaryLink?: { label: string; href: string };
}
```

### 2. SocialCounter (New)

A small inline component placed immediately below or within the Hero area. Renders the cumulative count of analyzed resumes.

```typescript
interface SocialCounterProps {
  count: number | null;
  fallback: number;
}
```

**Behavior:**
- Displays `"{count} currículos analisados"` using the provided count
- When `count` is `null` or `undefined`, uses `fallback` value
- Count is read from app config (static value updated periodically, no runtime API call needed for MVP)

### 3. ComoFuncionaSection (Modified)

Currently has a hardcoded 4-step `steps` array. Change:

- Export `mainLandingComoFuncionaSteps` (5 steps) in `config.ts` — used only by `LandingPageClient.tsx`
- Add optional `steps?: ComoFuncionaStep[]` prop; when omitted, component keeps existing 4-step defaults (channel-variant safety)
- Grid uses a **static class map** (never dynamic interpolation — Tailwind requires literal strings for static extraction):

```typescript
// Safelist pattern — Tailwind cannot resolve `md:grid-cols-${n}`
const gridColsMap: Record<number, string> = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};
// Usage: className={`grid grid-cols-1 ${gridColsMap[steps.length]} gap-8`}
```

```typescript
export interface ComoFuncionaStep {
  number: string;
  title: string;
  description: string;
}

interface ComoFuncionaSectionProps {
  steps?: ComoFuncionaStep[];
}
```

### 4. AuthorityBlockSection (New)

Simple section displaying ATS platform compatibility. Positioned between ComoFunciona and BeforeAfterComparison.

```typescript
interface AuthorityBlockConfig {
  heading: string;
  platforms: string[];
  supportingText: string;
  disclaimer: string;  // Legal: no official ATS integration claim
}
```

**Visual structure:** 2-column grid (desktop) → left: HR specialist image + quote → right: platform badges + supporting text + disclaimer in muted smaller text.

### 5. GuaranteesBlockSection (New)

Trust signals section placed after the Authority block.

```typescript
interface GuaranteeItem {
  icon: string;  // Lucide icon name or identifier
  text: string;
}

interface GuaranteesBlockConfig {
  items: GuaranteeItem[];
}
```

**Visual structure:** Horizontal row (desktop) or vertical stack (mobile) of 3 guarantee cards, each with icon + text. Footer row: support agent avatar + WhatsApp CTA (moved from PricingSection since main LP removes pricing table).

### 6. DemoPreviewSection (New)

Static demonstration of the Applin analysis output. No API calls.

```typescript
interface DemoPreviewData {
  profile: {
    name: string;
    role: string;           // "Assistente Administrativo"
    location: string;
  };
  job: {
    title: string;
    company: string;        // Fictitious
    requirements: string[]; // 2-3 bullets shown in "Vaga analisada" card
  };
  jobDescription: string; // Full text — used by "Usar vaga de exemplo" in CanvasFlow
  score: {
    before: number;         // e.g., 41 — animated to `value`
    value: number;          // e.g., 84
    label: string;          // "Compatibilidade ATS"
  };
  keywords: {
    matched: string[];
    missing: string[];
  };
  beforeAfter: {
    sectionTitle: string;
    before: string;
    after: string;
  }[];
}
```

**Behavior:**
- Section has `id="demo-preview"` for scroll targeting
- "Ver exemplo" link in Hero uses `href="#demo-preview"` with smooth scroll
- Renders badge "Exemplo ilustrativo — nenhum dado seu é enviado"
- Fires `trackEvent('visualizou_demo_preview')` on first viewport entry (IntersectionObserver)
- All data imported statically from `demoPreviewData.ts` — zero network requests
- Replaces `AnalysisPreviewSection` on main LP (avoid duplicate score-84 demo)

### 7. InlineCta (New)

Post-demo call-to-action, rendered directly after DemoPreviewSection.

```typescript
interface InlineCtaProps {
  text: string;         // "Agora faça com seu currículo"
  buildHref: () => string;  // useUtmParams().buildCanvasUrl() — preserves attribution
}
```

### 8. AnnouncementBanner (Modified)

Notice banner component at the top of the landing pages.

**Behavior:**
- Remove any reference to downloading free templates.
- Add copy triggering curiosity on compatibility score and highlighting simplicity (needs only a base resume + simple vacancy).
- Desktop notice: `"🔍 Seu currículo passaria na triagem hoje? Descubra sua Nota de Compatibilidade em ~2 min — rápido, simples e gratuito →"`
- Mobile notice: `"🔍 Seu currículo passa na triagem? Teste sua Nota grátis em ~2 min →"`
- Links via `buildCanvasUrl()` instead of `/lp/template-gratis`.

### 9. FloatingCanvasButton (New)

Replaces `FloatingFeedbackButton` (which is imported in `apps/front/src/app/layout.tsx`).

**Behavior:**
- Renders as a floating pill button in the bottom right corner of all pages.
- Standard Next.js `usePathname` is used to hide the button on `/canvas`, `/admin`, and other system paths.
- On desktop, displays the text: `"Nota do Currículo 🔍"`.
- On mobile/tablet, displays a compact icon (e.g. `ScanSearch` or `FileText` or `Sparkles`).
- Clicking the button navigates via `buildCanvasUrl()` instead of showing a feedback popover form.
- Feedback path remains available via Footer and `/ajuda` (documented trade-off per Req 11.6).

### 10. BeforeAfterComparison (Modified)

Strategic component displaying original versus optimized resume text.

**Behavior:**
- Display a red badge in the "Antes - Genérico" card stating: `"Nota de Compatibilidade: 34% (Baixa Aderência) 🔴"`.
- Display a green badge in the "Depois - Adaptado para a vaga" card stating: `"Nota de Compatibilidade: 89% (Alta Aderência) 🟢"`.
- Style badges to be modern, pill-shaped, and visually outstanding to create curiosity and showcase the value proposition.



## Data Models

### Main Landing Hero Config (in `config.ts`)

```typescript
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export const mainLandingHeroConfig = {
  title: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  subtitle: "Descubra o que falta para passar na triagem automática — e receba uma versão otimizada com as palavras-chave que o robô do RH procura.",
  ctaLabel: "Analisar meu currículo gratuitamente",
  ctaHelper: `Análise e preview gratuitos em ~2 min. Download PDF + DOCX opcional por ${MICRO_SAAS_PRICE_LABEL} — pagamento único.`,
  subCta: "Veja sua Nota de Compatibilidade em ~2 min. Sem cartão de crédito para testar.",
  secondaryLink: {
    label: "Ver exemplo",
    href: "#demo-preview",
  },
};
```

### ComoFunciona Steps Config (in `config.ts`)

```typescript
export const mainLandingComoFuncionaSteps: ComoFuncionaStep[] = [
  {
    number: "01",
    title: "Envie seu currículo",
    description: "Faça upload do seu currículo atual em PDF ou Word — mesmo desatualizado.",
  },
  {
    number: "02",
    title: "Cole a vaga desejada",
    description: "A IA analisa a descrição da vaga e extrai as palavras-chave críticas para o ATS.",
  },
  {
    number: "03",
    title: "Identificação de gaps",
    description: "Comparamos seu currículo com os requisitos da vaga e mostramos o que está faltando.",
  },
  {
    number: "04",
    title: "Reescrita otimizada",
    description: "Suas experiências são reescritas com as palavras-chave certas, sem inventar nada.",
  },
  {
    number: "05",
    title: "Score ATS + Download",
    description: "Veja seu score de compatibilidade e baixe o PDF + DOCX prontos para enviar.",
  },
];
```

### Authority Block Config (in `config.ts`)

```typescript
export const authorityBlockConfig: AuthorityBlockConfig = {
  heading: "Formato otimizado para os principais sistemas de triagem",
  platforms: ["Gupy", "Workday", "Greenhouse"],
  supportingText: "Layout e estrutura pensados para leitura automática nos sistemas usados por grandes empresas brasileiras.",
  disclaimer: "A Applin não possui integração oficial com essas plataformas. Otimizamos formatação e palavras-chave para maximizar compatibilidade ATS.",
};
```

### Guarantees Block Config (in `config.ts`)

```typescript
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export const guaranteesBlockConfig: GuaranteesBlockConfig = {
  items: [
    { icon: "RefreshCw", text: "Reembolso integral em 7 dias — sem perguntas." },
    { icon: "Shield", text: "Seus dados protegidos pela LGPD." },
    { icon: "CreditCard", text: `Pagamento único de ${MICRO_SAAS_PRICE_LABEL} — sem assinatura ou renovação.` },
  ],
  support: {
    imageSrc: "/images/support_assistant.jpg",
    text: "Dúvidas? Fale com a Carol no WhatsApp. Atendimento em minutos.",
    whatsAppUrl: "SUPPORT_WHATSAPP_URL from @/lib/constants",
  },
};
```

### Social Counter Config (in `config.ts`)

```typescript
export const socialCounterConfig = {
  count: 1999,           // Single source of truth — update manually; also sync Footer on main LP
  fallbackCount: 1999,
  format: (count: number) => `${count.toLocaleString("pt-BR")} currículos analisados`,
};
```

### Demo Preview Data (in `demoPreviewData.ts`)

```typescript
export const demoPreviewData: DemoPreviewData = {
  profile: {
    name: "Ana Martins",
    role: "Assistente Administrativo",
    location: "São Paulo, SP",
  },
  job: {
    title: "Assistente Administrativo",
    company: "Empresa fictícia — Grupo Horizonte",
    requirements: [
      "Gestão de agenda executiva",
      "Controle de planilhas e fluxo documental",
      "Atendimento a clientes internos e externos",
    ],
  },
  jobDescription: "...", // Full JD text for CanvasFlow "Usar vaga de exemplo"
  score: {
    before: 41,
    value: 84,
    label: "Compatibilidade ATS",
  },
  keywords: {
    matched: [
      "organização de documentos",
      "atendimento ao cliente",
      "controle de planilhas",
      "comunicação",
      "trabalho em equipe",
    ],
    missing: [
      "gestão de agenda",
      "SAP",
      "pacote Office avançado",
      "relatórios gerenciais",
    ],
  },
  beforeAfter: [
    {
      sectionTitle: "Resumo Profissional",
      before: "Profissional com experiência em atendimento e organização de documentos.",
      after: "Assistente Administrativo com 3 anos de experiência em gestão documental, atendimento ao cliente e controle de processos. Domínio de planilhas, organização de agenda executiva e suporte a equipes multidisciplinares.",
    },
    {
      sectionTitle: "Experiência — Bullet principal",
      before: "Organizou documentos e informações internas.",
      after: "Gerenciou fluxo documental de 200+ processos/mês, garantindo rastreabilidade e conformidade com prazos internos via controle em planilhas Excel.",
    },
  ],
};
```

## Section Ordering (Updated `LandingPageClient.tsx`)

The new main landing page composition order:

```
1.  HeroSection (new ATS-pain copy + "Ver exemplo" link + subCta)
2.  SocialCounter ("X currículos analisados" — same count as Footer)
3.  SocialProofBar (unchanged)
4.  DorSection (unchanged)
5.  ComoFuncionaSection (5 steps via mainLandingComoFuncionaSteps prop)
6.  AuthorityBlockSection (NEW)
7.  GuaranteesBlockSection (NEW — includes WhatsApp support footer)
8.  BeforeAfterComparison (admin-sector bullets + score badges)
9.  DemoPreviewSection (NEW — replaces AnalysisPreviewSection)
10. InlineCta (NEW)
11. MicroSaasValueSection (unchanged — soft price anchor pillar)
12. TestimonialsSection (unchanged)
13. AudienceSection (unchanged)
14. InterviewConversionSection (unchanged)
15. MessageReinforcementSection (unchanged)
16. FaqSection (unchanged)
17. CtaFinalSection (unchanged)

REMOVED from main LP: PricingSection, AnalysisPreviewSection
```


## "Ver exemplo" Demo Flow

Technical flow when a visitor clicks "Ver exemplo":

1. User clicks the secondary link in the Hero (`<a href="#demo-preview">`)
2. Browser performs smooth scroll (`scroll-behavior: smooth` via Tailwind `scroll-smooth` on `<html>`)
3. `DemoPreviewSection` (id=`demo-preview`) comes into viewport
4. Component renders pre-computed data from `demoPreviewData.ts` — no fetch, no loading state
5. Content is immediately visible: profile card → score gauge → keyword chips → before/after diff
5. Below the demo, `InlineCta` renders with "Agora faça com seu currículo" linking via `buildCanvasUrl()`
6. Hero fires `trackEvent('clicou_ver_exemplo')` on secondary link click

**Key constraint:** Zero API calls. All demo content is statically imported at build time.

## Channel Variant Isolation Strategy

The channel-variant LPs (`LpPageClient.tsx`) use `landingPagesRegistry` from `landingPages.ts` for their config. The isolation strategy:

1. **No changes** to `landingPages.ts` — the registry object remains identical
2. **No changes** to `LpPageClient.tsx` — it continues assembling sections from its own config
3. New config constants in `config.ts` are only consumed by `LandingPageClient.tsx`
4. New components (AuthorityBlock, Guarantees, DemoPreview, InlineCta) are only imported in `LandingPageClient.tsx`
5. The `ComoFuncionaSection` accepts optional `steps` prop — channel variants that import it without props keep 4-step defaults

## Error Handling

- **Social counter unavailable:** Uses `socialCounterConfig.fallbackCount`
- **Demo data integrity:** Compile-time static — no runtime failure modes
- **Smooth scroll unsupported:** Native anchor `#demo-preview` still works
- **Missing image assets:** Components fall back to initials/placeholder (Req 13.6)
- **Canvas 429 rate limit:** Toast with WhatsApp fallback (Req 22.1)
- **Canvas generation timeout (>120s):** Recovery UI with retry (Req 22.2)
- **Expired publicEditToken (401/403):** Session-expired message + reset CTA (Req 22.3)
- **Pedido polling >2min pending:** Reassurance copy + WhatsApp after 5min (Req 23)

## Price & Metadata Sync

- `LandingPageClient.tsx` JSON-LD `offers.price` MUST import `MICRO_SAAS_PRICE` from `@/lib/billing`
- `curriculo-com-ia/page.tsx` metadata descriptions MUST use `MICRO_SAAS_PRICE_LABEL`
- Canvas unlock CTA already uses `formatCurrency(microSaasPrice)` — investment copy added there (Req 16)

## Performance Considerations

- All new sections are pure static renders — no data fetching, no suspense boundaries needed.
- Demo preview data is small (~2KB) and bundled with the page chunk.
- No additional network requests introduced.
- **Image Optimization (Next.js `<Image />`):** To avoid page weight bloat and conversion drop-offs, all new image assets MUST be loaded using the Next.js `next/image` component.
  - DO NOT use the standard HTML `<img>` tag.
  - The hero image (`/images/successful_candidate.jpg`) MUST use the `priority` prop since it is loaded above-the-fold, preventing LCP (Largest Contentful Paint) delays.
  - All other images (`hr_specialist_smiling.jpg`, `support_assistant.jpg`, and testimonial avatars) MUST be lazy-loaded (default behavior of `<Image />`) and specify appropriate `width`/`height` or `sizes` properties to prevent Cumulative Layout Shift (CLS).
- New components can use the existing Framer Motion `whileInView` pattern for entrance animations.

---

## Visual Assets Design

To increase credibility and conversion, four high-quality, professional image assets of real people are integrated into the main landing page components.

### Image Asset Registry
All image files are stored in the public assets directory `apps/front/public/images/`:
1. `/images/hr_specialist_smiling.jpg`: Used in `AuthorityBlockSection` to represent an HR recruiter.
2. `/images/successful_candidate.jpg`: Used in `HeroSection` as a visual representation of career success.
3. `/images/support_assistant.jpg`: Used in `GuaranteesBlockSection` footer (NOT PricingSection on main LP).
4. `/images/candidate_avatar_female.jpg`: Used as a natural headshot inside `Testimonials` to replace generic text initials.

### Component Layout Changes (Mockup & Rendering)

#### 1. AuthorityBlockSection
* **Layout:** Grid system (2-column on desktop, single-column on mobile).
* **Left Column:** Displays `/images/hr_specialist_smiling.jpg` styled with `rounded-2xl` and a sutil box shadow. Below the image, renders the text:
  > *"Sistemas automáticos eliminam currículos sem formatação legível. O modelo da Applin é exatamente o que nós, recrutadores, gostamos de ler."*
  > — **Juliana Costa**, Especialista em Recrutamento & Seleção.
* **Right Column:** Displays the platform compatibility logos and description.

#### 2. HeroSection
* **Layout:** A floating card positioned next to the hero copy on desktop.
* **Content:** Displays `/images/successful_candidate.jpg` with admin-sector success card:
  * Text: *"A Ana otimizou seu currículo para Assistente Administrativo e aumentou a Nota de Compatibilidade de 41% para 84%."*
* **Fallback:** If image missing, render text-only card without broken image.

#### 3. GuaranteesBlockSection (support footer)
* **Layout:** Below guarantee cards, inline row with avatar + WhatsApp link.
* **Content:** 40×40px avatar `/images/support_assistant.jpg` with green online dot.
  * Text: *"Dúvidas? Fale com a Carol no WhatsApp. Atendimento em minutos."*

#### 4. PricingSection (Channel LPs and /precos only)
* Support avatar and investment copy apply here when PricingSection is rendered outside main LP.

#### 5. Testimonials
* **Layout:** Standard testimonial cards list.
* **Content:** Testimonial objects include `photoUrl` when available; fallback to initials if image missing.

#### 6. GuidedHeroForm and CanvasFlow UX Enhancements
* **"Usar vaga de exemplo" link:** Pre-fills textarea from `demoPreviewData.jobDescription`.
* **Job Description Textarea Placeholder & Tooltip:**
  - Append a helper tip paragraph right below the textarea inside `GuidedHeroForm.tsx`:
    ```tsx
    <p className="text-[11px] text-muted-foreground/60">
      Dica: Quanto mais completa a descrição da vaga (incluindo competências e responsabilidades), melhor a IA irá identificar as palavras-chave necessárias.
    </p>
    ```
* **Dropzone Sub-text:**
  - Update the mime-type description text from `"PDF ou DOCX"` to `"PDF ou DOCX (Até 5MB)"`.
* **Frontend Upload Validation:**
  - In `CanvasFlow.tsx` (`handleFileChange` method), intercept the selected file:
    ```typescript
    const handleFileChange = (newFile: File | null) => {
      if (newFile) {
        // Size validation: 5MB limit
        if (newFile.size > 5 * 1024 * 1024) {
          addToast('O currículo deve ter no máximo 5MB.', 'error');
          return;
        }
        // Format validation: pdf, doc, docx
        const validExtensions = ['.pdf', '.doc', '.docx'];
        const fileExtension = newFile.name.substring(newFile.name.lastIndexOf('.')).toLowerCase();
        if (!validExtensions.includes(fileExtension)) {
          addToast('Formato inválido. Envie um arquivo PDF ou Word (.doc, .docx).', 'error');
          return;
        }
      }
      setFile(newFile);
      setFileName(newFile?.name || null);
      if (newFile) setSourceMode('file');
    };
    ```
  - Import `useToastStore` in `CanvasFlow.tsx` if not already imported to trigger standard error toasts.

#### 7. Investment, Habit Loop, and Speed Copywriting Integration
* **Investment Copywriting (Canvas unlock + PricingSection on channel LPs):**
  - In `CanvasFlow.tsx` unlock CTA area, below price:
    ```tsx
    <p className="mt-2 text-xs text-amber-500/90 max-w-[240px] mx-auto leading-relaxed">
      {MICRO_SAAS_PRICE_LABEL} não é um custo, é um investimento que se paga no primeiro dia de trabalho...
    </p>
    ```
  - Same pattern in `PricingSection.tsx` for Channel_Variant_LPs (dynamic price, not hardcoded).
* **Habit Loop Copywriting:**
  - Append habit block to `ComoFuncionaSection` (main LP only via prop or wrapper) including fair-use: "Até 3 análises gratuitas por hora".
    ```tsx
    <div className="mt-12 text-center max-w-3xl mx-auto border border-brand/20 bg-brand/5 p-5 rounded-2xl">
      <p className="text-sm md:text-base font-medium text-foreground">
        <strong>Crie o hábito da aprovação:</strong> ... Adapte em ~2 minutos e concorra com vantagem real. Até 3 análises gratuitas por hora.
      </p>
    </div>
    ```
  - In `CanvasFlow.tsx` (Form start state, above the e-mail input), render the habit tip:
    ```tsx
    <div className="mb-4 text-xs bg-brand/10 border border-brand/20 text-foreground p-3.5 rounded-xl leading-relaxed">
      💡 <strong>Dica de Hábito:</strong> Sempre que encontrar uma nova vaga no LinkedIn, Gupy ou Indeed, não envie o mesmo arquivo. Passe aqui, gere a versão com as palavras-chave certas daquela vaga e garanta que seu currículo passe no filtro.
    </div>
    ```
* **Speed and Ease Copywriting:**
  - Use "~2 min" / "cerca de 2 minutos" everywhere (Req 18) — not absolute "menos de 2 minutos".
  - In `CanvasFlow.tsx` (above form title):
    ```tsx
    <div className="inline-flex ...">⏱️ Leva cerca de 2 minutos</div>
    ```

#### 8. BeforeAfterComparison (main LP admin-sector copy)

Replace marketing bullets with administrative assistant examples aligned with `demoPreviewData`:

| Antes | Depois |
|---|---|
| "Responsável por organizar documentos e apoiar a equipe." | "Gerenciou fluxo documental de 200+ processos/mês com rastreabilidade via planilhas Excel." |
| "Atendimento telefônico e recepção de visitantes." | "Conduziu atendimento multicanal (telefone, e-mail, presencial) para 50+ clientes/dia com SLA de 98%." |
| "Apoio em tarefas administrativas do departamento." | "Estruturou agenda executiva e controle de prazos para diretoria, reduzindo conflitos de horário em 30%." |

---

## Testing Strategy

### Unit Tests (Example-Based)

- **Hero copy verification:** Assert that `mainLandingHeroConfig` contains the exact headline, subtitle, CTA label, and helper text strings specified in Requirements 1.1–1.6
- **ComoFunciona steps:** Assert `comoFuncionaSteps` has length 5, and each step matches the expected title/description from Requirements 2.1–2.6
- **Authority block config:** Assert heading, platforms list (≥3 items including Gupy/Workday/Greenhouse), and supporting text match Requirements 3.2–3.4
- **Hero copy verification:** Assert `mainLandingHeroConfig` uses `MICRO_SAAS_PRICE_LABEL` in ctaHelper (Req 1.5, 20)
- **Guarantees block config:** Assert price item interpolates `MICRO_SAAS_PRICE_LABEL` (Req 4.4, 20)
- **Analytics events:** Assert demo section fires `clicou_ver_exemplo`, `visualizou_demo_preview`, `clicou_cta_pos_demo` (Req 21)
- **Section removal:** Assert main LP does NOT render `PricingSection` or `AnalysisPreviewSection` (Req 19)
- **Demo preview static data:** Assert the data file contains profile, score, keywords, and beforeAfter sections (Requirements 6.2–6.6)
- **No API calls in demo:** Verify component renders without any fetch/axios mocks being triggered (Requirement 6.7)
- **Inline CTA text:** Assert the CTA text matches "Agora faça com seu currículo" (Requirement 7.2)

### Property Tests

- **Social counter format:** Generate random positive integers and verify the format function always produces a valid `"{number} currículos analisados"` string
- **Channel variant isolation:** Snapshot-compare all 12 entries in `landingPagesRegistry` against a known baseline to ensure no accidental mutations
- **Demo data completeness:** Validate structural invariants on any `DemoPreviewData` object (score range, non-empty arrays, non-empty strings)

### Integration Tests

- **Section ordering:** Render `LandingPageClient` and verify the DOM order matches the expected section sequence (Authority after ComoFunciona, Guarantees after Authority, Demo after BeforeAfter)
- **Scroll behavior:** Verify "Ver exemplo" link targets `#demo-preview` anchor
- **CTA navigation:** Verify primary CTA links to `/canvas`

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Social counter format consistency

For any positive integer count value, the social counter format function SHALL produce a string matching the pattern `"{formatted_number} currículos analisados"` where `{formatted_number}` is the locale-formatted (`pt-BR`) representation of the count.

**Validates: Requirements 5.2**

### Property 2: Channel variant registry immutability

For any channel variant key in `landingPagesRegistry` (instagram, whatsapp, google, facebook, reddit, linkedin, estagio, junior, gupy, tech, template-gratis, template-gratis-obrigado), the configuration object SHALL be deeply equal to its known baseline snapshot — ensuring no hero copy, section order, or content was modified by the landing copy repositioning changes.

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 4: Price label consistency

For any surface rendering price copy in this feature (hero helper, guarantees, JSON-LD, canvas unlock), the displayed price SHALL equal `MICRO_SAAS_PRICE_LABEL` at build/runtime — no hardcoded currency strings.

**Validates: Requirements 20.1, 20.4**

### Property 3: Demo preview data completeness

For any valid `DemoPreviewData` object, it SHALL contain a non-empty `profile.role`, `job.title`, `jobDescription`, `score.before` and `score.value` between 0 and 100, at least one item in `keywords.matched` and `keywords.missing`, and at least one entry in `beforeAfter` with non-empty strings.

**Validates: Requirements 6.2, 6.4, 6.5, 6.7**
