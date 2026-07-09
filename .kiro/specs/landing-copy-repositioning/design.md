# Design Document: Landing Copy Repositioning

## Overview

This design describes the technical approach for repositioning the Applin main landing page copy from a generic "generate a resume with AI" message to a pain-driven "your resume is being eliminated by ATS" narrative. It also introduces a static "Ver exemplo" demo preview, new authority/guarantee blocks, and a social counter — all without backend changes.

The scope is limited to the **Main_Landing_Page** (`/curriculo-com-ia` default route via `LandingPageClient.tsx`). The 12 channel-variant LPs (`LpPageClient.tsx` + `landingPagesRegistry`) remain untouched.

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

- Move `steps` to `config.ts` as an exported constant `comoFuncionaSteps`
- Component imports and iterates over config data
- Grid changes from `md:grid-cols-4` to `md:grid-cols-5` for 5 steps

```typescript
export interface ComoFuncionaStep {
  number: string;
  title: string;
  description: string;
}
```

### 4. AuthorityBlockSection (New)

Simple section displaying ATS platform compatibility. Positioned between ComoFunciona and BeforeAfterComparison.

```typescript
interface AuthorityBlockConfig {
  heading: string;
  platforms: string[];
  supportingText: string;
}
```

**Visual structure:** Centered heading → horizontal row of platform names/badges → supporting text below.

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

**Visual structure:** Horizontal row (desktop) or vertical stack (mobile) of 3 guarantee cards, each with icon + text.

### 6. DemoPreviewSection (New)

Static demonstration of the Applin analysis output. No API calls.

```typescript
interface DemoPreviewData {
  profile: {
    name: string;
    role: string;           // "Assistente Administrativo"
    location: string;
  };
  score: {
    value: number;          // e.g., 84
    label: string;          // "Compatibilidade ATS"
  };
  keywords: {
    matched: string[];      // Keywords found in the resume
    missing: string[];      // Keywords from JD not in resume
  };
  beforeAfter: {
    sectionTitle: string;   // e.g., "Resumo Profissional"
    before: string;         // Original text
    after: string;          // Optimized text
  }[];
}
```

**Behavior:**
- Section has `id="demo-preview"` for scroll targeting
- "Ver exemplo" link in Hero uses `href="#demo-preview"` with smooth scroll
- All data is imported statically from `demoPreviewData.ts`
- Zero network requests during render

### 7. InlineCta (New)

Post-demo call-to-action, rendered directly after DemoPreviewSection.

```typescript
interface InlineCtaProps {
  text: string;         // "Agora faça com seu currículo"
  href: string;         // "/canvas" or "#hero"
}
```

### 8. AnnouncementBanner (Modified)

Notice banner component at the top of the landing pages.

**Behavior:**
- Remove any reference to downloading free templates.
- Add copy triggering curiosity on compatibility score and highlighting simplicity (needs only a base resume + simple vacancy).
- Desktop notice: `"🔍 Quer saber se seu currículo passa na triagem? Cole seu currículo base e a vaga desejada para ver a Nota de Compatibilidade do seu currículo gratuitamente! →"`
- Mobile notice: `"🔍 Seu currículo passa na triagem? Descubra a Nota de Compatibilidade do seu currículo grátis →"`
- Links to `/canvas` instead of `/lp/template-gratis`.

### 9. FloatingCanvasButton (New)

Replaces `FloatingFeedbackButton` (which is imported in `apps/front/src/app/layout.tsx`).

**Behavior:**
- Renders as a floating pill button in the bottom right corner of all pages.
- Standard Next.js `usePathname` is used to hide the button on `/canvas`, `/admin`, and other system paths.
- On desktop, displays the text: `"Nota do Currículo 🔍"`.
- On mobile/tablet, displays a compact icon (e.g. `ScanSearch` or `FileText` or `Sparkles`).
- Clicking the button directly navigates to `/canvas` instead of showing a feedback popover form.

### 10. BeforeAfterComparison (Modified)

Strategic component displaying original versus optimized resume text.

**Behavior:**
- Display a red badge in the "Antes - Genérico" card stating: `"Nota de Compatibilidade: 34% (Baixa Aderência) 🔴"`.
- Display a green badge in the "Depois - Adaptado para a vaga" card stating: `"Nota de Compatibilidade: 89% (Alta Aderência) 🟢"`.
- Style badges to be modern, pill-shaped, and visually outstanding to create curiosity and showcase the value proposition.



## Data Models

### Main Landing Hero Config (in `config.ts`)

```typescript
export const mainLandingHeroConfig = {
  title: "Seu currículo está sendo eliminado antes de qualquer entrevista",
  subtitle: "Descubra o que falta para passar na triagem automática — e receba uma versão otimizada com as palavras-chave que o robô do RH procura.",
  ctaLabel: "Analisar meu currículo gratuitamente",
  ctaHelper: "Análise e visualização gratuitas em menos de 2 minutos. Download opcional em PDF + DOCX disponível após a geração.",
  secondaryLink: {
    label: "Ver exemplo",
    href: "#demo-preview",
  },
};

```

### ComoFunciona Steps Config (in `config.ts`)

```typescript
export const comoFuncionaSteps: ComoFuncionaStep[] = [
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
  heading: "Compatível com os principais sistemas de triagem",
  platforms: ["Gupy", "Workday", "Greenhouse"],
  supportingText: "Formato otimizado para passar na leitura automática dos sistemas usados por grandes empresas brasileiras.",
};
```

### Guarantees Block Config (in `config.ts`)

```typescript
export const guaranteesBlockConfig: GuaranteesBlockConfig = {
  items: [
    { icon: "RefreshCw", text: "Reembolso integral em 7 dias — sem perguntas." },
    { icon: "Shield", text: "Seus dados protegidos pela LGPD." },
    { icon: "CreditCard", text: "Pagamento único de R$19 — sem assinatura ou renovação." },
  ],
};
```

### Social Counter Config (in `config.ts`)

```typescript
export const socialCounterConfig = {
  fallbackCount: 1247,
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
  score: {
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
1.  HeroSection (new ATS-pain copy + "Ver exemplo" link)
2.  SocialCounter ("X currículos analisados")
3.  SocialProofBar (unchanged — companies marquee)
4.  DorSection (unchanged)
5.  ComoFuncionaSection (5 steps from config)
6.  AuthorityBlockSection (NEW — Gupy/Workday/Greenhouse)
7.  GuaranteesBlockSection (NEW — refund, LGPD, no subscription)
8.  BeforeAfterComparison (unchanged)
9.  DemoPreviewSection (NEW — static demo with score/keywords/before-after)
10. InlineCta (NEW — "Agora faça com seu currículo")
11. AnalysisPreviewSection (unchanged)
12. MicroSaasValueSection (unchanged)
13. TestimonialsSection (unchanged)
14. AudienceSection (unchanged)
15. InterviewConversionSection (unchanged)
16. MessageReinforcementSection (unchanged)
17. FaqSection (unchanged)
18. CtaFinalSection (unchanged)
```


## "Ver exemplo" Demo Flow

Technical flow when a visitor clicks "Ver exemplo":

1. User clicks the secondary link in the Hero (`<a href="#demo-preview">`)
2. Browser performs smooth scroll (`scroll-behavior: smooth` via Tailwind `scroll-smooth` on `<html>`)
3. `DemoPreviewSection` (id=`demo-preview`) comes into viewport
4. Component renders pre-computed data from `demoPreviewData.ts` — no fetch, no loading state
5. Content is immediately visible: profile card → score gauge → keyword chips → before/after diff
6. Below the demo, `InlineCta` renders with "Agora faça com seu currículo" linking to `/canvas`

**Key constraint:** Zero API calls. All demo content is statically imported at build time.

## Channel Variant Isolation Strategy

The channel-variant LPs (`LpPageClient.tsx`) use `landingPagesRegistry` from `landingPages.ts` for their config. The isolation strategy:

1. **No changes** to `landingPages.ts` — the registry object remains identical
2. **No changes** to `LpPageClient.tsx` — it continues assembling sections from its own config
3. New config constants in `config.ts` are only consumed by `LandingPageClient.tsx`
4. New components (AuthorityBlock, Guarantees, DemoPreview, InlineCta) are only imported in `LandingPageClient.tsx`
5. The `ComoFuncionaSection` change reads steps from config — channel variants using this component would also get 5 steps, but channel variants use their own section assembly and don't import `ComoFuncionaSection` directly (they use the `LpSection` enum which maps to different section components)

## Error Handling

- **Social counter unavailable:** Falls back to `socialCounterConfig.fallbackCount` (static number)
- **Demo data integrity:** Data is compile-time static — no runtime failure modes
- **Smooth scroll unsupported:** Native anchor behavior (`#demo-preview`) still jumps to the section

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
3. `/images/support_assistant.jpg`: Used in `PricingSection` next to the WhatsApp support CTA to humanize support.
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
* **Content:** Displays the `/images/successful_candidate.jpg` image styled as a small success notification card with a green positive badge:
  * Text: *"O Bruno otimizou seu currículo para Assistente de Vendas e conseguiu 3 entrevistas na mesma semana."*

#### 3. PricingSection
* **Layout:** Inside the trust/guarantees block footer, next to the WhatsApp support link.
* **Content:** A small 40x40px rounded avatar using `/images/support_assistant.jpg` with a green indicator dot (representing "Online").
  * Text: *"Dúvidas? Fale com a Carol no WhatsApp. Atendimento em minutos."*

#### 4. Testimonials
* **Layout:** The standard testimonial cards list.
* **Content:** Testimonial objects in config are updated to include a `photoUrl` field pointing to `/images/candidate_avatar_female.jpg` and other candidate assets, replacing the fallback avatar initials.

#### 5. GuidedHeroForm and CanvasFlow UX Enhancements
* **Job Description Textarea Placeholder & Tooltip:**
  - Update `placeholder` in `GuidedHeroForm.tsx` to: `"Cole aqui os detalhes da vaga (ex: Requisitos, Atribuições, Tecnologias desejadas)..."`.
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

#### 6. Investment, Habit Loop, and Speed Copywriting Integration
* **Investment Copywriting:**
  - In `PricingSection.tsx` (Card 2: Paid Download), insert the following text directly below the price tag:
    ```tsx
    <p className="mt-2 text-xs text-amber-500/90 max-w-[240px] mx-auto leading-relaxed">
      R$ 19 não é um custo, é um investimento que se paga no primeiro dia de trabalho. Acelerar sua contratação em apenas um dia já economiza semanas de boletos acumulados.
    </p>
    ```
  - In `config.ts` (`mainLandingHeroConfig`), update `ctaHelper` to focus on speed and transparency:
    ```typescript
    ctaHelper: "Análise e visualização gratuitas em menos de 2 minutos. Download opcional em PDF + DOCX disponível após a geração."
    ```
* **Habit Loop Copywriting:**
  - Append the habit block to `ComoFuncionaSection.tsx` below the steps grid (centered container):
    ```tsx
    <div className="mt-12 text-center max-w-3xl mx-auto border border-brand/20 bg-brand/5 p-5 rounded-2xl">
      <p className="text-sm md:text-base font-medium text-foreground">
        <strong>Crie o hábito da aprovação:</strong> Nunca submeta uma candidatura às cegas. Descubra a Nota de Compatibilidade do seu currículo base contra os requisitos da vaga antes de enviar. Adapte em 2 minutos e concorra com vantagem real.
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
  - In `AnnouncementBanner.tsx`, update notice copies:
    - Desktop: `"🔍 Seu currículo passaria na triagem hoje? Descubra sua Nota de Compatibilidade em menos de 2 minutos! É rápido, simples e gratuito →"`
    - Mobile/Tablet: `"🔍 Seu currículo passa na triagem? Teste sua Nota de Compatibilidade grátis em 2 min →"`
  - In `CanvasFlow.tsx` (above the input form title), render the timer badge:
    ```tsx
    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 uppercase tracking-wide mb-1">
      ⏱️ Leva menos de 2 minutos
    </div>
    ```

---

## Testing Strategy

### Unit Tests (Example-Based)

- **Hero copy verification:** Assert that `mainLandingHeroConfig` contains the exact headline, subtitle, CTA label, and helper text strings specified in Requirements 1.1–1.6
- **ComoFunciona steps:** Assert `comoFuncionaSteps` has length 5, and each step matches the expected title/description from Requirements 2.1–2.6
- **Authority block config:** Assert heading, platforms list (≥3 items including Gupy/Workday/Greenhouse), and supporting text match Requirements 3.2–3.4
- **Guarantees block config:** Assert 3 guarantee items with exact text from Requirements 4.2–4.4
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

### Property 3: Demo preview data completeness

For any valid `DemoPreviewData` object, it SHALL contain a non-empty `profile.role`, a numeric `score.value` between 0 and 100, at least one item in `keywords.matched`, at least one item in `keywords.missing`, and at least one entry in `beforeAfter` with non-empty `before` and `after` strings.

**Validates: Requirements 6.2, 6.3, 6.4, 6.5**
