# Design Document: Resume Generation Flow Refactor

## Overview

This feature refactors the Applin resume generation flow from a modal-based creation experience into a dedicated page with a compact form, and introduces a post-generation analysis modal. The current flow opens a full-screen Dialog/Sheet within the resume list page (triggered by `?compose=1`). The new flow transforms `/app/resumes/new` into a standalone page with a wide card form, and after successful generation, redirects to `/app/resumes` where an analysis modal automatically opens showing alignment score, strengths, attention points, and recommendations.

The analysis data is persisted in the backend linked to the resume, enabling future re-access via a "Ver análise" action in the resume card menu. The redirect uses query params (`?generatedResumeId=...&showAnalysis=true`) which are cleaned after the modal opens to prevent replay on refresh.

Key constraints: no breaking changes to existing generation logic, credit consumption rules, editor, preview, autosave, or download flows. The backend remains the authority for credits, ownership, and secure downloads.

## Architecture

```mermaid
graph TD
    subgraph Frontend ["Frontend (Next.js App Router)"]
        NRP["/app/resumes/new Page"]
        RLP["/app/resumes Page"]
        RDP["/app/resumes/[id] Page"]
        AM["AnalysisModal Component"]
        NRF["NewResumeForm Component"]
        GS["GeneratingState Component"]
        RC["ResumeCard Component"]
    end

    subgraph State ["State Management (Zustand)"]
        CFS["curriculosFlowStore"]
    end

    subgraph Services ["Frontend Services"]
        RS["resumes.service.ts (extended)"]
    end

    subgraph Backend ["Backend (NestJS)"]
        RC2["ResumesController"]
        RSvc["ResumesService"]
        AnSvc["AnalysisAgentService (new)"]
        OA["OptimizationAgentService"]
        AIG["AiGatewayService"]
        DB[(DynamoDB)]
    end

    NRP --> NRF
    NRP --> GS
    NRF -->|submit| RS
    RS -->|POST /resumes/generate-from-file| RC2
    RC2 --> RSvc
    RSvc --> OA
    OA -->|optimize resume| AIG
    RSvc -->|after optimization| AnSvc
    AnSvc -->|analyze alignment| AIG
    AnSvc --> DB
    RSvc --> DB

    RLP --> AM
    RLP --> RC
    AM -->|fetch| RS
    RS -->|GET /resumes/:id/analysis| RC2
    RC -->|"Ver análise"| AM
```

### Analysis Agent Strategy

The analysis is generated via a **separate, dedicated AnalysisAgentService** that runs after the optimization completes. Key design decisions:

1. **Separate AI call (not embedded in optimization prompt)**: Keeps the optimization prompt focused on resume quality. The analysis prompt is simpler and can use a lighter/cheaper model.
2. **Uses the same AiGatewayService**: Leverages existing key rotation, retry logic, and model fallback infrastructure.
3. **Configurable model via `GEMINI_MODEL_ANALYSIS` env var**: Defaults to `gemini-2.5-flash` (same as extraction agent — fast and cheap). Can be independently tuned without affecting optimization quality.
4. **Non-blocking for resume creation**: If analysis generation fails, the resume is still created successfully. The analysis is a best-effort enhancement — the user gets their resume regardless.
5. **Lightweight prompt**: The analysis agent receives only the job description and the already-optimized resume data (not the raw source). This keeps token usage minimal (~2-3K input tokens vs ~8-10K for optimization).

## Sequence Diagrams

### Main Flow: New Resume Generation with Analysis

```mermaid
sequenceDiagram
    participant U as User
    participant NRP as /app/resumes/new
    participant API as Backend API
    participant AI as OptimizationAgent
    participant DB as DynamoDB
    participant RLP as /app/resumes

    U->>NRP: Fill form (job desc, file/text, language)
    U->>NRP: Click "Gerar currículo otimizado"
    NRP->>NRP: Validate inputs, show confirmation dialog
    U->>NRP: Confirm generation
    NRP->>NRP: Enter GENERATING state
    NRP->>API: POST /resumes/generate-from-file
    API->>API: consumeCreditAtomic(userId)
    API->>AI: Extract + Optimize resume
    AI-->>API: optimizedData + analysisData
    API->>DB: Save resume entity
    API->>DB: Save analysis entity (linked to resumeId)
    API-->>NRP: { resumeId, candidateId, analysis }
    NRP->>NRP: router.replace("/app/resumes?generatedResumeId=X&showAnalysis=true")
    NRP-->>RLP: Navigate
    RLP->>RLP: Detect query params
    RLP->>API: GET /resumes/:id/analysis
    API->>DB: Fetch analysis
    API-->>RLP: analysisData
    RLP->>RLP: Open AnalysisModal
    RLP->>RLP: Clean URL params (router.replace)
    U->>RLP: Click "Baixar PDF" / "Revisar no editor" / "Fechar"
```

### Re-access Analysis from Resume Card

```mermaid
sequenceDiagram
    participant U as User
    participant RC as ResumeCard
    participant RLP as /app/resumes
    participant API as Backend API

    U->>RC: Click menu → "Ver análise"
    RC->>RLP: Emit openAnalysis(resumeId)
    RLP->>API: GET /resumes/:id/analysis
    API-->>RLP: analysisData
    RLP->>RLP: Open AnalysisModal with data
```

## Components and Interfaces

### Component 1: NewResumePageContent

**Purpose**: Standalone page component for `/app/resumes/new` that renders the form inside a wide card with a side panel.

**Interface**:
```typescript
// No props — page-level component using store + hooks
interface NewResumePageContentState {
  isSubmitting: boolean;
  confirmDialogOpen: boolean;
}
```

**Responsibilities**:
- Render the compact form (job description, source, language) inside a wide card
- Render the "Como funciona" side panel
- Show credit consumption info
- Handle form submission with confirmation dialog
- Transition to GeneratingState during processing
- Redirect to `/app/resumes?generatedResumeId=X&showAnalysis=true` on success

### Component 2: AnalysisModal

**Purpose**: Modal displaying the post-generation analysis with alignment score, strengths, attention points, and recommendations.

**Interface**:
```typescript
interface AnalysisModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: ResumeAnalysis | null;
  resumeId: string;
  isLoading: boolean;
  onReviewInEditor: () => void;
  onDownloadPdf: () => void;
}
```

**Responsibilities**:
- Display alignment score (percentage with visual indicator)
- List strengths, attention points, and recommendations
- Show metadata (language, template, credits used)
- Show ethical disclaimer about AI not inventing experiences
- Provide three actions: Close, Review in editor, Download PDF
- Handle loading and error states

### Component 3: ResumeCard (extended)

**Purpose**: Existing card component extended with "Ver análise" menu action.

**Interface**:
```typescript
interface ResumeCardProps {
  // ... existing props
  onViewAnalysis?: (resumeId: string) => void;
  hasAnalysis?: boolean;
}
```

**Responsibilities**:
- Existing responsibilities unchanged
- New: Show "Ver análise" in dropdown menu when `hasAnalysis` is true
- New: Call `onViewAnalysis` when clicked

## Data Models

### Model 1: ResumeAnalysis

```typescript
interface ResumeAnalysis {
  id: string;
  resumeId: string;
  candidateId: string;
  alignmentScore: number; // 0-100
  strengths: string[];
  attentionPoints: string[];
  recommendations: string[];
  language: 'pt' | 'en' | 'es';
  template: string;
  creditsUsed: number;
  createdAt: number; // epoch ms
}
```

**Validation Rules**:
- `alignmentScore` must be integer between 0 and 100
- `strengths`, `attentionPoints`, `recommendations` must be non-empty arrays
- `resumeId` must reference an existing resume
- `candidateId` must match the resume's candidateId
- `language` must be one of 'pt', 'en', 'es'
- `creditsUsed` must be positive integer (typically 1)

### Model 2: ResumeAnalysisEntity (DynamoDB)

```typescript
interface ResumeAnalysisEntity {
  id: string;              // partition key (UUID)
  resumeId: string;        // GSI key for lookup by resume
  candidateId: string;
  alignmentScore: number;
  strengths: string[];
  attentionPoints: string[];
  recommendations: string[];
  language: 'pt' | 'en' | 'es';
  template: string;
  creditsUsed: number;
  createdAt: number;
}
```

**DynamoDB Design**:
- Table: `applin-resume-analyses`
- Partition Key: `id` (UUID)
- GSI `ResumeIndex`: partition key `resumeId`, no sort key (1:1 relationship)

### Model 3: GenerateResumeResponse (extended)

```typescript
interface GenerateResumeFromFileResponse {
  candidateId: string;
  resumeId: string;
  warnings: string[];
  analysis?: ResumeAnalysis; // NEW: included in generation response
}
```

## Key Functions with Formal Specifications

### Function 1: generateResumeFromFileOrText (extended)

```typescript
async generateResumeFromFileOrText(
  authUserId: string,
  fileBuffer: Buffer | undefined,
  mimeType: string | undefined,
  rawText: string | undefined,
  jobDescription: string,
  targetLanguage: 'pt' | 'en' | 'es',
  requestId?: string,
): Promise<GenerateAtsResumeResult & { analysis: ResumeAnalysis }>
```

**Preconditions:**
- `authUserId` is a valid authenticated user ID
- Either `fileBuffer` + `mimeType` OR `rawText` is provided (not both empty)
- `jobDescription` is non-empty after trim
- `targetLanguage` is one of 'pt', 'en', 'es'
- User has at least 1 credit available

**Postconditions:**
- Resume entity is persisted in DynamoDB
- Analysis entity is persisted in DynamoDB linked to the resume
- Exactly 1 credit is consumed on success
- If any step fails after credit consumption, credit is refunded
- Returns both resume data and analysis data
- Analysis `alignmentScore` is between 0 and 100
- Analysis arrays are non-empty

**Loop Invariants:** N/A

### Function 2: getAnalysisByResumeId

```typescript
async getAnalysisByResumeId(
  authUserId: string,
  resumeId: string,
): Promise<ResumeAnalysis>
```

**Preconditions:**
- `authUserId` is a valid authenticated user ID
- `resumeId` references an existing resume
- The resume belongs to the authenticated user (ownership check via candidateProfile)

**Postconditions:**
- Returns the analysis linked to the resume
- Throws NotFoundException if no analysis exists
- Throws ForbiddenException if user doesn't own the resume
- No side effects (read-only operation)

**Loop Invariants:** N/A

### Function 3: handlePostGenerationRedirect (frontend)

```typescript
function handlePostGenerationRedirect(
  resumeId: string,
  analysis: ResumeAnalysis,
): void
```

**Preconditions:**
- `resumeId` is a valid non-empty string
- `analysis` is a valid ResumeAnalysis object
- Router is available (Next.js context)

**Postconditions:**
- URL changes to `/app/resumes?generatedResumeId={resumeId}&showAnalysis=true`
- After navigation completes, URL params are cleaned
- Analysis modal opens with the provided data
- No duplicate navigation occurs

**Loop Invariants:** N/A

### Function 4: useAnalysisModal (hook)

```typescript
function useAnalysisModal(): {
  isOpen: boolean;
  analysis: ResumeAnalysis | null;
  resumeId: string | null;
  isLoading: boolean;
  openForResume: (resumeId: string) => Promise<void>;
  openWithData: (resumeId: string, analysis: ResumeAnalysis) => void;
  close: () => void;
}
```

**Preconditions:**
- Hook is called within a React component
- `resumesService` and `analysisService` are available

**Postconditions:**
- `openForResume` fetches analysis from API and opens modal
- `openWithData` opens modal immediately with provided data (no fetch)
- `close` resets all state to initial values
- Loading state is true only during API fetch
- Error during fetch sets analysis to null and closes modal

**Loop Invariants:** N/A

## Algorithmic Pseudocode

### Main Generation Flow (Frontend)

```typescript
// In /app/resumes/new page
async function handleGenerateResume(): Promise<void> {
  // ASSERT: form is valid (jobDescription non-empty, source provided)
  // ASSERT: user has credits > 0

  setIsSubmitting(true);
  setFsmState('GENERATING');

  try {
    // Step 1: Call generation API
    const result = await resumesService.generateResumeFromFile({
      file: store.file ?? undefined,
      rawText: store.rawText.trim() || undefined,
      jobDescription: normalizedJobDescription,
      targetLanguage: store.targetLanguage,
    }, { signal: abortController.signal });

    // ASSERT: result.resumeId is defined
    // ASSERT: result.analysis is defined

    // Step 2: Refresh credits
    void fetchCredits();

    // Step 3: Redirect with analysis params
    router.replace(
      `/app/resumes?generatedResumeId=${result.resumeId}&showAnalysis=true`
    );

    // Step 4: Store analysis in session for immediate modal display
    sessionStorage.setItem(
      `analysis_${result.resumeId}`,
      JSON.stringify(result.analysis)
    );

  } catch (error) {
    if (isRequestCanceled(error)) return;
    if (isPaymentRequiredError(error)) {
      openPaywall();
      return;
    }
    setError(mapApiErrorToUi(error, 'generation').message);
  } finally {
    setIsSubmitting(false);
  }
}
```

### Post-Generation Modal Opening (Frontend)

```typescript
// In /app/resumes page (ResumeListState)
function usePostGenerationAnalysis() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const generatedResumeId = searchParams.get('generatedResumeId');
    const showAnalysis = searchParams.get('showAnalysis') === 'true';

    if (!generatedResumeId || !showAnalysis) return;

    // Step 1: Clean URL params immediately to prevent replay
    const next = new URLSearchParams(searchParams.toString());
    next.delete('generatedResumeId');
    next.delete('showAnalysis');
    const query = next.toString();
    router.replace(query ? `/app/resumes?${query}` : '/app/resumes', { scroll: false });

    // Step 2: Try to load analysis from sessionStorage (fast path)
    const cached = sessionStorage.getItem(`analysis_${generatedResumeId}`);
    if (cached) {
      sessionStorage.removeItem(`analysis_${generatedResumeId}`);
      const analysis = JSON.parse(cached) as ResumeAnalysis;
      openAnalysisModal(generatedResumeId, analysis);
      return;
    }

    // Step 3: Fallback — fetch from API
    fetchAndOpenAnalysis(generatedResumeId);
  }, [searchParams]);
}
```

### Backend Analysis Generation (AnalysisAgentService)

```typescript
// New service: apps/api/src/infrastructure/ai/analysis-agent/analysis-agent.service.ts
// Uses AiGatewayService with operation: 'extract' (cheaper model by default)

const ANALYSIS_SYSTEM_PROMPT = `Você analisa o alinhamento entre um currículo otimizado e uma descrição de vaga.

SAÍDA OBRIGATÓRIA:
- Retorne somente JSON válido no nível raiz.
- Sem markdown e sem explicações.

FORMATO:
{
  "alignmentScore": number (0-100),
  "strengths": ["string"],
  "attentionPoints": ["string"],
  "recommendations": ["string"]
}

REGRAS:
- alignmentScore: porcentagem de alinhamento baseada em requisitos atendidos vs total.
- strengths: 3-5 pontos fortes do currículo em relação à vaga.
- attentionPoints: 2-4 lacunas ou divergências entre currículo e vaga.
- recommendations: 2-4 sugestões práticas para o candidato.
- Seja específico: cite tecnologias, habilidades e requisitos concretos.
- Não invente requisitos que não estão na vaga.
- Não invente experiências que não estão no currículo.`;

async function analyzeAlignment(input: {
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
  candidateId: string;
}): Promise<AnalysisResult> {
  const userPrompt = `TAREFA:
Analise o alinhamento entre o currículo e a vaga.

DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO OTIMIZADO:
${JSON.stringify(input.resumeData, null, 2)}

Responda em ${input.targetLanguage === 'pt' ? 'português' : input.targetLanguage === 'en' ? 'inglês' : 'espanhol'}.`;

  // Uses 'extract' operation → routes to GEMINI_MODEL_ANALYSIS or GEMINI_MODEL_EXTRACT
  const { parsed } = await aiGateway.generateJsonFromPrompt(
    ANALYSIS_SYSTEM_PROMPT,
    userPrompt,
    { operation: 'extract', candidateId: input.candidateId },
  );

  return validateAndNormalizeAnalysis(parsed);
}

// In ResumesService — called AFTER successful resume creation
async function generateAndPersistAnalysis(
  resumeId: string,
  candidateId: string,
  jobDescription: string,
  optimizedData: Record<string, unknown>,
  targetLanguage: 'pt' | 'en' | 'es',
  template: string,
): Promise<ResumeAnalysisEntity | null> {
  try {
    // Step 1: Call AnalysisAgentService (separate AI call, lightweight)
    const analysisResult = await analysisAgent.analyzeAlignment({
      jobDescription,
      resumeData: optimizedData,
      targetLanguage,
      candidateId,
    });

    // ASSERT: analysisResult.alignmentScore is 0-100
    // ASSERT: analysisResult.strengths.length > 0

    // Step 2: Persist analysis entity
    const entity: ResumeAnalysisEntity = {
      id: uuidv4(),
      resumeId,
      candidateId,
      alignmentScore: clamp(analysisResult.alignmentScore, 0, 100),
      strengths: analysisResult.strengths,
      attentionPoints: analysisResult.attentionPoints,
      recommendations: analysisResult.recommendations,
      language: targetLanguage,
      template,
      creditsUsed: 1,
      createdAt: Date.now(),
    };

    await dynamoClient.send(
      new PutCommand({ TableName: analysisTable, Item: entity })
    );

    return entity;
  } catch (error) {
    // Analysis failure is NON-FATAL — resume was already created successfully
    logger.error(JSON.stringify({
      event: 'ANALYSIS_GENERATION_FAILED',
      resumeId,
      candidateId,
      reason: error instanceof Error ? error.message : 'unknown',
    }));
    return null;
  }
}
```

## Example Usage

```typescript
// Frontend: New Resume Page submission
const { runGeneration } = useResumeGeneration();

await runGeneration(
  () => openPaywall(),           // onPaywall
  (action) => handleError(action), // onError
  async ({ resumeId, analysis }) => {
    // Store analysis for immediate modal display
    sessionStorage.setItem(`analysis_${resumeId}`, JSON.stringify(analysis));
    router.replace(`/app/resumes?generatedResumeId=${resumeId}&showAnalysis=true`);
  }
);

// Frontend: Opening analysis from resume card menu
const { openForResume } = useAnalysisModal();
await openForResume('resume_123'); // Fetches from API and opens modal

// Backend: Fetching analysis
const analysis = await analysisService.getByResumeId(resumeId);
// Returns: { alignmentScore: 68, strengths: [...], attentionPoints: [...], ... }

// Frontend: Analysis modal actions
<AnalysisModal
  open={isOpen}
  analysis={analysis}
  resumeId={resumeId}
  onReviewInEditor={() => router.push(`/app/resumes/${resumeId}?mode=edit`)}
  onDownloadPdf={() => handleDirectDownload(resumeId)}
  onOpenChange={(open) => { if (!open) close(); }}
/>
```

## Correctness Properties

1. **Credit atomicity**: For all generation attempts, exactly 1 credit is consumed on success, and 0 credits are consumed on failure (refund guarantees idempotency).

2. **Analysis-resume linkage**: For all persisted analyses, `analysis.resumeId` references a valid, existing resume entity, and `analysis.candidateId` matches `resume.candidateId`.

3. **No replay on refresh**: After the analysis modal opens via URL params, the params are cleaned. Refreshing the page does NOT re-open the modal.

4. **Ownership enforcement**: For all analysis fetch requests, the authenticated user must own the resume (via candidateProfile.userId === authUserId). Unauthorized access returns 403.

5. **Double-submit prevention**: During generation (GENERATING/ANALYZING states), the submit button is disabled and additional generation requests are rejected.

6. **Analysis persistence**: For all successfully generated resumes, an analysis entity exists in DynamoDB and can be retrieved via `GET /resumes/:id/analysis` at any future time.

7. **Non-breaking backward compatibility**: All existing resume operations (list, edit, preview, autosave, download, delete) continue to function identically after this change.

## Error Handling

### Error Scenario 1: Generation Failure (AI timeout/error)

**Condition**: OptimizationAgent or ExtractionAgent throws during processing
**Response**: Credit is refunded via `usersService.refundCredit()`, error message shown to user
**Recovery**: User remains on `/app/resumes/new` with form data preserved, can retry

### Error Scenario 2: Analysis Generation Failure

**Condition**: Analysis generation fails after resume is successfully created
**Response**: Resume is still saved (generation succeeded), analysis is not persisted. Response includes `analysis: null`.
**Recovery**: Frontend handles null analysis gracefully — redirects to resume list without opening modal. User can still access the resume normally.

### Error Scenario 3: Analysis Fetch Failure (re-access)

**Condition**: `GET /resumes/:id/analysis` fails (network error, 404)
**Response**: Modal shows error state with retry option
**Recovery**: User can close modal and try again later via "Ver análise" menu action

### Error Scenario 4: Insufficient Credits

**Condition**: User has 0 credits when attempting generation
**Response**: Contextual paywall opens instead of starting generation
**Recovery**: User purchases credits and returns to the form with data preserved

### Error Scenario 5: Double Navigation (race condition)

**Condition**: User navigates away during generation, then generation completes
**Response**: AbortController cancels the request; no redirect occurs
**Recovery**: User can start a new generation from wherever they navigated to

## Testing Strategy

### Unit Testing Approach

- **AnalysisService**: Test `create`, `getByResumeId` with mocked DynamoDB client
- **ResumesService (extended)**: Test that analysis is generated and persisted alongside resume
- **useAnalysisModal hook**: Test state transitions (loading → open, error handling, close)
- **usePostGenerationAnalysis hook**: Test URL param detection, sessionStorage fast path, cleanup
- **AnalysisModal component**: Test rendering with various analysis data, action callbacks

### Property-Based Testing Approach

**Property Test Library**: fast-check

- **Alignment score bounds**: For any generated analysis, `0 <= alignmentScore <= 100`
- **Array non-emptiness**: For any generated analysis, strengths/attentionPoints/recommendations have at least 1 item
- **Idempotent URL cleanup**: For any set of URL params, cleaning generatedResumeId and showAnalysis produces a valid URL without those params
- **Credit invariant**: For any sequence of generate + refund operations, final credit count equals initial - (successful generations)

### Integration Testing Approach

- **Full generation flow**: Submit form → API call → resume created → analysis created → redirect → modal opens
- **Re-access flow**: Navigate to resume list → click "Ver análise" → API fetch → modal opens with correct data
- **Error recovery**: Simulate API failure → verify credit refund → verify form data preserved
- **Concurrent access**: Two tabs generating simultaneously → each gets correct analysis

## Performance Considerations

- **Analysis as a separate lightweight AI call**: The AnalysisAgentService uses the extraction model (`gemini-2.5-flash` by default) which is faster and cheaper than the optimization model. The prompt is small (~2-3K tokens input) since it only receives the job description and already-optimized resume (not the raw source document).
- **Non-blocking analysis**: If analysis generation fails or times out, the resume is still returned successfully. The frontend handles `analysis: null` gracefully.
- **SessionStorage fast path**: On redirect, analysis data is stored in sessionStorage to avoid an extra API call when opening the modal immediately after generation.
- **Lazy loading**: The AnalysisModal component should be dynamically imported (`next/dynamic`) since it's not needed on initial page load.
- **Analysis fetch caching**: Once fetched, analysis data can be cached in component state to avoid re-fetching on repeated "Ver análise" clicks within the same session.
- **Total generation latency**: Adds ~2-4 seconds to the generation flow (analysis AI call). This is acceptable since the user is already waiting 10-20s for optimization. The GeneratingState UI can show an "Analisando alinhamento..." step.

## Security Considerations

- **Ownership validation**: All analysis endpoints validate that the requesting user owns the resume via candidateProfile → userId chain.
- **No sensitive data in URL params**: Only `resumeId` (UUID) is passed in URL params, not analysis content.
- **SessionStorage cleanup**: Analysis data in sessionStorage is removed immediately after use to minimize exposure.
- **Rate limiting**: The existing 5 req/min throttle on generation endpoints applies to the extended flow.
- **Input sanitization**: Analysis text fields (strengths, recommendations) are treated as untrusted AI output and rendered with proper escaping in React (default behavior).

## Dependencies

- **Existing**: Next.js 13+ App Router, Zustand, Framer Motion, Tailwind CSS, Radix UI (Dialog), DynamoDB, NestJS, Gemini AI (via AiGatewayService)
- **New frontend**: No new external dependencies (uses existing UI primitives)
- **New backend**: No new external dependencies (uses existing DynamoDB client, UUID generation, AiGatewayService)
- **New AI agent**: `AnalysisAgentService` — a new lightweight service that uses the existing `AiGatewayService` infrastructure (key rotation, retries, model fallback). Configurable via `GEMINI_MODEL_ANALYSIS` env var (defaults to `gemini-2.5-flash`).
- **New DynamoDB table**: `applin-resume-analyses` with GSI on `resumeId`
