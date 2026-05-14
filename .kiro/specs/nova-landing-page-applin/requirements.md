# Requirements Document

## Introduction

Reestruturação da landing page da Applin (`/`) para implementar um esqueleto de 11 seções com a mensagem central "Cada vaga pede um currículo específico" repetida ao longo da página. A implementação reutiliza componentes existentes com conteúdo atualizado, cria 1 novo componente (MessageReinforcementSection), fixa a ordem das seções (removendo reordenação por flowVariant), e preserva o A/B testing do hero.

## Glossary

- **Landing_Page**: Página pública de marketing em `/` que apresenta a proposta de valor da Applin
- **Section_Component**: Componente React que renderiza uma seção completa da landing page
- **MessageReinforcementSection**: Novo componente (Seção 9) com checklist visual e CTA
- **DorSection**: Componente existente adaptado para exibir o problema/alerta (Seção 3)
- **ProofOfValueSection**: Componente existente adaptado para métricas de impacto (Seção 4)
- **AudienceSection**: Componente existente adaptado para público iniciante (Seção 7)
- **SocialProofBar**: Componente existente adaptado com logos e disclaimer (Seção 2)
- **A/B_Testing**: Sistema de variantes persistidas em localStorage para testar copy do hero
- **Design_System**: Conjunto de tokens, componentes e regras definidos em boas_praticas_frontend_mvp.md
- **ATS**: Applicant Tracking System — sistema de triagem automatizada de candidaturas

## Requirements

### Requirement 1: Composição da Página com 11 Seções em Ordem Fixa

**User Story:** As a visitor, I want to see a well-structured landing page with a clear narrative flow, so that I understand the value proposition progressively.

#### Acceptance Criteria

1. WHEN the landing page renders, THE Landing_Page SHALL display exactly 11 sections in the following fixed order: HeroSection, SocialProofBar, DorSection, ProofOfValueSection, BeforeAfterComparison, ComoFuncionaSection, AudienceSection, TestimonialsSection, MessageReinforcementSection, FaqSection, CtaFinalSection
2. WHEN the landing page renders, THE Landing_Page SHALL NOT reorder sections based on flowVariant
3. THE Landing_Page SHALL wrap all 11 sections inside a `<main>` element with semantic HTML structure
4. WHEN the page loads, THE Landing_Page SHALL call trackEvent with heroVariant and flowVariant parameters

### Requirement 2: A/B Testing Preservado para Hero

**User Story:** As a product owner, I want to preserve the hero copy A/B test, so that I can measure which headline converts better.

#### Acceptance Criteria

1. WHEN a visitor loads the page for the first time, THE Landing_Page SHALL assign a random heroVariant ("A" or "B") and persist it in localStorage under key "lp_hero_copy_v1"
2. WHEN a visitor returns to the page, THE Landing_Page SHALL read the previously assigned heroVariant from localStorage
3. THE Landing_Page SHALL pass the heroVariant to HeroSection to render the appropriate copy
4. WHEN the page loads, THE Landing_Page SHALL persist flowVariant in localStorage for analytics purposes only

### Requirement 3: Novo Componente MessageReinforcementSection (Seção 9)

**User Story:** As a visitor, I want to see a reinforcement of the main message with a checklist, so that I am reminded to adapt my resume before applying.

#### Acceptance Criteria

1. THE MessageReinforcementSection SHALL render a headline "Antes de aplicar para a próxima vaga, adapte seu currículo."
2. THE MessageReinforcementSection SHALL render a description paragraph explaining why sending the same resume to all jobs is harmful
3. THE MessageReinforcementSection SHALL render a checklist with exactly 4 items using CheckCircle2 icons
4. THE MessageReinforcementSection SHALL render a CTA button with variant "brand" linking to the registration page
5. THE MessageReinforcementSection SHALL use spacing classes py-16 on mobile and py-24 on md breakpoint
6. THE MessageReinforcementSection SHALL use only semantic tokens (bg-background, text-foreground, text-muted-foreground)

### Requirement 4: Adaptação do DorSection (Seção 3 — Alerta/Problema)

**User Story:** As a visitor, I want to understand why a generic resume is a problem, so that I feel motivated to adapt mine.

#### Acceptance Criteria

1. THE DorSection SHALL display the headline "Um currículo genérico pode estar te eliminando antes da entrevista."
2. THE DorSection SHALL display a description paragraph below the headline explaining the problem
3. THE DorSection SHALL render exactly 3 cards with titles: "Cada vaga procura coisas diferentes", "O ATS procura sinais de compatibilidade", "O recrutador decide rápido"
4. THE DorSection SHALL display the closing phrase "Antes de aplicar, pergunte: meu currículo foi escrito para esta vaga ou é só uma versão genérica?"

### Requirement 5: Adaptação do ProofOfValueSection (Seção 4 — Métricas)

**User Story:** As a visitor, I want to see concrete metrics about the tool's impact, so that I understand the tangible benefits.

#### Acceptance Criteria

1. THE ProofOfValueSection SHALL display the headline "Adaptar o currículo muda a forma como você compete por uma vaga."
2. THE ProofOfValueSection SHALL render exactly 4 metric cards with value + description format
3. THE ProofOfValueSection SHALL display metrics: "Até 5 minutos", "1 currículo para cada vaga", "Palavras-chave identificadas automaticamente", "Versão otimizada para ATS e recrutadores"
4. THE ProofOfValueSection SHALL use a responsive grid layout (2 columns on mobile, 4 on desktop)
5. THE ProofOfValueSection SHALL use Card component with bg-card, border-border, shadow-sm, and rounded-2xl

### Requirement 6: Adaptação do AudienceSection (Seção 7 — Iniciantes)

**User Story:** As a beginner or intern, I want to know the tool works for people with little experience, so that I feel confident using it.

#### Acceptance Criteria

1. THE AudienceSection SHALL display the headline "Mesmo com pouca experiência, seu currículo pode parecer mais forte."
2. THE AudienceSection SHALL display a description paragraph about not needing years of experience
3. THE AudienceSection SHALL render exactly 3 cards: "Para estagiários", "Para primeiro emprego", "Para transição de carreira"
4. THE AudienceSection SHALL display the closing phrase "Não é sobre inventar experiência. É sobre apresentar melhor o que você já fez para a vaga certa."
5. THE AudienceSection SHALL render a CTA button with variant "brand"

### Requirement 7: Adaptação do SocialProofBar (Seção 2)

**User Story:** As a visitor, I want to see recognizable company logos, so that I trust the tool is used by professionals targeting real companies.

#### Acceptance Criteria

1. THE SocialProofBar SHALL display the label "Profissionais usam a Applin para adaptar currículos para vagas em empresas como:"
2. THE SocialProofBar SHALL display logos for: Google, LinkedIn, Nubank, iFood, Mercado Livre, Itaú, Ambev, Accenture
3. THE SocialProofBar SHALL display the disclaimer "Logos representam empresas citadas em vagas-alvo dos usuários e não indicam contratação garantida."

### Requirement 8: Adaptação do FaqSection (Seção 10)

**User Story:** As a visitor, I want answers to common questions, so that I can make an informed decision about using the tool.

#### Acceptance Criteria

1. THE FaqSection SHALL display exactly 7 FAQ items
2. THE FaqSection SHALL include the questions: "O primeiro currículo é grátis?", "A Applin inventa experiências no meu currículo?", "Por que preciso de um currículo específico para cada vaga?", "O que é ATS?", "A Applin garante entrevista?", "Posso usar mesmo sendo iniciante?", "Posso editar antes de baixar?"
3. WHEN a user clicks on a FAQ question, THE FaqSection SHALL expand the answer for that question

### Requirement 9: Adaptação do CtaFinalSection (Seção 11)

**User Story:** As a visitor who has read the full page, I want a final compelling call to action, so that I am motivated to sign up.

#### Acceptance Criteria

1. THE CtaFinalSection SHALL display the headline "Não aplique no automático."
2. THE CtaFinalSection SHALL display a description about adapting before sending
3. THE CtaFinalSection SHALL render a CTA button with label "Adaptar meu currículo grátis"
4. THE CtaFinalSection SHALL display supporting text "Leva poucos minutos. Pode fazer diferença na triagem. E ajuda você a aplicar com mais confiança."

### Requirement 10: Conformidade com Design System

**User Story:** As a developer, I want all components to follow the design system rules, so that the page is visually consistent and maintainable.

#### Acceptance Criteria

1. THE Landing_Page SHALL NOT use shadow classes larger than shadow-sm on any card or container
2. THE Landing_Page SHALL NOT use transition-all on any element
3. THE Landing_Page SHALL NOT use backdrop-filter on any section background
4. THE Landing_Page SHALL NOT use hover:translate-y on any button
5. THE Landing_Page SHALL NOT use duration values greater than 200ms for interactive transitions
6. THE Landing_Page SHALL use only semantic color tokens from globals.css instead of hardcoded hex values
7. THE Landing_Page SHALL use Button component with variant "brand" or "default" for primary CTAs

### Requirement 11: Mensagem Central Repetida

**User Story:** As a visitor, I want the central message reinforced throughout the page, so that I internalize the importance of adapting my resume per job.

#### Acceptance Criteria

1. THE Landing_Page SHALL include variations of the message "cada vaga pede um currículo específico" in at least 3 distinct sections
2. THE Landing_Page SHALL use message variations such as: "mesmo currículo para todas as vagas", "currículo genérico", "adapte seu currículo", "versão específica", "adaptado para a vaga"
