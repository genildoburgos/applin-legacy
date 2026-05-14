# Design Document: Nova Landing Page Applin

## Overview

Reestruturação da landing page (`apps/front/src/app/page.tsx`) para implementar o esqueleto de 11 seções definido no documento de conteúdo, com a mensagem central "Cada vaga pede um currículo específico" repetida ao longo da página. A implementação reutiliza componentes existentes (adaptando conteúdo/props), cria um novo componente `MessageReinforcementSection` para a Seção 9, e reorganiza a composição da página mantendo o sistema de A/B testing existente.

## Main Algorithm/Workflow

```mermaid
sequenceDiagram
    participant User as Visitante
    participant Page as page.tsx
    participant AB as A/B Variants
    participant Sections as Section Components
    participant Config as landing/config.ts

    User->>Page: GET /
    Page->>AB: readOrCreateVariant()
    AB-->>Page: { heroVariant, flowVariant }
    Page->>Config: Import section content data
    Config-->>Page: Content arrays & strings
    Page->>Sections: Render 11 sections in order
    Sections-->>User: Rendered landing page
```

## Core Interfaces/Types

```typescript
// apps/front/src/components/landing/config.ts — New content types

export interface PainCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface MetricItem {
  value: string;
  description: string;
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export interface AudienceCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface ChecklistItem {
  text: string;
  checked?: boolean;
}

export interface SectionContent {
  headline: string;
  subheadline?: string;
  closingPhrase?: string;
  ctaLabel: string;
  ctaHref: string;
}
```

```typescript
// Props interfaces for adapted components

interface HeroSectionProps {
  variant: "A" | "B";
  flowVariant: "A" | "B";
}

interface DorSectionProps {
  headline: string;
  description: string;
  cards: PainCard[];
  closingPhrase: string;
}

interface ProofOfValueSectionProps {
  headline: string;
  subheadline: string;
  metrics: MetricItem[];
}

interface BeforeAfterComparisonProps {
  // No props needed — content is self-contained
}

interface ComoFuncionaSectionProps {
  // No props needed — content is self-contained (steps already match spec)
}

interface AudienceSectionProps {
  headline: string;
  description: string;
  cards: AudienceCard[];
  closingPhrase: string;
}

interface MessageReinforcementSectionProps {
  headline: string;
  description: string;
  checklist: ChecklistItem[];
  ctaLabel: string;
  ctaHref: string;
}

interface FaqSectionProps {
  // No props — uses faqQuestions from config.ts
}

interface CtaFinalSectionProps {
  // No props needed — content adapted inline
}
```

## Key Functions with Formal Specifications

### Function 1: LandingPage (page.tsx)

```typescript
export default function LandingPage(): JSX.Element
```

**Preconditions:**
- `window.localStorage` is accessible (client-side rendering)
- All section components are importable
- `config.ts` exports valid content data

**Postconditions:**
- Renders exactly 11 sections in the specified order
- A/B variant state is persisted to localStorage
- `trackEvent('visitou_landing', ...)` is called once on mount
- All sections are wrapped in `<main>` with proper semantic structure

**Section Order:**
1. HeroSection (variant-aware)
2. SocialProofBar
3. DorSection (Seção 3 — Alerta/Problema)
4. ProofOfValueSection (Seção 4 — Métricas)
5. BeforeAfterComparison (Seção 5)
6. ComoFuncionaSection (Seção 6)
7. AudienceSection (Seção 7 — Iniciantes/estagiários)
8. TestimonialsSection (Seção 8)
9. MessageReinforcementSection (Seção 9 — NEW)
10. FaqSection (Seção 10)
11. CtaFinalSection (Seção 11)

### Function 2: MessageReinforcementSection (NEW component)

```typescript
export default function MessageReinforcementSection({
  headline,
  description,
  checklist,
  ctaLabel,
  ctaHref,
}: MessageReinforcementSectionProps): JSX.Element
```

**Preconditions:**
- `checklist` has at least 1 item
- `ctaLabel` and `ctaHref` are non-empty strings
- `headline` and `description` are non-empty strings

**Postconditions:**
- Renders a section with `py-16 md:py-24` spacing
- Displays headline as `<h2>` with standard typography
- Renders checklist items with `CheckCircle2` icons
- Renders a CTA button with `variant="brand"` linking to `ctaHref`
- Follows `boas_praticas_frontend_mvp.md` constraints (no shadow > sm, no transition-all, etc.)
- Uses semantic tokens: `bg-background`, `text-foreground`, `text-muted-foreground`

### Function 3: Updated DorSection (adapt content)

```typescript
export default function DorSection(): JSX.Element
```

**Preconditions:**
- Component is rendered within the landing page layout

**Postconditions:**
- Headline updated to: "Um currículo genérico pode estar te eliminando antes da entrevista."
- Description paragraph added below headline
- 3 cards rendered with content from Seção 3 of the spec
- Closing phrase rendered: "Antes de aplicar, pergunte: meu currículo foi escrito para esta vaga ou é só uma versão genérica?"
- Card icons remain contextually appropriate (can change from current)

### Function 4: Updated ProofOfValueSection (adapt to metrics)

```typescript
export default function ProofOfValueSection(): JSX.Element
```

**Preconditions:**
- Component is rendered within the landing page layout

**Postconditions:**
- Headline: "Adaptar o currículo muda a forma como você compete por uma vaga."
- Displays 4 metric cards with value + description format
- Metrics: "Até 5 minutos", "1 currículo para cada vaga", "Palavras-chave identificadas automaticamente", "Versão otimizada para ATS e recrutadores"
- Layout: grid with 2 or 4 columns responsive
- Uses `Card` component with `bg-card border-border shadow-sm rounded-2xl`

### Function 5: Updated AudienceSection (adapt to beginners focus)

```typescript
export default function AudienceSection(): JSX.Element
```

**Preconditions:**
- Component is rendered within the landing page layout

**Postconditions:**
- Headline: "Mesmo com pouca experiência, seu currículo pode parecer mais forte."
- Description paragraph about not needing years of experience
- 3 cards: "Para estagiários", "Para primeiro emprego", "Para transição de carreira"
- Closing phrase: "Não é sobre inventar experiência. É sobre apresentar melhor o que você já fez para a vaga certa."
- CTA button with `variant="brand"`

### Function 6: Updated SocialProofBar (adapt content)

```typescript
export default function SocialProofBar(): JSX.Element
```

**Preconditions:**
- Component is rendered within the landing page layout

**Postconditions:**
- Label text: "Profissionais usam a Applin para adaptar currículos para vagas em empresas como:"
- Logos: Google, LinkedIn, Nubank, iFood, Mercado Livre, Itaú, Ambev, Accenture
- Disclaimer: "Logos representam empresas citadas em vagas-alvo dos usuários e não indicam contratação garantida."

### Function 7: Updated FaqSection (new questions from spec)

```typescript
// config.ts — updated faqQuestions array
export const faqQuestions: FAQItem[] = [...]
```

**Preconditions:**
- `faqQuestions` array is non-empty

**Postconditions:**
- Contains exactly 7 FAQ items from the spec document (Seção 10)
- Questions match the spec: "O primeiro currículo é grátis?", "A Applin inventa experiências?", etc.
- Answers updated to match spec content

### Function 8: Updated CtaFinalSection (adapt content)

```typescript
export default function CtaFinalSection(): JSX.Element
```

**Preconditions:**
- Component is rendered within the landing page layout

**Postconditions:**
- Headline: "Não aplique no automático."
- Description about adapting before sending
- CTA: "Adaptar meu currículo grátis"
- Supporting text: "Leva poucos minutos. Pode fazer diferença na triagem. E ajuda você a aplicar com mais confiança."

## Algorithmic Pseudocode

### Page Composition Algorithm

```typescript
// page.tsx — Main composition logic
function LandingPage() {
  // Step 1: Initialize A/B variants (existing logic preserved)
  const [variants] = useState(() => {
    const heroVariant = readOrCreateVariant(HERO_VARIANT_KEY);
    const flowVariant = readOrCreateVariant(FLOW_VARIANT_KEY);
    return { heroVariant, flowVariant };
  });

  // Step 2: Track page visit
  useEffect(() => {
    trackEvent('visitou_landing', {
      heroVariant: variants.heroVariant,
      flowVariant: variants.flowVariant,
    });
  }, [variants]);

  // Step 3: Render fixed section order (no more flowVariant reordering)
  // The new spec defines a fixed 11-section order
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />
      <main>
        {/* Section 1 */} <HeroSection variant={heroVariant} flowVariant={flowVariant} />
        {/* Section 2 */} <SocialProofBar />
        {/* Section 3 */} <DorSection />
        {/* Section 4 */} <ProofOfValueSection />
        {/* Section 5 */} <BeforeAfterComparison />
        {/* Section 6 */} <ComoFuncionaSection />
        {/* Section 7 */} <AudienceSection />
        {/* Section 8 */} <TestimonialsSection />
        {/* Section 9 */} <MessageReinforcementSection />
        {/* Section 10 */} <FaqSection />
        {/* Section 11 */} <CtaFinalSection />
      </main>
      <Footer />
    </div>
  );
}
```

**Preconditions:**
- All 11 section components are available
- localStorage is accessible for A/B variant persistence

**Postconditions:**
- Page renders all 11 sections in fixed order
- A/B testing preserved for hero copy variant
- flowVariant kept for analytics but no longer reorders sections

**Loop Invariants:** N/A (no loops in composition)

### Component Adaptation Strategy

```typescript
// Decision algorithm for each section
ALGORITHM adaptComponent(sectionNumber: number)
INPUT: sectionNumber (1-11), specContent from esqueleto document
OUTPUT: Implementation decision

BEGIN
  MATCH sectionNumber WITH
    | 1 → REUSE HeroSection (update headline copy for variant B to match spec)
    | 2 → ADAPT SocialProofBar (update logos list + add disclaimer)
    | 3 → ADAPT DorSection (new headline, new cards content, add closing phrase)
    | 4 → ADAPT ProofOfValueSection (change from feature cards to metric cards)
    | 5 → REUSE BeforeAfterComparison (content already matches spec)
    | 6 → REUSE ComoFuncionaSection (steps already match spec)
    | 7 → ADAPT AudienceSection (reduce to 3 cards, focus on beginners)
    | 8 → REUSE TestimonialsSection (update title to "Quem adaptou, entendeu a diferença")
    | 9 → CREATE MessageReinforcementSection (new component with checklist)
    | 10 → ADAPT FaqSection (update faqQuestions in config.ts)
    | 11 → ADAPT CtaFinalSection (update copy to match spec)
  END MATCH
END
```

## Example Usage

```typescript
// MessageReinforcementSection.tsx — New component implementation
"use client";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const checklist = [
  "Meu currículo menciona palavras importantes da vaga?",
  "Minhas experiências estão alinhadas ao cargo?",
  "Meu texto está claro e profissional?",
  "Meu currículo foi escrito para esta vaga específica?",
];

export default function MessageReinforcementSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Antes de aplicar para a próxima vaga, adapte seu currículo.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            Enviar o mesmo currículo para todas as vagas pode fazer você parecer
            menos qualificado do que realmente é. Com a Applin, você transforma
            seu currículo atual em uma versão específica para a oportunidade que
            você quer.
          </p>
        </div>

        <div className="mx-auto max-w-2xl">
          <ul className="space-y-4">
            {checklist.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" />
                <span className="text-sm md:text-base text-foreground">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="/cadastro">
              Sim, quero adaptar meu currículo antes de aplicar
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
```

```typescript
// Updated page.tsx usage
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';
import DorSection from '@/components/landing/DorSection';
import ProofOfValueSection from '@/components/landing/ProofOfValueSection';
import AudienceSection from '@/components/landing/AudienceSection';

// In the render:
<main>
  <HeroSection variant={variants.heroVariant} flowVariant={variants.flowVariant} />
  <SocialProofBar />
  <DorSection />
  <ProofOfValueSection />
  <BeforeAfterComparison />
  <ComoFuncionaSection />
  <AudienceSection />
  <TestimonialsSection />
  <MessageReinforcementSection />
  <FaqSection />
  <CtaFinalSection />
</main>
```

```typescript
// Updated config.ts — new FAQ questions matching spec
export const faqQuestions: FAQItem[] = [
  {
    question: "O primeiro currículo é grátis?",
    answer: "Sim. Durante a fase atual, você pode gerar um currículo grátis por conta. Créditos adicionais podem estar disponíveis para compra.",
  },
  {
    question: "A Applin inventa experiências no meu currículo?",
    answer: "Não. A Applin usa as informações que você fornece para melhorar a escrita, organizar suas experiências e destacar o que é mais relevante para a vaga.",
  },
  {
    question: "Por que preciso de um currículo específico para cada vaga?",
    answer: "Porque cada vaga valoriza habilidades, palavras-chave e experiências diferentes. Um currículo adaptado aumenta a clareza do seu encaixe para recrutadores e sistemas ATS.",
  },
  {
    question: "O que é ATS?",
    answer: "ATS é um sistema usado por empresas para organizar, filtrar e analisar candidaturas. Um currículo bem estruturado e alinhado à vaga pode facilitar a leitura por esses sistemas.",
  },
  {
    question: "A Applin garante entrevista?",
    answer: "Não. Nenhuma ferramenta pode garantir entrevista ou contratação. A Applin ajuda você a apresentar seu currículo de forma mais clara, estratégica e alinhada à vaga.",
  },
  {
    question: "Posso usar mesmo sendo iniciante?",
    answer: "Sim. A Applin ajuda iniciantes, estagiários e profissionais com pouca experiência a organizar melhor projetos, cursos, habilidades e experiências simples.",
  },
  {
    question: "Posso editar antes de baixar?",
    answer: "Sim. O ideal é revisar a versão gerada, ajustar detalhes pessoais e garantir que tudo esteja correto antes de enviar.",
  },
];
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: A/B Variant Persistence Round-Trip

*For any* initial page load without a stored variant, the assigned heroVariant ("A" or "B") SHALL be persisted to localStorage, and any subsequent page load SHALL read back the same value.

**Validates: Requirements 2.1, 2.2**

### Property 2: Section Order Invariance Across Variants

*For any* combination of heroVariant and flowVariant values, the 11 sections SHALL always render in the same fixed order without reordering.

**Validates: Requirements 1.1, 1.2**

### Property 3: Central Message Presence Across Sections

*For any* rendered state of the landing page, at least 3 distinct sections SHALL contain variations of the central message "cada vaga pede um currículo específico".

**Validates: Requirements 11.1, 11.2**

### Property 4: Design System Compliance — No Forbidden Patterns

*For any* section component rendered on the landing page, the output SHALL NOT contain shadow-md, shadow-lg, shadow-xl, transition-all, or backdrop-filter classes.

**Validates: Requirements 10.1, 10.2, 10.3**
