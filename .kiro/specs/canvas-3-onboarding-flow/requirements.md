# Requirements Document

## Introduction

Este documento especifica os requisitos para a evolução do Canvas existente para o Canvas 3.0 — um fluxo de onboarding mobile-first e linear que guia o usuário desde a captura de e-mail até a entrega do Kit de Candidatura após pagamento. O Canvas 3.0 reestrutura a ordem das etapas, introduz um carrossel de boas-vindas, torna a análise opcional e apresenta três novos planos pagos em tela própria com Checkout Pro (Mercado Pago) em nova aba. A implementação preserva a arquitetura existente (useCanvasWizard, canvasRecovery, useCheckoutTracker, ExtractionAgentService) e evolui os componentes para atender ao novo contrato de produto.

## Implementation Guardrails — Obrigatórios

1. Esta é uma evolução visual e funcional do Canvas existente. O `CanvasFlow` atual, o header Aragon-style, a logo Applin, a barra de progresso, o CTA fixo, `CanvasProfileQuestions`, `GuidedHeroForm` e `CanvasPreGenerationOffer` são a base obrigatória quando forem compatíveis.
2. É proibido substituir a página `/canvas` por um fluxo visual paralelo ou por um componente monolítico novo. Não criar um segundo shell, segundo header, segunda barra de progresso ou segundo checkout.
3. Antes de alterar código, o agente deve inspecionar e renderizar o Canvas atual e comparar cada tela com os prints de baixa fidelidade fornecidos pelo usuário.
4. Os prints de baixa fidelidade anexados pelo usuário são referência visual de aceitação. A implementação deve preservar composição, proporção, espaçamento, posição do CTA, logo, barra e densidade visual.
5. Os assets em `apps/front/public/images/canva/` devem ser usados nas telas correspondentes. Ícones genéricos ou símbolos Unicode não substituem esses assets quando houver asset previsto.
6. O estado `submitted` é um estado interno pós-upload da tela de currículo. Visualmente, deve permanecer na mesma tela de envio: substituir a área de upload pelo preview e revelar as ações "Ver planos" e "Analisar meu currículo antes". Não criar uma tela adicional entre upload e planos/análise.
7. Não manter perguntas, alternativas ou CTAs removidos pela documentação: `resume_status`, `job_status`, fluxo "from scratch", oferta gratuita ou captura de e-mail no checkout.
8. O checkout deve evoluir o componente visual existente. A integração de backend pode mudar, mas o layout do checkout atual não deve ser substituído.
9. Ao finalizar, o agente deve executar uma verificação visual tela a tela e registrar qualquer divergência em relação aos prints antes de considerar a tarefa concluída.

## Glossary

- **Canvas**: Módulo frontend que gerencia o fluxo de geração de currículo do Applin, incluindo coleta de dados, upload, extração e pagamento.
- **Canvas_Wizard**: Máquina de estados de navegação entre etapas do Canvas, implementada em `useCanvasWizard.ts`.
- **Welcome_Carousel**: Componente de carrossel de boas-vindas exibido somente no primeiro acesso.
- **Progress_Bar**: Indicador visual que exibe "Etapa X de 6" durante as etapas internas do Canvas.
- **Email_Step**: Etapa 1 de 6 onde o e-mail é capturado para uso em toda a sessão.
- **Situation_Step**: Etapa 2 de 6 onde o usuário informa sua situação profissional.
- **Experience_Step**: Etapa 3 de 6 onde o usuário informa o tipo de experiência.
- **Profession_Step**: Etapa 4 de 6 onde o usuário escolhe ou digita a profissão desejada.
- **Job_Step**: Etapa 5 de 6 (opcional) onde o usuário pode colar uma descrição de vaga.
- **Resume_Upload_Step**: Etapa 6 de 6 onde o envio de currículo é obrigatório.
- **Submitted_Decision_Point**: Tela pós-upload com preview do documento e duas ações: "Ver planos" (primária) e "Analisar meu currículo antes" (secundária).
- **Analysis_Flow**: Fluxo opcional que inclui labor illusion, relatório de análise e formulário de edição de dados.
- **Labor_Illusion**: Animação visual de progresso durante o processamento da extração/análise pela IA.
- **Analysis_Report**: Relatório exibido após extração com nota, destaques e pontos de melhoria.
- **Data_Review_Form**: Formulário que permite revisar e corrigir os dados estruturados extraídos do currículo.
- **Plans_Step**: Tela própria (full-screen) com os três planos pagos do Kit de Candidatura.
- **Checkout_Pro**: Checkout do Mercado Pago aberto em nova aba, com a aba principal mantida para acompanhamento.
- **Payment_Tracker**: Componente que monitora o status do pagamento via polling adaptativo (useCheckoutTracker).
- **Kit_Generation**: Processo pós-pagamento que gera os materiais do plano adquirido.
- **Extraction_Agent**: Serviço de IA (ExtractionAgentService) que processa o currículo e retorna dados estruturados (AtsResumeData + ExtractedCvData).
- **CTA_Hierarchy**: Padrão de hierarquia visual onde existe um botão primário sólido e uma ação secundária discreta em texto/link.
- **Session_Draft**: Dados do formulário persistidos em localStorage via `saveCanvasFormDraft`.
- **Draft_File**: Arquivo do currículo persistido em IndexedDB via `saveDraftFile`.
- **First_Access_Flag**: Marcador em localStorage que indica se o usuário já viu o carrossel de boas-vindas.

## Requirements

### Requirement 1: Welcome Carousel

**User Story:** As a first-time user, I want to see a brief visual carousel explaining the Applin service, so that I understand what the product does before starting.

#### Acceptance Criteria

1. WHEN the Canvas page loads for the first time (no First_Access_Flag present), THE Welcome_Carousel SHALL display 5 slides with manual navigation (swipe gesture + dot indicators).
2. WHILE the Welcome_Carousel is displayed, THE Canvas SHALL show a fixed CTA button labeled "Começar meu currículo" visible from the first slide.
3. WHEN the user taps "Começar meu currículo" on any slide, THE Canvas_Wizard SHALL advance to Email_Step and set the First_Access_Flag in localStorage.
4. WHEN the Canvas page loads with a First_Access_Flag already present in localStorage, THE Welcome_Carousel SHALL NOT be displayed and THE Canvas_Wizard SHALL advance directly to the first incomplete step.
5. THE Welcome_Carousel SHALL NOT auto-advance between slides.
6. THE Welcome_Carousel SHALL NOT be included in the Progress_Bar count ("Etapa X de 6").
7. THE Welcome_Carousel SHALL support keyboard navigation (arrow keys) and screen reader announcements for each slide transition.

### Requirement 2: Email Capture Step

**User Story:** As a user, I want to provide my email once at the beginning, so that the system can use it for delivery and recovery without asking again.

#### Acceptance Criteria

1. THE Email_Step SHALL display the heading "Para qual e-mail devemos enviar?" with the subtext "Informe seu melhor e-mail para receber sua análise e seus materiais."
2. THE Email_Step SHALL display a text field for email input with placeholder "seu@email.com".
3. THE Email_Step SHALL display the reassurance text "Usado apenas para enviar e recuperar sua análise. Nenhuma conta será criada."
4. WHEN the email field contains a valid email format, THE Email_Step SHALL enable the "CONTINUAR" CTA button.
5. WHILE the email field is empty or contains an invalid format, THE Email_Step SHALL keep the "CONTINUAR" CTA button disabled.
6. IF the user enters an invalid email format and attempts to submit, THEN THE Email_Step SHALL display the inline error message "Confira o formato do e-mail."
7. WHEN the user taps "CONTINUAR" with a valid email, THE Canvas_Wizard SHALL persist the email in the Session_Draft and advance to Situation_Step.
8. THE Email_Step SHALL be labeled "Etapa 1 de 6" in the Progress_Bar.

### Requirement 3: Professional Situation Step

**User Story:** As a user, I want to inform my current professional situation, so that the system can contextualize my profile for better results.

#### Acceptance Criteria

1. THE Situation_Step SHALL display the heading "Qual é a sua situação hoje?" with visual card options.
2. THE Situation_Step SHALL present the following options as single-selection cards with corresponding visual icons: "Estou trabalhando e quero mudar", "Estou sem trabalho", "Quero voltar ao mercado", "Estou procurando meu primeiro emprego", "Estou mudando de profissão".
3. WHEN the user selects an option, THE Situation_Step SHALL visually highlight the selected card.
4. WHILE no option is selected, THE Situation_Step SHALL keep the "CONTINUAR" CTA button disabled.
5. WHEN the user taps "CONTINUAR" after selecting an option, THE Canvas_Wizard SHALL persist the selection in the Session_Draft and advance to Experience_Step.
6. THE Situation_Step SHALL be labeled "Etapa 2 de 6" in the Progress_Bar.

### Requirement 4: Experience Type Step

**User Story:** As a user, I want to indicate what kind of professional experience I have, so that the system can tailor materials to my background.

#### Acceptance Criteria

1. THE Experience_Step SHALL display the heading "Que tipo de experiência profissional você já teve?" with visual card options.
2. THE Experience_Step SHALL present the following options as single-selection cards with corresponding visual icons: "Com carteira assinada", "Por conta própria", "Fazendo bicos/serviços", "Um pouco de cada", "Ainda não trabalhei nessa área".
3. WHEN the user selects an option, THE Experience_Step SHALL visually highlight the selected card.
4. WHILE no option is selected, THE Experience_Step SHALL keep the "CONTINUAR" CTA button disabled.
5. WHEN the user taps "CONTINUAR" after selecting an option, THE Canvas_Wizard SHALL persist the selection in the Session_Draft and advance to Profession_Step.
6. THE Experience_Step SHALL be labeled "Etapa 3 de 6" in the Progress_Bar.

### Requirement 5: Desired Profession Step

**User Story:** As a user, I want to specify which job or profession I'm pursuing, so that the system can optimize materials for my target role.

#### Acceptance Criteria

1. THE Profession_Step SHALL display the heading "Que trabalho você quer conseguir?" with the subtext "Escolha uma profissão ou digite o trabalho que procura."
2. THE Profession_Step SHALL display a search input field with auto-complete functionality and a set of default suggestion chips: "Serviços gerais", "Vendedor(a)", "Auxiliar de produção", "Motorista", "Eletricista", "Auxiliar administrativo", "Atendente", "Outro".
3. WHEN the user types in the search field, THE Profession_Step SHALL filter and display matching professions from the PROFESSION_GUIDANCE list.
4. WHEN the user selects a suggestion chip or a search result, THE Profession_Step SHALL populate the profession value.
5. WHILE no profession value is set (neither typed nor selected), THE Profession_Step SHALL keep the "CONTINUAR" CTA button disabled.
6. WHEN the user taps "CONTINUAR" with a profession value set, THE Canvas_Wizard SHALL persist the profession in the Session_Draft and advance to Job_Step.
7. THE Profession_Step SHALL be labeled "Etapa 4 de 6" in the Progress_Bar.

### Requirement 6: Optional Job Posting Step

**User Story:** As a user, I want the option to paste a specific job description, so that my materials can be personalized for that opportunity.

#### Acceptance Criteria

1. THE Job_Step SHALL display the heading "Agora, adicione a vaga desejada" with the subtext "Cole a descrição completa da vaga, incluindo responsabilidades e requisitos."
2. THE Job_Step SHALL display a large textarea for pasting job description content.
3. THE Job_Step SHALL display the helper text "Informar a vaga ajuda a adaptar melhor seu currículo aos requisitos. Cole a descrição da vaga ou copie o texto do LinkedIn, Gupy, Indeed ou outro site."
4. THE Job_Step SHALL display a secondary text link "pular esta etapa" below the textarea following the CTA_Hierarchy pattern.
5. WHEN the user taps "pular esta etapa", THE Canvas_Wizard SHALL advance to Resume_Upload_Step without storing a job description.
6. WHEN the user taps "CONTINUAR" with content in the textarea, THE Canvas_Wizard SHALL persist the job description in the Session_Draft and advance to Resume_Upload_Step.
7. THE Job_Step SHALL be labeled "Etapa 5 de 6" in the Progress_Bar.

### Requirement 7: Resume Upload Step

**User Story:** As a user, I want to upload my current resume, so that the system can use it as the base for generating optimized materials.

#### Acceptance Criteria

1. THE Resume_Upload_Step SHALL display the heading "Comece enviando seu currículo atual" with the subtext "Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão."
2. THE Resume_Upload_Step SHALL display an upload area that accepts files with extensions: `.pdf`, `.doc`, `.docx`, `.jpg`, `.png`.
3. THE Resume_Upload_Step SHALL display the helper text "Seu currículo é usado para preparar sua análise e seus materiais."
4. WHEN the user selects a valid file, THE Resume_Upload_Step SHALL display the file name and enable the "Enviar currículo" CTA button.
5. IF the user selects a file with an unsupported format, THEN THE Resume_Upload_Step SHALL display the error message "Esse arquivo não pôde ser lido." and allow re-selection.
6. IF the user selects a file exceeding the size limit, THEN THE Resume_Upload_Step SHALL display the error message "Esse arquivo é maior que o permitido." and allow re-selection.
7. WHEN the user taps "Enviar currículo" with a valid file selected, THE Canvas SHALL persist the file in Draft_File (IndexedDB), initiate basic processing, and advance to the Submitted_Decision_Point.
8. THE Resume_Upload_Step SHALL be labeled "Etapa 6 de 6" in the Progress_Bar.
9. THE Resume_Upload_Step SHALL NOT offer a "from scratch" alternative flow — upload is mandatory.

### Requirement 8: Resume Submitted Decision Point

**User Story:** As a user, I want to choose between going directly to plans or analyzing my resume first, so that I can decide my path after uploading.

#### Acceptance Criteria

1. WHEN the file upload is successful, THE Submitted_Decision_Point SHALL display a preview of the submitted document.
2. THE Submitted_Decision_Point SHALL display a primary CTA button labeled "Ver planos" following the CTA_Hierarchy pattern.
3. THE Submitted_Decision_Point SHALL display a secondary text link labeled "Analisar meu currículo antes" below the primary CTA following the CTA_Hierarchy pattern.
4. WHEN the user taps "Ver planos", THE Canvas_Wizard SHALL advance directly to Plans_Step.
5. WHEN the user taps "Analisar meu currículo antes", THE Canvas SHALL initiate the extraction via the Extraction_Agent endpoint and advance to the Analysis_Flow (Labor_Illusion).

### Requirement 9: Optional Analysis Flow - Labor Illusion

**User Story:** As a user who opted for analysis, I want to see processing progress, so that I understand the system is working on my resume.

#### Acceptance Criteria

1. WHEN the Analysis_Flow is initiated, THE Labor_Illusion SHALL display the heading "Analisando com IA" with subtext "Nossa inteligência artificial está processando suas informações."
2. THE Labor_Illusion SHALL display animated step indicators showing sequential progress: "Processando seu currículo", "Identificando experiências", "Organizando competências", "Preparando recomendações."
3. WHILE a job description was provided, THE Labor_Illusion step indicators MAY reference the job comparison (e.g., "Comparando com os requisitos da vaga").
4. WHILE no job description was provided, THE Labor_Illusion SHALL use only general analysis steps without mentioning a job.
5. WHILE the extraction is in progress, THE Labor_Illusion SHALL display a disabled CTA button labeled "Analisando...".
6. IF the extraction fails, THEN THE Labor_Illusion SHALL display the message "Não conseguimos organizar tudo." with options "Tentar novamente" and "Completar dados manualmente".
7. WHEN the extraction completes successfully, THE Canvas SHALL advance to the Analysis_Report.

### Requirement 10: Optional Analysis Flow - Analysis Report

**User Story:** As a user who opted for analysis, I want to see the results of my resume evaluation, so that I understand what can be improved.

#### Acceptance Criteria

1. WHEN the extraction completes, THE Analysis_Report SHALL display the heading "Currículo analisado ✓" with a personalized contextual message based on the extracted data.
2. THE Analysis_Report SHALL display a numeric score (e.g., "Nota do currículo: 8,9 / 10") derived from the extractionConfidence and ATS analysis.
3. THE Analysis_Report SHALL display a disclaimer clarifying the score is an evaluation of the resume, not a probability of hiring or guarantee of interview.
4. THE Analysis_Report SHALL display a green card "Destaques encontrados" listing strengths identified by the Extraction_Agent insights.
5. THE Analysis_Report SHALL display a red card "Podemos melhorar" listing weaknesses and gaps identified by the Extraction_Agent alerts.
6. THE Analysis_Report SHALL display a primary CTA button labeled "Ver planos" following the CTA_Hierarchy pattern.
7. THE Analysis_Report SHALL display a secondary text link labeled "Revisar dados do currículo" below the primary CTA following the CTA_Hierarchy pattern.
8. WHEN the user taps "Ver planos", THE Canvas_Wizard SHALL advance to Plans_Step.
9. WHEN the user taps "Revisar dados do currículo", THE Canvas SHALL advance to the Data_Review_Form.

### Requirement 11: Optional Analysis Flow - Data Review Form

**User Story:** As a user, I want to review and correct the data extracted from my resume, so that the generated materials are accurate.

#### Acceptance Criteria

1. THE Data_Review_Form SHALL display editable fields for: full name, city/state, phone, LinkedIn (optional).
2. THE Data_Review_Form SHALL display an editable list of professional experiences with fields: role, company, period, description, and allow adding/editing/removing entries.
3. THE Data_Review_Form SHALL display an editable list of education entries with fields: course, institution, period, and allow adding/editing/removing entries.
4. THE Data_Review_Form SHALL display editable skills as tags with the ability to add and remove individual tags.
5. THE Data_Review_Form SHALL pre-populate all fields with values from the ExtractedCvData returned by the Extraction_Agent.
6. WHEN the user taps "CONTINUAR", THE Canvas SHALL persist the reviewed data in the Session_Draft and advance to Plans_Step.
7. THE Extraction_Agent SHALL NOT invent experiences, skills, education, results, or professional information not present in the original document.

### Requirement 12: Plans Selection Step

**User Story:** As a user, I want to see available plans with clear pricing and deliverables, so that I can choose the best option for my needs.

#### Acceptance Criteria

1. THE Plans_Step SHALL display the heading "Tudo pronto. Como você quer receber seu currículo?" with the subtext "Escolha seu plano. Você pode conferir sua análise antes de decidir."
2. THE Plans_Step SHALL display three plan cards in ascending order: "Currículo Pro" (tier 1), "Candidatura para a Vaga" (tier 2, marked RECOMENDADO), "Candidatura + Entrevista" (tier 3).
3. THE Plans_Step SHALL display plan prices from environment/config constants, never hardcoded in the component.
4. THE Plans_Step SHALL display the trust signals: "Pagamento único", "Sem assinatura", and "Garantia de 7 dias" when the guarantee policy is active.
5. THE Plans_Step SHALL display a "Seu Kit Applin" trust banner with checkmarks listing core deliverables and the reassurance text "Acesso liberado no app e enviado ao seu e-mail."
6. THE Plans_Step SHALL display the CTA button "DESBLOQUEAR CURRÍCULO COMPLETO - R$ [Preço do Plano]" that updates dynamically when the user selects a plan.
7. WHEN the user selects a plan and taps the CTA, THE Canvas SHALL reuse the email from Email_Step to create a checkout order via `billingService.createPublicCheckout()` and open Checkout_Pro in a new tab.
8. THE Plans_Step SHALL NOT display a new email capture field — the email from step 1 is reused.
9. THE Plans_Step SHALL be displayed as a full-screen step in the Canvas flow (not a modal).
10. WHILE scrolling below the plan cards, THE Plans_Step SHALL display additional benefit details organized by timeline: "AGORA", "PARA ESTA VAGA", "DEPOIS DA COMPRA".

### Requirement 13: Checkout Pro Integration

**User Story:** As a user, I want the checkout to open in a new tab while I stay on the Canvas, so that I can track my payment status without losing context.

#### Acceptance Criteria

1. WHEN the user confirms plan selection, THE Canvas SHALL open the Mercado Pago Checkout Pro URL in a new browser tab using the existing `useCheckoutTracker` mechanism.
2. WHILE the checkout tab is open, THE Canvas SHALL display in the original tab: "Finalize o pagamento na aba do Mercado Pago" with the subtext "Esta página será atualizada automaticamente quando o pagamento for confirmado."
3. THE Payment_Tracker SHALL display the actions: "Abrir checkout novamente", "Escolher outro plano", "Preciso de ajuda".
4. IF the browser blocks the new tab (pop-up blocker), THEN THE Canvas SHALL display the message "O checkout foi bloqueado." with the action "Permitir nova aba e abrir novamente" and set status to `popup_blocked`.
5. THE Canvas SHALL reuse the existing adaptive polling mechanism from `useCheckoutTracker` for payment status monitoring.

### Requirement 14: Payment Tracking States

**User Story:** As a user, I want to see the current status of my payment, so that I know whether to wait or take action.

#### Acceptance Criteria

1. WHILE the payment status is "waiting", THE Payment_Tracker SHALL display "Aguardando pagamento..." with the polling indicator active.
2. WHILE the payment status is "processing", THE Payment_Tracker SHALL display "Estamos aguardando a confirmação." with the option to refresh or request help.
3. WHEN the payment status transitions to "completed" (APPROVED_CREDITED + READY), THE Canvas SHALL redirect to the order page at `/pedido/[orderId]`.
4. IF the payment status transitions to "error" (CREDIT_FAILED), THEN THE Payment_Tracker SHALL display "O pagamento não foi aprovado." with the action "Tentar outra forma."
5. IF the payment status transitions to "expired" (EXPIRED or PRICE_STALE), THEN THE Payment_Tracker SHALL display "A sessão de pagamento expirou." with the action to re-select the plan.
6. THE Payment_Tracker SHALL implement visibility-aware polling: slow polling to 15-second intervals when the tab is hidden, resume normal cadence when the tab becomes visible.

### Requirement 15: Post-Payment Generation and Delivery

**User Story:** As a paying user, I want my acquired materials to be generated and delivered, so that I receive what I paid for.

#### Acceptance Criteria

1. WHEN payment is confirmed (APPROVED_CREDITED), THE Canvas SHALL display a "Pagamento aprovado!" confirmation with the message "Recebemos seu pagamento. Vamos gerar os materiais do seu Kit de Candidatura."
2. THE Canvas SHALL display generation progress indicators: "Pagamento aprovado" (done), "Gerando materiais adquiridos" (in progress), "Validando e salvando materiais", "Enviando acesso por e-mail".
3. THE Kit_Generation SHALL generate only the materials included in the selected plan tier.
4. WHEN generation completes, THE Canvas SHALL provide the CTA "IR PARA ÁREA DE ACESSO" linking to the order access page.
5. IF a material fails to generate (partial failure), THEN THE Canvas SHALL display "Parte do kit já está pronta." with the action to access available materials and track the remaining ones.

### Requirement 16: Data Persistence Between Steps

**User Story:** As a user, I want my progress to be saved automatically, so that I don't lose data if I close the browser accidentally.

#### Acceptance Criteria

1. WHEN the user completes any step, THE Canvas SHALL persist all form data to localStorage via `saveCanvasFormDraft` including the current step identifier.
2. WHEN the user uploads a resume file, THE Canvas SHALL persist the file binary to IndexedDB via `saveDraftFile`.
3. THE Canvas SHALL persist the following data in the Session_Draft: email, profession, situation, experienceType, jobDescription, canvasStep, extractionId, extractionToken.
4. THE Canvas SHALL NOT persist sensitive payment data (card numbers, tokens) in localStorage or IndexedDB.

### Requirement 17: Session Recovery and Resumption

**User Story:** As a returning user, I want to resume from where I left off, so that I don't have to repeat completed steps.

#### Acceptance Criteria

1. WHEN the Canvas page loads, THE Canvas SHALL check for an existing Session_Draft in localStorage via `loadCanvasFormDraft`.
2. WHEN a valid Session_Draft is found, THE Canvas_Wizard SHALL restore the user to the persisted `canvasStep` with all previously entered data pre-populated.
3. WHEN a Draft_File is found in IndexedDB, THE Canvas SHALL restore the uploaded file reference for the Resume_Upload_Step.
4. WHEN a pending order is found in localStorage (PENDING_ORDER_KEY), THE Payment_Tracker SHALL automatically resume polling for that order.
5. IF the Session_Draft is corrupted or fails validation, THEN THE Canvas SHALL clear the invalid data and start from Email_Step.
6. WHEN the user successfully completes payment and receives materials, THE Canvas SHALL clear all persisted session data (localStorage + IndexedDB).

### Requirement 18: Error States and Recovery

**User Story:** As a user, I want clear error messages with recovery actions, so that I can resolve issues without getting stuck.

#### Acceptance Criteria

1. IF the uploaded file is invalid (unreadable format), THEN THE Canvas SHALL display "Esse arquivo não pôde ser lido." with the action "Escolher outro arquivo."
2. IF the uploaded file exceeds the size limit, THEN THE Canvas SHALL display "Esse arquivo é maior que o permitido." with the action "Escolher um menor."
3. IF the extraction fails or returns partial data, THEN THE Canvas SHALL display "Não conseguimos organizar tudo." with the actions "Tentar novamente" or "Completar dados manualmente."
4. IF the session expires (401/403 from API), THEN THE Canvas SHALL display "Sua sessão terminou." with the actions "Retomar" or "Começar novamente."
5. IF the checkout creation fails, THEN THE Canvas SHALL display "Não conseguimos preparar o pagamento." with the action "Tentar novamente."
6. IF the email delivery fails post-payment, THEN THE Canvas SHALL display "Não conseguimos enviar o e-mail." with the actions "Conferir endereço" and "Solicitar novo envio."
7. THE Canvas SHALL present all error messages with a clear recovery instruction that allows the user to proceed without restarting the entire flow.

### Requirement 19: CTA Hierarchy Pattern

**User Story:** As a user with limited digital literacy, I want a clear visual hierarchy between actions, so that I always know which is the main action.

#### Acceptance Criteria

1. THE Canvas SHALL render primary actions as solid, prominent buttons (full-width, high-contrast background, bold text).
2. THE Canvas SHALL render secondary actions as discrete text links or ghost buttons positioned below the primary action.
3. THE Canvas SHALL NEVER display two large buttons side by side with equal visual weight on the same screen.
4. WHEN a screen has both a primary and secondary action, THE Canvas SHALL maintain vertical separation with the primary above and secondary below.

### Requirement 20: Mobile-First Responsive Behavior

**User Story:** As a mobile user (the primary audience), I want the interface to be optimized for touch and small screens, so that I can complete the flow comfortably on my phone.

#### Acceptance Criteria

1. THE Canvas SHALL use a mobile-first layout with a maximum content width and centered positioning on larger screens.
2. THE Canvas SHALL size all touch targets (buttons, cards, links) at a minimum of 44x44 CSS pixels.
3. THE Canvas SHALL display one decision per screen following the Canvas 3.0 contract.
4. THE Canvas SHALL position the primary CTA at the bottom of the viewport, always visible without scrolling on standard mobile screens (for steps with short content).
5. THE Canvas SHALL use a reference frame of 554px width for mobile design, scaling gracefully for smaller and larger viewports.

### Requirement 21: Progress Bar

**User Story:** As a user, I want to see my progress through the steps, so that I know how far along I am and how much remains.

#### Acceptance Criteria

1. THE Progress_Bar SHALL display "Etapa X de 6" where X is the current step number (1 through 6).
2. THE Progress_Bar SHALL display a visual progress indicator (segmented or continuous bar) reflecting the proportion completed.
3. THE Progress_Bar SHALL be visible on steps 1 through 6 (Email through Resume Upload) and hidden on the Welcome_Carousel, Submitted_Decision_Point, Analysis_Flow, Plans_Step, and Checkout tracking.
4. THE Progress_Bar SHALL include a "Voltar" (back) navigation control that returns to the previous step without losing entered data.

### Requirement 22: Accessibility

**User Story:** As a user who relies on assistive technology, I want the Canvas to be navigable via keyboard and announced by screen readers, so that I can complete the flow independently.

#### Acceptance Criteria

1. THE Canvas SHALL support full keyboard navigation through all interactive elements (buttons, cards, inputs, links) using Tab, Shift+Tab, Enter, and Space keys.
2. THE Canvas SHALL provide visible focus indicators on all focusable elements.
3. THE Canvas SHALL announce step transitions and dynamic content changes to screen readers using appropriate ARIA live regions.
4. THE Canvas SHALL associate all form inputs with visible labels or aria-label attributes.
5. THE Welcome_Carousel SHALL announce slide changes and provide keyboard navigation with arrow keys.
6. THE Canvas SHALL maintain a logical reading order and heading hierarchy across all steps.

### Requirement 23: Canvas Navigation State Machine

**User Story:** As a developer, I want a clear state machine for Canvas navigation, so that step transitions are predictable and consistent.

#### Acceptance Criteria

1. THE Canvas_Wizard SHALL define the new step order as: welcome → email → situation → experience → profession → job → resume → submitted → [analysis_processing → analysis_report → data_review] → plans → checkout_tracking.
2. THE Canvas_Wizard SHALL support forward navigation (goNext) and backward navigation (goBack) between sequential steps.
3. THE Canvas_Wizard SHALL support conditional navigation from Submitted_Decision_Point to either Plans_Step or Analysis_Flow based on user choice.
4. THE Canvas_Wizard SHALL prevent advancing from a step until that step's validation criteria are met (e.g., valid email, selection made, file uploaded).
5. WHEN the user navigates backward, THE Canvas_Wizard SHALL preserve all previously entered data for that step.
6. THE Canvas_Wizard SHALL expose the current step to enable conditional rendering of the Progress_Bar and layout shell.

### Requirement 24: Visual Compatibility and Existing Canvas Preservation

**User Story:** As the product owner, I want Canvas 3.0 to preserve the Canvas identity I already designed while adding the new flow.

#### Acceptance Criteria

1. THE Canvas SHALL preserve the existing Applin logo, header composition, orange/yellow progress bar, close action, fixed bottom CTA and responsive shell unless explicitly changed by a documented criterion.
2. THE Canvas SHALL reuse compatible existing components instead of replacing them with visually unrelated components.
3. THE Situation_Step and Experience_Step SHALL use the corresponding assets from `apps/front/public/images/canva/`.
4. THE Plans_Step SHALL preserve the existing checkout card visual language and use `checkout_kit_banner.png` or the existing equivalent kit asset.
5. THE Submitted_Decision_Point SHALL be rendered as the post-upload state of the Resume_Upload_Step, not as an additional full visual page.
6. THE implementation SHALL be rejected if screenshot comparison shows loss of logo, progress bar, fixed CTA, checkout composition, prescribed assets or mobile proportions without approval.
