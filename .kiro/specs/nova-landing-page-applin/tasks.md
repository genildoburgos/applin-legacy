# Tasks

## Task 1: Update landing/config.ts with new content data

- [x] 1.1 Add new type interfaces (PainCard, MetricItem, AudienceCard, ChecklistItem) to config.ts
- [x] 1.2 Add DorSection content: headline, description, 3 pain cards, closing phrase
- [x] 1.3 Add ProofOfValueSection content: headline, 4 metric items
- [x] 1.4 Add AudienceSection content: headline, description, 3 audience cards, closing phrase
- [x] 1.5 Add MessageReinforcementSection content: headline, description, 4 checklist items, CTA label/href
- [x] 1.6 Replace faqQuestions array with 7 new FAQ items from spec
- [x] 1.7 Add SocialProofBar content: label text, company names list, disclaimer text
- [x] 1.8 Add CtaFinalSection content: headline, description, CTA label, supporting text

## Task 2: Create MessageReinforcementSection component (Seção 9)

- [x] 2.1 Create apps/front/src/components/landing/MessageReinforcementSection.tsx
- [x] 2.2 Implement headline (h2) with standard typography classes
- [x] 2.3 Implement description paragraph with text-muted-foreground
- [x] 2.4 Implement checklist with 4 items using CheckCircle2 icons from lucide-react
- [x] 2.5 Implement CTA button with variant="brand" linking to /cadastro
- [x] 2.6 Apply section spacing py-16 md:py-24 and container layout

## Task 3: Adapt DorSection component (Seção 3)

- [x] 3.1 Update headline to "Um currículo genérico pode estar te eliminando antes da entrevista."
- [x] 3.2 Add description paragraph below headline
- [x] 3.3 Update card content to 3 cards matching spec (vaga diferente, ATS, recrutador)
- [x] 3.4 Add closing phrase at bottom of section

## Task 4: Adapt ProofOfValueSection component (Seção 4)

- [x] 4.1 Update headline to "Adaptar o currículo muda a forma como você compete por uma vaga."
- [x] 4.2 Replace current content with 4 metric cards (value + description format)
- [x] 4.3 Implement responsive grid layout (2 cols mobile, 4 cols desktop)
- [x] 4.4 Ensure Card usage follows design system (bg-card, border-border, shadow-sm, rounded-2xl)

## Task 5: Adapt AudienceSection component (Seção 7)

- [x] 5.1 Update headline to "Mesmo com pouca experiência, seu currículo pode parecer mais forte."
- [x] 5.2 Add description paragraph about not needing years of experience
- [x] 5.3 Update to exactly 3 cards: estagiários, primeiro emprego, transição de carreira
- [x] 5.4 Add closing phrase
- [x] 5.5 Add CTA button with variant="brand"

## Task 6: Adapt SocialProofBar component (Seção 2)

- [x] 6.1 Update label text to "Profissionais usam a Applin para adaptar currículos para vagas em empresas como:"
- [x] 6.2 Update logos list to: Google, LinkedIn, Nubank, iFood, Mercado Livre, Itaú, Ambev, Accenture
- [x] 6.3 Add disclaimer text below logos

## Task 7: Adapt FaqSection component (Seção 10)

- [x] 7.1 Update FaqSection to consume new faqQuestions from config.ts (7 items)
- [x] 7.2 Verify accordion expand/collapse behavior works with new content

## Task 8: Adapt CtaFinalSection component (Seção 11)

- [x] 8.1 Update headline to "Não aplique no automático."
- [x] 8.2 Update description text
- [x] 8.3 Update CTA button label to "Adaptar meu currículo grátis"
- [x] 8.4 Add supporting text below CTA

## Task 9: Adapt TestimonialsSection (Seção 8)

- [x] 9.1 Update section title to "Quem adaptou, entendeu a diferença"

## Task 10: Restructure page.tsx composition

- [x] 10.1 Import MessageReinforcementSection in page.tsx
- [x] 10.2 Remove flowVariant-based section reordering logic (conditional rendering)
- [x] 10.3 Implement fixed 11-section order in the render
- [x] 10.4 Keep flowVariant in state and analytics tracking (but no longer used for reordering)
- [x] 10.5 Verify all imports are correct and no unused imports remain

## Task 11: Verify build and design system compliance

- [x] 11.1 Run npm run build in apps/front to verify no compilation errors
- [x] 11.2 Verify no shadow-md/lg/xl usage in modified components
- [x] 11.3 Verify no transition-all usage in modified components
- [x] 11.4 Verify no backdrop-filter usage in section backgrounds
- [x] 11.5 Verify no hover:translate-y on buttons
- [x] 11.6 Verify no hardcoded hex colors where semantic tokens exist
