# Design Document — Canvas 3.0 Onboarding Flow

## Overview

O Canvas 3.0 é uma evolução do fluxo de geração de currículo existente, reestruturando a jornada do usuário em um fluxo linear mobile-first de 6 etapas obrigatórias + telas especiais (boas-vindas, decisão pós-upload, análise opcional, planos e checkout tracking).

### Decisões de Design Principais

1. **Evolução, não reescrita**: O design preserva `useCanvasWizard`, `canvasRecovery`, `useCheckoutTracker` e `ExtractionAgentService`, evoluindo suas interfaces para acomodar a nova ordem de etapas e fluxos condicionais.
2. **State machine linear com branch condicional**: O wizard segue uma sequência fixa (welcome → email → ... → resume → submitted) com um branch opcional (analysis_processing → analysis_report → data_review) antes de convergir em plans → checkout_tracking.
3. **Email-first para simplificação**: O e-mail é capturado na etapa 1 e reutilizado em todo o fluxo (recovery, delivery, checkout), eliminando captura duplicada na tela de planos.
4. **Upload obrigatório sem "do zero"**: Remove-se o fluxo "from scratch" existente. Todo usuário deve enviar um currículo.
5. **Análise como opt-in**: A extração/análise é disparada apenas quando o usuário explicitamente escolhe "Analisar meu currículo antes", mantendo o caminho direto para planos como principal.
6. **Três planos com preços dinâmicos**: Utiliza `OFFERS_PRICING` existente (PDF_ONLY, COMPLETE, PRO_INTERVIEW) mapeados para os novos nomes comerciais.

### Preservação visual obrigatória

O Canvas existente é a fonte visual primária. O agente deve começar por `apps/front/src/components/canvas/CanvasFlow.tsx` e pelos componentes que ele já utiliza, especialmente `CanvasProfileQuestions`, `GuidedHeroForm`, `CanvasPreGenerationOffer` e o header/progress bar existentes. A nova funcionalidade deve ser incorporada por alterações incrementais nesses componentes.

É proibido trocar a rota `/canvas` por um componente visual paralelo, criar um `Canvas3Flow` monolítico, criar um novo checkout visual ou remover o header, logo, barra ou CTA fixo existentes. Novos componentes só podem ser criados quando não houver componente compatível e devem usar o mesmo shell e tokens visuais.

Os prints de baixa fidelidade anexados pelo usuário são critérios visuais de aceitação. Em caso de dúvida entre uma interpretação abstrata da spec e a composição dos prints, preservar a composição visual dos prints e a arquitetura existente, mantendo o contrato textual e funcional.

Assets obrigatórios: `welcome_onboarding_*.png` no carrossel; `status_*.png` nas opções de situação; `experience_*.png` nas opções de experiência; `checkout_kit_banner.png` no banner do kit.

O estado `submitted` é lógico, não uma tela visual adicional. A etapa de upload mantém o mesmo shell, heading, barra e CTA; após o envio, a área de upload é substituída pelo preview e pelas ações pós-upload.

### Diagrama de Fluxo — Canvas 3.0

```mermaid
stateDiagram-v2
    [*] --> Welcome: primeiro acesso
    [*] --> FirstIncompleteStep: acesso recorrente
    
    Welcome --> Email: "Começar meu currículo"
    Email --> Situation: email válido
    Situation --> Experience: opção selecionada
    Experience --> Profession: opção selecionada
    Profession --> Job: profissão definida
    Job --> ResumeUpload: "CONTINUAR" ou "pular"
    ResumeUpload --> Submitted: upload concluído
    
    Submitted --> Plans: "Ver planos"
    Submitted --> AnalysisProcessing: "Analisar meu currículo antes"
    
    AnalysisProcessing --> AnalysisReport: extração concluída
    AnalysisProcessing --> AnalysisProcessing: retry (falha)
    AnalysisReport --> Plans: "Ver planos"
    AnalysisReport --> DataReview: "Revisar dados"
    DataReview --> Plans: "CONTINUAR"
    
    Plans --> CheckoutTracking: plano selecionado + checkout aberto
    CheckoutTracking --> OrderPage: pagamento confirmado
    CheckoutTracking --> Plans: "Escolher outro plano"
```

## Architecture

### Camada de Apresentação (Frontend — `apps/front`)

O Canvas 3.0 mantém a arquitetura de feature modules existente, reorganizando os componentes de step dentro do módulo `features/canvas/`.

```
features/canvas/
├── domain/                    # Tipos, constantes, schemas, validação
│   ├── canvas.steps.ts        # EVOLUÇÃO: novo CanvasStep type com etapas 3.0
│   ├── canvas.types.ts        # EVOLUÇÃO: novos campos no CanvasFormDraft
│   ├── canvas.constants.ts    # Constantes (file size, allowed types, etc.)
│   ├── canvas.schemas.ts      # Validação de drafts
│   └── profession-guidance.ts # EXISTENTE: lista de profissões
├── wizard/
│   ├── useCanvasWizard.ts     # EVOLUÇÃO: nova STEPS_ORDER + branch condicional
│   ├── canvas-validation.ts   # EVOLUÇÃO: validação por step
│   └── canvas-flow.types.ts   # EVOLUÇÃO: novos tipos de fluxo
├── session/
│   ├── canvas-session.service.ts  # EXISTENTE: persistência de resultado
│   └── useCanvasResultSession.ts  # EXISTENTE
├── onboarding/                # NOVO: módulo de steps do Canvas 3.0
│   ├── WelcomeCarousel.tsx
│   ├── EmailStep.tsx
│   ├── SituationStep.tsx
│   ├── ExperienceStep.tsx
│   ├── ProfessionStep.tsx
│   ├── JobStep.tsx
│   ├── ResumeUploadStep.tsx
│   └── SubmittedDecisionPoint.tsx
├── analysis/                  # NOVO: fluxo de análise opcional
│   ├── LaborIllusion.tsx
│   ├── AnalysisReport.tsx
│   └── DataReviewForm.tsx
├── plans/                     # NOVO: tela de planos
│   ├── PlansStep.tsx
│   └── PlanCard.tsx
├── checkout/                  # EVOLUÇÃO: tracking de checkout
│   ├── CheckoutTracking.tsx
│   └── PostPaymentGeneration.tsx
└── shell/                     # EVOLUÇÃO: shell do Canvas (progress bar, layout)
    ├── CanvasShell.tsx
    ├── ProgressBar.tsx
    └── BackButton.tsx
```

### Camada de API (Backend — `apps/api`)

O backend não requer mudanças estruturais significativas. Os endpoints existentes atendem o Canvas 3.0:

| Endpoint | Uso no Canvas 3.0 |
|----------|-------------------|
| `POST /resumes/public-extraction` | Inicia extração (etapa Analysis_Flow) |
| `GET /resumes/public-extraction/:id/status` | Polling do status da extração |
| `GET /resumes/public-extraction/:id` | Obtém dados extraídos |
| `POST /billing/public-checkout` | Cria sessão de checkout |
| `GET /billing/public-order/:id/progress` | Polling do status do pagamento |

### Diagrama de Componentes

```mermaid
graph TD
    subgraph "Canvas Page (app/(pt)/canvas/page.tsx)"
        Shell[CanvasShell]
        Wizard[useCanvasWizard]
        Recovery[canvasRecovery]
    end
    
    subgraph "State Management"
        Draft[Session_Draft - localStorage]
        File[Draft_File - IndexedDB]
        Flag[First_Access_Flag - localStorage]
    end
    
    subgraph "Steps"
        Welcome[WelcomeCarousel]
        Steps[EmailStep...ResumeUpload]
        Submitted[SubmittedDecisionPoint]
        Analysis[LaborIllusion → Report → DataReview]
        Plans[PlansStep]
        Checkout[CheckoutTracking]
    end
    
    subgraph "Backend Services"
        Extraction[ExtractionAgentService]
        Billing[BillingService]
    end
    
    Shell --> Wizard
    Shell --> Recovery
    Wizard --> Steps
    Wizard --> Welcome
    Wizard --> Submitted
    Wizard --> Analysis
    Wizard --> Plans
    Wizard --> Checkout
    Recovery --> Draft
    Recovery --> File
    Welcome --> Flag
    Analysis --> Extraction
    Plans --> Billing
    Checkout --> Billing
```

## Components and Interfaces

### 1. useCanvasWizard (Evolução)

A máquina de estados evolui para suportar a nova sequência e o branch condicional.

```typescript
// features/canvas/domain/canvas.steps.ts (NOVO)
export type Canvas3Step =
  | 'welcome'
  | 'email'
  | 'situation'
  | 'experience'
  | 'profession'
  | 'job'
  | 'resume'
  | 'submitted'
  | 'analysis_processing'
  | 'analysis_report'
  | 'data_review'
  | 'plans'
  | 'checkout_tracking';

export const CANVAS3_STEPS_ORDER: Canvas3Step[] = [
  'welcome',
  'email',
  'situation',
  'experience',
  'profession',
  'job',
  'resume',
  'submitted',
  // branch condicional: analysis_processing → analysis_report → data_review
  'plans',
  'checkout_tracking',
];

export const ANALYSIS_BRANCH: Canvas3Step[] = [
  'analysis_processing',
  'analysis_report',
  'data_review',
];

// Steps que exibem a Progress Bar (Etapa X de 6)
export const PROGRESS_BAR_STEPS: Canvas3Step[] = [
  'email',
  'situation',
  'experience',
  'profession',
  'job',
  'resume',
];
```

```typescript
// features/canvas/wizard/useCanvasWizard.ts (EVOLUÇÃO)
interface UseCanvas3WizardResult {
  step: Canvas3Step;
  setStep: (step: Canvas3Step) => void;
  goNext: () => void;
  goBack: () => void;
  goToPlans: () => void;
  goToAnalysis: () => void;
  isProgressBarVisible: boolean;
  progressBarStep: number; // 1-6
}
```

### 2. CanvasFormDraft (Evolução)

O draft é expandido para incluir os novos campos:

```typescript
// features/canvas/domain/canvas.types.ts (EVOLUÇÃO)
export interface Canvas3FormDraft {
  email: string;
  profession?: string;
  situation?: CanvasSituation;
  experienceType?: CanvasExperienceType;
  jobDescription: string;
  canvasStep?: Canvas3Step;
  extractionId?: string;
  extractionToken?: string;
  savedAt: number;
}
```

### 3. WelcomeCarousel

```typescript
interface WelcomeCarouselProps {
  onStart: () => void; // Chamado ao clicar "Começar meu currículo"
}

// Renderiza 5 slides com:
// - Swipe gesture (touch) via Framer Motion
// - Dot indicators
// - Sem auto-advance
// - Keyboard nav (arrow keys)
// - ARIA live region para screen readers
// - CTA fixo "Começar meu currículo" visível em todos os slides
```

### 4. Steps de Coleta (Email, Situation, Experience, Profession, Job)

Cada step segue o mesmo contrato:

```typescript
interface OnboardingStepProps {
  value: StepValue; // Valor atual do campo
  onChange: (value: StepValue) => void;
  onContinue: () => void;
  onBack: () => void;
}

// Padrão visual:
// - Heading + subtext
// - Input/cards
// - CTA "CONTINUAR" (desabilitado até validação)
// - Ação secundária (apenas Job_Step: "pular esta etapa")
```

### 5. SubmittedDecisionPoint

```typescript
interface SubmittedDecisionPointProps {
  filePreview: { name: string; type: string; url?: string };
  onViewPlans: () => void;          // "Ver planos"
  onAnalyzeFirst: () => void;       // "Analisar meu currículo antes"
}
```

### 6. PlansStep

```typescript
interface PlansStepProps {
  email: string;
  selectedPlan: BillingOfferCode | null;
  onSelectPlan: (plan: BillingOfferCode) => void;
  onCheckout: (plan: BillingOfferCode) => void;
}

// Planos mapeados:
// "Currículo Pro"          → PDF_ONLY
// "Candidatura para Vaga"  → COMPLETE (RECOMENDADO)
// "Candidatura + Entrevista" → PRO_INTERVIEW
```

### 7. useCheckoutTracker (Evolução mínima)

O hook existente já suporta o comportamento necessário:
- Abertura em nova aba com fallback para popup_blocked
- Polling adaptativo com backoff
- Visibility-aware (15s quando tab oculta)
- States: idle → creating → waiting → processing → completed/error/expired

Evolução necessária:
- Aceitar `email` diretamente (sem depender de resume state)
- Suportar nova URL de retorno (sem `/canvas/resultado`)

### 8. ProgressBar

```typescript
interface ProgressBarProps {
  currentStep: number; // 1-6
  totalSteps: 6;
  onBack: () => void;
}
```

## Data Models

### Session_Draft (localStorage)

```typescript
interface Canvas3FormDraft {
  // Dados de etapas
  email: string;
  situation?: CanvasSituation;            // 'working_change' | 'unemployed' | 'returning' | 'first_job' | 'career_change'
  experienceType?: CanvasExperienceType;  // 'formal' | 'self_employed' | 'odd_jobs' | 'mixed' | 'new_area'
  profession?: string;
  jobDescription: string;
  
  // Controle de navegação
  canvasStep: Canvas3Step;
  
  // Dados de extração (se análise foi feita)
  extractionId?: string;
  extractionToken?: string;
  
  // Metadados
  savedAt: number;
}
```

**Chave localStorage**: `applin-canvas3-draft`

### Draft_File (IndexedDB)

Reutiliza a infraestrutura existente (`CANVAS_DRAFT_DB_NAME`, `saveDraftFile`, `loadDraftFile`).

Armazena: `{ arrayBuffer, name, type, lastModified }` sob a chave `resume-file`.

### First_Access_Flag (localStorage)

**Chave**: `applin-canvas3-welcome-seen`  
**Valor**: `"true"` (string)

### Pending Order (localStorage)

Reutiliza `PENDING_ORDER_KEY = 'applin_pending_order_id'` existente.

### Extraction Response (API → Frontend)

```typescript
// Resposta da extração (já existe no backend)
interface ExtractCvOutput {
  atsResumeData: AtsResumeData;           // Dados estruturados para geração
  extractedCvData: ExtractedCvData;       // Dados extraídos para review
  extractionConfidence: number;           // 0-1 score de confiança
  insights: string[];                     // Destaques (card verde)
  alerts: string[];                       // Pontos de melhoria (card vermelho)
}

interface ExtractedCvData {
  fullName: string;
  city: string;
  phone: string;
  linkedin?: string;
  experiences: Array<{
    role: string;
    company: string;
    period: string;
    description: string;
  }>;
  education: Array<{
    course: string;
    institution: string;
    period: string;
  }>;
  skills: string[];
}
```

### Validação por Step

```typescript
// Regras de validação que bloqueiam "CONTINUAR"
const STEP_VALIDATION: Record<Canvas3Step, (draft: Canvas3FormDraft) => boolean> = {
  welcome: () => true, // Não tem validação
  email: (d) => isValidEmail(d.email),
  situation: (d) => !!d.situation,
  experience: (d) => !!d.experienceType,
  profession: (d) => !!d.profession?.trim(),
  job: () => true, // Opcional (pode pular)
  resume: (d) => hasUploadedFile(), // Via IndexedDB
  submitted: () => true,
  analysis_processing: () => true,
  analysis_report: () => true,
  data_review: () => true,
  plans: () => true,
  checkout_tracking: () => true,
};
```

## Correctness Properties

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas de um sistema — essencialmente, uma declaração formal sobre o que o sistema deve fazer. Propriedades servem como ponte entre especificações legíveis e garantias de corretude verificáveis por máquina.*
