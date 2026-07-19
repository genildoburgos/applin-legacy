# Requirements Document

## Introduction

This specification defines the copy repositioning and static demo preview for the Applin main landing page (`/curriculo-com-ia`). The goal is to shift positioning from "generate a resume with AI" to "your resume is being eliminated before any interview" (ATS pain mechanism), and to add a zero-friction "Ver exemplo" demo that shows value without requiring user inputs. Only the default/main landing page is affected — the 12 channel-specific variant LPs retain their current copy.

**Pricing strategy:** The main LP hides the full pricing **table** (Req 19) but uses a **soft price anchor** in hero helper, Guarantees_Block, and MicroSaasValueSection. All price copy MUST use `MICRO_SAAS_PRICE_LABEL` from `@/lib/billing` (env `NEXT_PUBLIC_MICRO_SAAS_PRICE`) — never hardcode "R$ 19" or "R$ 9,90" in strings.

## Glossary

- **Main_Landing_Page**: The default landing page served at `/curriculo-com-ia` when no channel slug is matched (uses `LandingPageClient.tsx` directly, not a variant from `landingPagesRegistry`).
- **Hero_Section**: The top-most content block of the Main_Landing_Page containing headline, subtitle, CTA button, and helper text.
- **ComoFunciona_Section**: The step-by-step process explanation section on the Main_Landing_Page.
- **Authority_Block**: A new section displaying ATS platform compatibility names (Gupy, Workday, Greenhouse) with a legal disclaimer — not a certified integration claim.
- **Guarantees_Block**: A new section displaying trust signals: 7-day refund, LGPD data protection, and no subscription.
- **Social_Counter**: A counter element displaying the cumulative number of resumes analyzed, using a single configured value across the page.
- **Micro_Saas_Price_Label**: The formatted price string from `MICRO_SAAS_PRICE_LABEL` (`@/lib/billing`), the single source of truth for all price copy in this feature.
- **Soft_Price_Anchor**: Short copy that mentions the download price without rendering the full pricing table (hero helper, guarantees, MicroSaasValueSection).
- **Demo_Preview**: A static, pre-computed inline demonstration of the Applin analysis output for an administrative assistant profile, displayed on the Main_Landing_Page without calling any AI backend.
- **Inline_CTA**: A call-to-action element displayed after the Demo_Preview, prompting the user to start the real flow with their own resume.
- **Canvas_Flow**: The real resume optimization flow at `/canvas` requiring email, job description, and CV upload.
- **Canvas_Unlock_Screen**: The paywall area inside Canvas_Flow shown after generation, where checkout is initiated.
- **ATS**: Applicant Tracking System — automated software used by companies to filter resumes before human review.
- **Channel_Variant_LPs**: The 12 landing pages configured in `landingPagesRegistry` (instagram, whatsapp, google, facebook, reddit, linkedin, estagio, junior, gupy, tech, template-gratis, template-gratis-obrigado).

## Requirements

### Requirement 1: Hero Copy Repositioning

**User Story:** As a job seeker landing on the main page, I want to immediately understand that my resume may be getting rejected by automated systems, so that I feel urgency to check my resume's ATS compatibility.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the headline text "Seu currículo está sendo eliminado antes de qualquer entrevista".
2. THE Hero_Section SHALL display the subtitle text "Descubra o que falta para passar na triagem automática — e receba uma versão otimizada com as palavras-chave que o robô do RH procura."
3. THE Hero_Section SHALL display a primary CTA button with the label "Analisar meu currículo gratuitamente".
4. WHEN the user clicks the primary CTA button, THE Hero_Section SHALL navigate the user to the Canvas_Flow at `/canvas` preserving UTM params via `buildCanvasUrl()`.
5. THE Hero_Section SHALL display a helper text (Soft_Price_Anchor) built from config using `MICRO_SAAS_PRICE_LABEL`: "Análise e preview gratuitos em ~2 min. Download PDF + DOCX opcional por {price} — pagamento único."
6. THE Hero_Section SHALL display a secondary link labeled "Ver exemplo" that scrolls to the Demo_Preview section (`#demo-preview`).
7. THE Hero sub-CTA text SHALL NOT claim "sem cadastro" — email is required in Canvas_Flow. It SHALL use: "Veja sua Nota de Compatibilidade em ~2 min. Sem cartão de crédito para testar."

### Requirement 2: ComoFunciona Section Update to 5 ATS-Focused Steps

**User Story:** As a job seeker, I want to understand the optimization process in clear ATS-specific language, so that I trust the product addresses the exact problem of automated filtering.

#### Acceptance Criteria

1. THE ComoFunciona_Section SHALL display exactly 5 sequential steps on the Main_Landing_Page.
2. THE ComoFunciona_Section SHALL display step 1 with title "Envie seu currículo" and description "Faça upload do seu currículo atual em PDF ou Word — mesmo desatualizado."
3. THE ComoFunciona_Section SHALL display step 2 with title "Cole a vaga desejada" and description "A IA analisa a descrição da vaga e extrai as palavras-chave críticas para o ATS."
4. THE ComoFunciona_Section SHALL display step 3 with title "Identificação de gaps" and description "Comparamos seu currículo com os requisitos da vaga e mostramos o que está faltando."
5. THE ComoFunciona_Section SHALL display step 4 with title "Reescrita otimizada" and description "Suas experiências são reescritas com as palavras-chave certas, sem inventar nada."
6. THE ComoFunciona_Section SHALL display step 5 with title "Score ATS + Download" and description "Veja seu score de compatibilidade e baixe o PDF + DOCX prontos para enviar."
7. THE ComoFunciona_Section SHALL use a 5-column grid layout on desktop viewports and a single-column vertical layout on mobile viewports.
8. THE ComoFunciona_Section SHALL accept an optional `steps` prop; WHEN omitted, it SHALL fall back to the existing 4-step defaults so Channel_Variant_LPs are unaffected if they import this component.

### Requirement 3: Authority Block

**User Story:** As a job seeker, I want to see that the product output is formatted for ATS platforms used by major Brazilian employers, so that I trust it will help me pass automated filters.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Authority_Block section between the ComoFunciona_Section and the existing BeforeAfterComparison section.
2. THE Authority_Block SHALL display the heading "Formato otimizado para os principais sistemas de triagem".
3. THE Authority_Block SHALL display the names of at least three ATS platforms: Gupy, Workday, and Greenhouse.
4. THE Authority_Block SHALL display a supporting statement: "Layout e estrutura pensados para leitura automática nos sistemas usados por grandes empresas brasileiras."
5. THE Authority_Block SHALL display a disclaimer below the platform names: "A Applin não possui integração oficial com essas plataformas. Otimizamos formatação e palavras-chave para maximizar compatibilidade ATS."

### Requirement 4: Guarantees Block

**User Story:** As a job seeker evaluating a purchase, I want to see clear guarantees about refund policy, data protection, and billing model, so that I feel safe completing the transaction.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Guarantees_Block section after the Authority_Block.
2. THE Guarantees_Block SHALL display a guarantee item with text "Reembolso integral em 7 dias — sem perguntas."
3. THE Guarantees_Block SHALL display a guarantee item with text "Seus dados protegidos pela LGPD."
4. THE Guarantees_Block SHALL display a guarantee item with text built dynamically: "Pagamento único de {MICRO_SAAS_PRICE_LABEL} — sem assinatura ou renovação."
5. THE Guarantees_Block SHALL display each guarantee item with a visual icon indicator.
6. THE Guarantees_Block footer SHALL display the support agent avatar and WhatsApp CTA (moved from PricingSection — see Req 13.5).

### Requirement 5: Social Counter

**User Story:** As a job seeker, I want to see how many resumes have already been analyzed by the system, so that I perceive the product as active and trusted by others.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Social_Counter element within the Hero_Section area or immediately below it.
2. THE Social_Counter SHALL display text following the format "{count} currículos analisados" where {count} is locale-formatted (`pt-BR`).
3. FOR MVP, THE Social_Counter SHALL read the count from `socialCounterConfig.count` in `config.ts` (static value, updated manually by the product owner). No runtime API call is required.
4. WHEN `socialCounterConfig.count` is null or undefined, THE Social_Counter SHALL use `socialCounterConfig.fallbackCount`.
5. THE same count value SHALL be used in Footer social proof on the Main_Landing_Page (replacing hardcoded "+1999 currículos criados" with the configured count).

### Requirement 6: "Ver exemplo" Demo Preview

**User Story:** As a curious visitor (e.g., from TikTok/Instagram) who does not have a resume or job description ready, I want to see a complete example of the optimization output, so that I understand the product value before committing any personal data.

#### Acceptance Criteria

1. WHEN the user clicks the "Ver exemplo" trigger, THE Main_Landing_Page SHALL scroll to and display the Demo_Preview section inline on the same page.
2. THE Demo_Preview SHALL display a pre-computed analysis for an administrative assistant profile ("Assistente Administrativo" — Ana Martins).
3. THE Demo_Preview SHALL display a visible badge: "Exemplo ilustrativo — nenhum dado seu é enviado".
4. THE Demo_Preview SHALL display a "Vaga analisada" card with fictitious job title, company, and 2–3 requirement bullets from `demoPreviewData`.
5. THE Demo_Preview SHALL display an ATS compatibility score for the example profile (animated from a "before" score to the final score).
6. THE Demo_Preview SHALL display matched and missing keyword chips relevant to the example job description.
7. THE Demo_Preview SHALL display a before-and-after comparison for the **same administrative sector** as the profile (consistent with BeforeAfterComparison on main LP).
8. THE Demo_Preview SHALL load all data from static files bundled in the frontend — zero API calls.
9. THE Demo_Preview SHALL NOT duplicate `AnalysisPreviewSection` on the Main_Landing_Page (see Req 19.4).

### Requirement 7: Post-Demo Inline CTA

**User Story:** As a visitor who just saw the demo example, I want a clear next step to start my own optimization, so that the transition from demo to real usage is frictionless.

#### Acceptance Criteria

1. WHEN the Demo_Preview content is rendered, THE Main_Landing_Page SHALL show the Inline_CTA element directly below the demo output.
2. THE Inline_CTA SHALL display the text "Agora faça com seu currículo".
3. WHEN the user clicks the Inline_CTA, THE system SHALL navigate to `/canvas` via `buildCanvasUrl()` preserving UTM params.
4. THE Inline_CTA SHALL remain visible on the page without requiring additional user interaction to persist.

### Requirement 8: Channel Variant LP Isolation

**User Story:** As the product owner, I want the 12 channel-specific landing page variants to remain unchanged, so that ongoing A/B tests and channel-specific messaging are not disrupted.

#### Acceptance Criteria

1. THE Channel_Variant_LPs SHALL retain their existing hero copy, section order, and content configuration without modification.
2. THE copy and section changes defined in Requirements 1 through 7 and 19 SHALL apply exclusively to the Main_Landing_Page default configuration in `LandingPageClient.tsx`.
3. THE `landingPagesRegistry` entries for instagram, whatsapp, google, facebook, reddit, linkedin, estagio, junior, gupy, tech, template-gratis, and template-gratis-obrigado SHALL remain unmodified.
4. Shared component changes (AnnouncementBanner, FloatingCanvasButton, GuidedHeroForm, CanvasFlow) MAY apply globally but SHALL NOT alter default props/copy consumed by Channel_Variant_LPs.

### Requirement 9: Copy Centralization

**User Story:** As a developer maintaining the landing pages, I want all new copy texts to be centralized in configuration files, so that future copy iterations require minimal code changes.

#### Acceptance Criteria

1. THE new hero copy (headline, subtitle, CTA label, helper text) SHALL be defined in `apps/front/src/components/landing/config.ts`.
2. THE ComoFunciona_Section step definitions for the main LP SHALL be stored as `mainLandingComoFuncionaSteps` in config — separate from any channel-variant step data.
3. THE Authority_Block content (heading, platform names, supporting text, disclaimer) SHALL be defined in config.
4. THE Guarantees_Block content (guarantee items text) SHALL be defined in config, with price items interpolated from `MICRO_SAAS_PRICE_LABEL`.
5. THE Demo_Preview static data SHALL be stored in `demoPreviewData.ts`.
6. THE hero helper and guarantees copy SHALL NOT hardcode currency values — they SHALL use template functions accepting `MICRO_SAAS_PRICE_LABEL`.

### Requirement 10: Canvas Announcement Banner Update

**User Story:** As a visitor, I want a notice banner that invites me to analyze my resume and vaga details rather than just downloading a template, so that I am guided directly to the main value of the product.

#### Acceptance Criteria

1. THE existing template-gratis announcement banner (`AnnouncementBanner.tsx`) SHALL be updated.
2. THE notice banner SHALL remove all mentions of "baixar o template grátis".
3. THE notice banner text on desktop SHALL be: "🔍 Seu currículo passaria na triagem hoje? Descubra sua Nota de Compatibilidade em ~2 min — rápido, simples e gratuito →".
4. THE notice banner text on mobile/tablet SHALL be: "🔍 Seu currículo passa na triagem? Teste sua Nota grátis em ~2 min →".
5. WHEN clicked, the notice banner SHALL navigate to `/canvas` via `buildCanvasUrl()`.

### Requirement 11: Floating Canvas CTA Button

**User Story:** As a visitor scrolling the website, I want a persistent native floating CTA button that leads me to test my resume, so that I can easily enter the Canvas Flow at any point during my visit.

#### Acceptance Criteria

1. THE existing `FloatingFeedbackButton` SHALL be replaced by `FloatingCanvasButton` on consumer-facing pages.
2. THE new floating button SHALL NOT open a feedback form on the main conversion path.
3. THE new floating button SHALL display "Nota do Currículo 🔍" on desktop and a compact search/sparkle icon on mobile.
4. WHEN clicked, the floating button SHALL navigate to `/canvas` via `buildCanvasUrl()`.
5. THE floating button SHALL remain hidden on `/canvas`, `/admin`, `/pedido`, and other system/recovery pages.
6. THE Footer or `/ajuda` page SHALL retain a visible feedback/support path so removing the floating feedback form does not eliminate user feedback entirely.

### Requirement 12: Curiosity Scores in Strategic Components

**User Story:** As a visitor, I want to see clear visual examples of compatibility scores in key components, so that I feel curious to find out my own resume's score.

#### Acceptance Criteria

1. THE `BeforeAfterComparison` component on the Main_Landing_Page SHALL display compatibility score badges on both columns.
2. THE "Antes - Genérico" column SHALL display: "Nota de Compatibilidade: 34% (Baixa Aderência) 🔴".
3. THE "Depois - Adaptado" column SHALL display: "Nota de Compatibilidade: 89% (Alta Aderência) 🟢".
4. THE badges SHALL use visually distinct colors (red for low, green for high).
5. THE BeforeAfter bullet copy on the Main_Landing_Page SHALL use **administrative assistant** examples (same sector as Demo_Preview) — not marketing/sales bullets.
6. THE free-tier value emphasis ("Análise de Compatibilidade e Taxa de Aderência") SHALL appear in `MicroSaasValueSection` on the Main_Landing_Page — NOT in `PricingSection` (which is removed from main LP per Req 19).

### Requirement 13: Strategic Real People Visual Assets

**User Story:** As a visitor, I want to see photos of real people at strategic touchpoints on the page, so that I trust the service is legitimate and human-backed.

#### Acceptance Criteria

1. THE Main_Landing_Page default configuration SHALL use the provided set of 4 real-people image assets when present in `apps/front/public/images/`.
2. THE `AuthorityBlockSection` SHALL display `/images/hr_specialist_smiling.jpg` with the recruiter quote from Juliana Costa.
3. THE `HeroSection` on the Main_Landing_Page SHALL display `/images/successful_candidate.jpg` with text aligned to the admin sector: "A Ana otimizou seu currículo para Assistente Administrativo e aumentou a Nota de Compatibilidade de 41% para 84%."
4. THE `GuaranteesBlockSection` footer SHALL display `/images/support_assistant.jpg` next to the WhatsApp support link with text: "Dúvidas? Fale com a Carol no WhatsApp. Atendimento em minutos."
5. THE `Testimonials` component on the Main_Landing_Page SHALL use candidate headshots (`photoUrl` in config) instead of text initials when available.
6. WHEN an image asset file is missing, THE component SHALL fall back to initials/placeholder without breaking layout (no broken `<img>` tags).

### Requirement 14: Canvas Form - Vacancy Input Friction Reduction

**User Story:** As a candidate preparing to optimize my resume, I want clear guidance on what to paste into the vacancy description input, so that I don't feel paralyzed by a blank text area.

#### Acceptance Criteria

1. THE vacancy description text area in `GuidedHeroForm` SHALL display placeholder: "Cole aqui os detalhes da vaga (ex: Requisitos, Atribuições, Tecnologias desejadas)...".
2. THE vacancy description area SHALL render helper tip: "Dica: Quanto mais completa a descrição da vaga (incluindo competências e responsabilidades), melhor a IA irá identificar as palavras-chave necessárias."
3. THE Canvas_Flow form SHALL offer an optional link "Usar vaga de exemplo" that pre-fills the job description from `demoPreviewData.jobDescription`.

### Requirement 15: Canvas Form - File Upload Size & Format Validation

**User Story:** As a candidate, I want immediate validation if my file is invalid, so that I don't waste time uploading unsupported or oversized files.

#### Acceptance Criteria

1. THE file upload dropzone in `GuidedHeroForm` SHALL display "PDF ou DOCX (Até 5MB)" under the primary CTA.
2. THE `handleFileChange` handler in `CanvasFlow.tsx` SHALL validate immediately upon selection/drop.
3. THE validation SHALL enforce: max 5MB (5,242,880 bytes); extensions `.pdf`, `.doc`, `.docx`.
4. WHEN validation fails, THE component SHALL reject the file and show a toast with a clear error message.

### Requirement 16: Investment Copywriting Framing

**User Story:** As a candidate evaluating the paid download, I want copy that frames the price as a career investment, so that price objections are addressed after I've seen value.

#### Acceptance Criteria

1. THE Canvas_Unlock_Screen SHALL display investment framing below the price using `MICRO_SAAS_PRICE_LABEL`: "{price} não é um custo, é um investimento que se paga no primeiro dia de trabalho. Acelerar sua contratação em um dia já economiza semanas de busca."
2. THE `PricingSection` (used on Channel_Variant_LPs and `/precos` only) SHALL display the same investment framing pattern with dynamic price — NOT hardcoded "R$ 19".
3. THE Hero helper (Req 1.5) already serves as the Soft_Price_Anchor on the Main_Landing_Page; Req 16 does NOT contradict Req 19.

### Requirement 17: Pre-Application Audit Habit Loop Copywriting

**User Story:** As a job seeker, I want copy that encourages checking my resume for each vacancy before applying.

#### Acceptance Criteria

1. THE `ComoFuncionaSection` on the Main_Landing_Page SHALL render the habit reinforcement block ending with "Adapte em ~2 minutos e concorra com vantagem real."
2. THE habit block SHALL include fair-use disclosure: "Até 3 análises gratuitas por hora — ideal para adaptar currículo a cada vaga."
3. THE `CanvasFlow` entry form SHALL display the habit tip about LinkedIn, Gupy, and Indeed.

### Requirement 18: Speed and Ease Indicator ("~2-Minute Test")

**User Story:** As a busy visitor, I want cues that the free test is quick and has low entry barriers.

#### Acceptance Criteria

1. Copy SHALL use "~2 min" or "cerca de 2 minutos" — not an absolute guarantee — to account for API latency.
2. THE `AnnouncementBanner` SHALL use the copy defined in Requirement 10.3–10.4.
3. THE Hero sub-CTA SHALL follow Requirement 1.7.
4. THE `CanvasFlow` input form SHALL display: "⏱️ Leva cerca de 2 minutos: basta arrastar seu currículo base e colar o texto da vaga."

### Requirement 19: Pricing Table Removal from Main Landing Page

**User Story:** As a visitor on the main page, I want to focus on the free analysis tool first, without a full pricing comparison table above the fold.

#### Acceptance Criteria

1. THE `PricingSection` component SHALL NOT be rendered on the Main_Landing_Page (`LandingPageClient.tsx`).
2. THE full pricing table and checkout options SHALL be deferred to the Canvas_Unlock_Screen after analysis is generated.
3. THE Soft_Price_Anchor (hero helper, Guarantees_Block, MicroSaasValueSection) SHALL remain visible on the Main_Landing_Page — this is intentional and NOT a contradiction with hiding the pricing table.
4. THE `AnalysisPreviewSection` SHALL NOT be rendered on the Main_Landing_Page (replaced by Demo_Preview to avoid duplicate score demos).
5. THE 12 Channel_Variant_LPs SHALL retain their existing configuration including PricingSection where currently rendered.

### Requirement 20: Price Consistency Across Funnel

**User Story:** As a visitor, I want to see the same price throughout my journey, so I trust the checkout.

#### Acceptance Criteria

1. ALL price strings introduced by this feature SHALL use `MICRO_SAAS_PRICE_LABEL` or `formatCurrency(MICRO_SAAS_PRICE)` — no hardcoded amounts.
2. THE JSON-LD `offers.price` in `LandingPageClient.tsx` SHALL use `MICRO_SAAS_PRICE` (numeric string matching env config).
3. THE page metadata in `apps/front/src/app/curriculo-com-ia/page.tsx` AND `apps/front/src/app/page.tsx` (root route — renders the same Main_Landing_Page) SHALL use `MICRO_SAAS_PRICE_LABEL` in description/OG/Twitter tags.
4. THE Canvas_Unlock_Screen, Guarantees_Block, MicroSaasValueSection, and FAQ entries on the main LP SHALL all show the same price value at runtime.

### Requirement 21: Funnel Analytics Instrumentation

**User Story:** As the product owner, I want to measure each step of the repositioned funnel.

#### Acceptance Criteria

1. WHEN user clicks "Ver exemplo", THE system SHALL fire `trackEvent('clicou_ver_exemplo', { landingVersion })`.
2. WHEN Demo_Preview enters viewport (IntersectionObserver, once), THE system SHALL fire `trackEvent('visualizou_demo_preview')`.
3. WHEN user clicks Inline_CTA, THE system SHALL fire `trackEvent('clicou_cta_pos_demo')`.
4. WHEN Main_Landing_Page loads without PricingSection, THE system SHALL fire `trackEvent('landing_sem_pricing_table', { landingVersion })`.
5. ALL canvas navigation CTAs from the main LP demo flow SHALL preserve UTM via `buildCanvasUrl()`.

### Requirement 22: Canvas Flow Error and Limit Handling

**User Story:** As a candidate, I want clear feedback when generation fails, rate limits apply, or my session expires.

#### Acceptance Criteria

1. WHEN `POST /resumes/public/generate` returns HTTP 429, THE Canvas_Flow SHALL show toast: "Você atingiu o limite de 3 análises por hora. Tente novamente mais tarde ou fale conosco no WhatsApp."
2. WHEN generation exceeds 120 seconds without response, THE Canvas_Flow SHALL show recovery UI with retry button and WhatsApp support link.
3. WHEN `publicEditToken` is rejected (401/403 — expired or invalid), THE Canvas_Flow SHALL show: "Sua sessão expirou. Gere novamente seu currículo — leva cerca de 2 minutos." with CTA to reset form.
4. THE localStorage canvas state TTL (24h frontend) and backend token TTL (7 days default) are acceptable; THE spec does NOT require aligning them, but expired-token UX is mandatory.

### Requirement 23: Post-Checkout Polling UX

**User Story:** As a buyer returning from Mercado Pago, I want reassurance when payment confirmation takes longer than expected.

#### Acceptance Criteria

1. THE `/pedido/[orderId]` page SHALL continue polling every 4 seconds while status is pending.
2. AFTER 2 minutes of pending status, THE page SHALL display: "Pagamento em análise — Pix e cartão podem levar alguns minutos. Não feche esta página."
3. THE page SHALL offer WhatsApp support link if status remains pending after 5 minutes.
4. THIS requirement documents existing behavior gaps; implementation MAY be scoped to copy-only changes in this sprint.
