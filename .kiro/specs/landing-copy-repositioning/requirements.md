# Requirements Document

## Introduction

This specification defines the copy repositioning and static demo preview for the Applin main landing page (`/curriculo-com-ia`). The goal is to shift positioning from "generate a resume with AI" to "your resume is being eliminated before any interview" (ATS pain mechanism), and to add a zero-friction "Ver exemplo" demo that shows value without requiring user inputs. Only the default/main landing page is affected — the 12 channel-specific variant LPs retain their current copy. Price remains R$19.

## Glossary

- **Main_Landing_Page**: The default landing page served at `/curriculo-com-ia` when no channel slug is matched (uses `LandingPageClient.tsx` directly, not a variant from `landingPagesRegistry`).
- **Hero_Section**: The top-most content block of the Main_Landing_Page containing headline, subtitle, CTA button, and helper text.
- **ComoFunciona_Section**: The step-by-step process explanation section on the Main_Landing_Page.
- **Authority_Block**: A new section displaying ATS platform compatibility logos/names (Gupy, Workday, Greenhouse) to build credibility.
- **Guarantees_Block**: A new section displaying trust signals: 7-day refund, LGPD data protection, and no subscription.
- **Social_Counter**: A dynamic counter element displaying the cumulative number of resumes analyzed by the system.
- **Demo_Preview**: A static, pre-computed inline demonstration of the Applin analysis output for an administrative assistant profile, displayed on the Main_Landing_Page without calling any AI backend.
- **Inline_CTA**: A call-to-action element displayed after the Demo_Preview finishes, prompting the user to start the real flow with their own resume.
- **Canvas_Flow**: The real resume optimization flow at `/canvas` requiring email, job description, and CV upload.
- **ATS**: Applicant Tracking System — automated software used by companies to filter resumes before human review.
- **Channel_Variant_LPs**: The 12 landing pages configured in `landingPagesRegistry` (instagram, whatsapp, google, facebook, reddit, linkedin, estagio, junior, gupy, tech, template-gratis, template-gratis-obrigado).

## Requirements

### Requirement 1: Hero Copy Repositioning

**User Story:** As a job seeker landing on the main page, I want to immediately understand that my resume may be getting rejected by automated systems, so that I feel urgency to check my resume's ATS compatibility.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the headline text "Seu currículo está sendo eliminado antes de qualquer entrevista".
2. THE Hero_Section SHALL display the subtitle text "Descubra o que falta para passar na triagem automática — e receba uma versão otimizada com as palavras-chave que o robô do RH procura."
3. THE Hero_Section SHALL display a primary CTA button with the label "Analisar meu currículo gratuitamente".
4. WHEN the user clicks the primary CTA button, THE Hero_Section SHALL navigate the user to the Canvas_Flow at `/canvas`.
5. THE Hero_Section SHALL display the helper text "Análise gratuita. Pague apenas R$19 se quiser baixar o PDF + DOCX."
6. THE Hero_Section SHALL display a secondary link labeled "Ver exemplo" that triggers the Demo_Preview section scroll.

### Requirement 2: ComoFunciona Section Update to 5 ATS-Focused Steps

**User Story:** As a job seeker, I want to understand the optimization process in clear ATS-specific language, so that I trust the product addresses the exact problem of automated filtering.

#### Acceptance Criteria

1. THE ComoFunciona_Section SHALL display exactly 5 sequential steps.
2. THE ComoFunciona_Section SHALL display step 1 with title "Envie seu currículo" and description "Faça upload do seu currículo atual em PDF ou Word — mesmo desatualizado."
3. THE ComoFunciona_Section SHALL display step 2 with title "Cole a vaga desejada" and description "A IA analisa a descrição da vaga e extrai as palavras-chave críticas para o ATS."
4. THE ComoFunciona_Section SHALL display step 3 with title "Identificação de gaps" and description "Comparamos seu currículo com os requisitos da vaga e mostramos o que está faltando."
5. THE ComoFunciona_Section SHALL display step 4 with title "Reescrita otimizada" and description "Suas experiências são reescritas com as palavras-chave certas, sem inventar nada."
6. THE ComoFunciona_Section SHALL display step 5 with title "Score ATS + Download" and description "Veja seu score de compatibilidade e baixe o PDF + DOCX prontos para enviar."
7. THE ComoFunciona_Section SHALL use a 5-column grid layout on desktop viewports and a single-column vertical layout on mobile viewports.

### Requirement 3: Authority Block

**User Story:** As a job seeker, I want to see that the product works with the ATS platforms used by major Brazilian employers, so that I trust it will help me pass their specific automated filters.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Authority_Block section between the ComoFunciona_Section and the existing BeforeAfterComparison section.
2. THE Authority_Block SHALL display the heading "Compatível com os principais sistemas de triagem".
3. THE Authority_Block SHALL display the names of at least three ATS platforms: Gupy, Workday, and Greenhouse.
4. THE Authority_Block SHALL display a supporting statement "Formato otimizado para passar na leitura automática dos sistemas usados por grandes empresas brasileiras."

### Requirement 4: Guarantees Block

**User Story:** As a job seeker evaluating a purchase, I want to see clear guarantees about refund policy, data protection, and billing model, so that I feel safe completing the transaction.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Guarantees_Block section after the Authority_Block.
2. THE Guarantees_Block SHALL display a guarantee item with text "Reembolso integral em 7 dias — sem perguntas."
3. THE Guarantees_Block SHALL display a guarantee item with text "Seus dados protegidos pela LGPD."
4. THE Guarantees_Block SHALL display a guarantee item with text "Pagamento único de R$19 — sem assinatura ou renovação."
5. THE Guarantees_Block SHALL display each guarantee item with a visual icon indicator.

### Requirement 5: Social Counter

**User Story:** As a job seeker, I want to see how many resumes have already been analyzed by the system, so that I perceive the product as active and trusted by others.

#### Acceptance Criteria

1. THE Main_Landing_Page SHALL display the Social_Counter element within the Hero_Section area or immediately below it.
2. THE Social_Counter SHALL display text following the format "{count} currículos analisados" where {count} is the cumulative number of resumes processed.
3. THE Social_Counter SHALL retrieve the count value from the existing application configuration or backend endpoint.
4. WHEN the count value is unavailable, THE Social_Counter SHALL display a static fallback value.

### Requirement 6: "Ver exemplo" Demo Preview

**User Story:** As a curious visitor (e.g., from TikTok/Instagram) who does not have a resume or job description ready, I want to see a complete example of the optimization output, so that I understand the product value before committing any personal data.

#### Acceptance Criteria

1. WHEN the user clicks the "Ver exemplo" trigger, THE Main_Landing_Page SHALL scroll to and display the Demo_Preview section inline on the same page.
2. THE Demo_Preview SHALL display a pre-computed analysis for an administrative assistant profile ("Assistente Administrativo").
3. THE Demo_Preview SHALL display an ATS compatibility score for the example profile.
4. THE Demo_Preview SHALL display a list of identified keywords relevant to the example job description.
5. THE Demo_Preview SHALL display a before-and-after comparison showing the original resume text versus the optimized version.
6. THE Demo_Preview SHALL load all demonstration data from static pre-computed content bundled in the frontend configuration files.
7. THE Demo_Preview SHALL NOT make any API calls to AI backend services or the resume generation endpoint.

### Requirement 7: Post-Demo Inline CTA

**User Story:** As a visitor who just saw the demo example, I want a clear next step to start my own optimization, so that the transition from demo to real usage is frictionless.

#### Acceptance Criteria

1. WHEN the Demo_Preview content finishes displaying, THE Main_Landing_Page SHALL show the Inline_CTA element directly below the demo output.
2. THE Inline_CTA SHALL display the text "Agora faça com seu currículo".
3. WHEN the user clicks the Inline_CTA, THE Main_Landing_Page SHALL scroll the viewport to the Canvas_Flow entry point or navigate to `/canvas`.
4. THE Inline_CTA SHALL remain visible on the page after initial display without requiring additional user interaction to persist.

### Requirement 8: Channel Variant LP Isolation

**User Story:** As the product owner, I want the 12 channel-specific landing page variants to remain unchanged, so that ongoing A/B tests and channel-specific messaging are not disrupted.

#### Acceptance Criteria

1. THE Channel_Variant_LPs SHALL retain their existing hero copy, section order, and content configuration without modification.
2. THE copy changes defined in Requirements 1 through 7 SHALL apply exclusively to the Main_Landing_Page default configuration.
3. THE `landingPagesRegistry` entries for instagram, whatsapp, google, facebook, reddit, linkedin, estagio, junior, gupy, tech, template-gratis, and template-gratis-obrigado SHALL remain unmodified.

### Requirement 9: Copy Centralization

**User Story:** As a developer maintaining the landing pages, I want all new copy texts to be centralized in configuration files, so that future copy iterations require minimal code changes.

#### Acceptance Criteria

1. THE new hero copy (headline, subtitle, CTA label, helper text) SHALL be defined in the landing page configuration files (`config.ts` or `landingPages.ts`).
2. THE ComoFunciona_Section step definitions SHALL be stored as structured data in a configuration file rather than hardcoded in the component JSX.
3. THE Authority_Block content (heading, platform names, supporting text) SHALL be defined in a configuration file.
4. THE Guarantees_Block content (guarantee items text) SHALL be defined in a configuration file.
5. THE Demo_Preview static data (profile, score, keywords, before-after text) SHALL be stored in a dedicated configuration or data file within the frontend source.

### Requirement 10: Canvas Announcement Banner Update

**User Story:** As a visitor, I want a notice banner that invites me to analyze my resume and vaga details rather than just downloading a template, so that I am guided directly to the main value of the product (the optimization flow).

#### Acceptance Criteria

1. THE existing template-gratis announcement banner (`AnnouncementBanner.tsx`) SHALL be updated.
2. THE notice banner SHALL remove all mentions of "baixar o template grátis".
3. THE notice banner SHALL display copy that aligns curiosity for their resume's compatibility score with the ease of testing (specifying that they only need a "currículo base" and a "vaga simples").
4. THE notice banner text on desktop SHALL be: "🔍 Quer saber se seu currículo passa na triagem? Cole seu currículo base e a vaga desejada para ver a Nota de Compatibilidade do seu currículo gratuitamente! →".
5. THE notice banner text on mobile/tablet SHALL be: "🔍 Seu currículo passa na triagem? Descubra a Nota de Compatibilidade do seu currículo grátis →".
6. WHEN clicked, the notice banner SHALL navigate the user to the Canvas_Flow at `/canvas`.

### Requirement 11: Floating Canvas CTA Button

**User Story:** As a visitor scrolling the website, I want a persistent native floating CTA button that leads me to test my resume, so that I can easily enter the Canvas Flow at any point during my visit.

#### Acceptance Criteria

1. THE existing `FloatingFeedbackButton` (which shows a feedback popover form) SHALL be replaced by a native floating button component (e.g., `FloatingCanvasButton` or refactored component).
2. THE new floating button SHALL NOT open a feedback form.
3. THE new floating button SHALL display a clear call-to-action inviting users to test the app.
4. THE new floating button SHALL display the text "Nota do Currículo 🔍" on desktop and a compact search/sparkle icon on mobile devices.
5. WHEN clicked, the floating button SHALL navigate the user directly to the Canvas_Flow at `/canvas`.
6. THE new floating button SHALL remain hidden on `/canvas`, `/admin`, and other system/recovery pages.

### Requirement 12: Curiosity Scores in Strategic Components

**User Story:** As a visitor, I want to see clear visual examples of compatibility scores and compatibility rates in key components, so that I feel curious to find out my own resume's score.

#### Acceptance Criteria

1. THE `BeforeAfterComparison` component SHALL be updated to display explicit compatibility score badges for the "Antes" and "Depois" columns.
2. THE "Antes - Genérico" column SHALL display an compatibility score badge showing a low score (e.g., "Nota de Compatibilidade: 34% (Baixa Aderência) 🔴").
3. THE "Depois - Adaptado" column SHALL display an compatibility score badge showing a high optimized score (e.g., "Nota de Compatibilidade: 89% (Alta Aderência) 🟢").
4. THE badges SHALL use visually distinct colors (red for low, green for high) and be styled to fit naturally into the existing layout.
5. THE pricing section card for the free tier SHALL emphasize the "Análise de Compatibilidade e Taxa de Aderência" as the core free utility.

### Requirement 13: Strategic Real People Visual Assets

**User Story:** As a visitor, I want to see photos of real people (candidates, recruiters, support agents) at strategic touchpoints on the page, so that I trust the service is legitimate, human-backed, and approved by hiring professionals.

#### Acceptance Criteria

1. THE Main_Landing_Page default configuration SHALL use the provided set of 4 real-people image assets.
2. THE `AuthorityBlock` component SHALL display the HR specialist recruiter image `/images/hr_specialist_smiling.jpg` aligned next to the compatibility text.
3. THE `AuthorityBlock` component SHALL display an accompanying quote from the HR specialist: "Sistemas automáticos eliminam currículos sem formatação legível. O modelo da Applin é exatamente o que nós, recrutadores, gostamos de ler." - Juliana Costa, Especialista em Recrutamento & Seleção.
4. THE `HeroSection` component SHALL display a small visual success card showing the successful candidate image `/images/successful_candidate.jpg` with support text: "O Bruno otimizou seu currículo para Assistente de Vendas e conseguiu 3 entrevistas na mesma semana."
5. THE `PricingSection` component SHALL display the circular support agent avatar `/images/support_assistant.jpg` next to the WhatsApp support link, with the text: "Fale com a Carol no WhatsApp. Atendimento em minutos."
6. THE `Testimonials` component SHALL use candidate headshots (like `/images/candidate_avatar_female.jpg`) as avatars instead of text initials to increase credibility.

### Requirement 14: Canvas Form - Vacancy Input Friction Reduction

**User Story:** As a candidate preparing to optimize my resume, I want clear guidance and helper text on what to paste into the vacancy description input, so that I don't feel paralyzed by a blank text area and know how to get the best results.

#### Acceptance Criteria

1. THE vacancy description text area in `GuidedHeroForm` SHALL display a descriptive placeholder: "Cole aqui os detalhes da vaga (ex: Requisitos, Atribuições, Tecnologias desejadas)...".
2. THE vacancy description area SHALL render a helper tip below the input: "Dica: Quanto mais completa a descrição da vaga (incluindo competências e responsabilidades), melhor a IA irá identificar as palavras-chave necessárias."

### Requirement 15: Canvas Form - File Upload Size & Format Validation

**User Story:** As a candidate, I want to see the supported formats and maximum file size limits directly on the upload dropzone, and I want immediate validation if my file is invalid, so that I don't waste time uploading unsupported or oversized files.

#### Acceptance Criteria

1. THE file upload dropzone in `GuidedHeroForm` SHALL display the text "PDF ou DOCX (Até 5MB)" under the primary CTA.
2. THE frontend file change handler (`handleFileChange` in `CanvasFlow.tsx`) SHALL validate the file immediately upon selection/drop.
3. THE validation SHALL enforce:
   - File size MUST NOT exceed 5MB (5,242,880 bytes).
   - File extension/mime-type MUST be PDF (`.pdf`) or Word (`.doc`, `.docx`).
4. WHEN a file fails validation, THE component SHALL:
   - Reject the file (do not set state).
   - Display a toast notification warning the user (e.g., "O currículo deve ser em formato PDF ou Word de no máximo 5MB.").

### Requirement 16: Investment Copywriting Framing

**User Story:** As a candidate evaluating the R$ 19 paid option, I want to see copywriting that frames the price as a career investment rather than a cost, so that my price objections are addressed and I understand the massive return on investment.

#### Acceptance Criteria

1. THE `PricingSection` card for the paid tier SHALL display an investment-focused caption below the price label: "R$ 19 não é um custo, é um investimento que se paga no primeiro dia de trabalho. Reduzir sua busca por emprego em apenas um dia já economiza semanas de fluxo documental e boletos acumulados."
2. THE Hero helper text or CTA helper text SHALL reinforce this value framing transparently on the landing page without displaying the price tag directly: "Análise e visualização gratuitas em menos de 2 minutos. Download opcional em PDF + DOCX disponível após a geração."

### Requirement 17: Pre-Application Audit Habit Loop Copywriting

**User Story:** As a job seeker, I want the page copy to encourage me to build a habit of checking and rewriting my resume for *every single job vacancy* before applying, so that I understand the necessity of the tool for each new application.

#### Acceptance Criteria

1. THE `ComoFuncionaSection` component SHALL render a concluding habit reinforcement block: "Crie o hábito da aprovação: Nunca submeta uma candidatura às cegas. Descubra a Nota de Compatibilidade do seu currículo base contra os requisitos da vaga antes de enviar. Adapte em 2 minutos e concorra com vantagem real."
2. THE `CanvasFlow` entry/initial state area SHALL display a habit tip: "Sempre que encontrar uma nova vaga no LinkedIn, Gupy ou Indeed, não envie o mesmo arquivo. Passe aqui, gere a versão com as palavras-chave certas daquela vaga e garanta que seu currículo passe no filtro."

### Requirement 18: Speed and Ease Indicator ("2-Minute Test")

**User Story:** As a busy visitor, I want clear visual cues indicating that the free trial takes less than 2 minutes and has zero entry barriers, so that I feel encouraged to start the test immediately.

#### Acceptance Criteria

1. THE `AnnouncementBanner` notice text SHALL highlight the 2-minute limit: "🔍 Seu currículo passaria na triagem hoje? Descubra sua Nota de Compatibilidade em menos de 2 minutos! É rápido, simples e gratuito →".
2. THE `HeroSection` sub-CTA text SHALL declare: "Veja seu resultado e sua Nota de Compatibilidade em menos de 2 minutos. Sem cadastro obrigatório ou cartão de crédito."
3. THE `CanvasFlow` input form SHALL display a sutil timer badge or helper statement next to the title: "⏱️ Leva menos de 2 minutos: basta arrastar seu currículo base e colar o texto da vaga."

### Requirement 19: Hiding Pricing Section from Main Landing Page

**User Story:** As a visitor landing on the main page, I don't want to see a pricing table immediately, so that I focus completely on evaluating the free analysis tool (generating curiosity and reducing upfront friction).

#### Acceptance Criteria

1. THE `PricingSection` component SHALL NOT be rendered on the default Main_Landing_Page (`LandingPageClient.tsx`).
2. THE pricing table and checkout options SHALL be deferred to the Canvas Flow (`/canvas`) unlock screen after the analysis is generated.
3. THE 12 Channel_Variant_LPs SHALL retain their existing configuration (i.e. those that render pricing shall remain unmodified).
