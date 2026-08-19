import {
  CANVAS_DRAFT_TTL_MS,
  CANVAS_INPUT_PAYLOAD_TTL_MS,
  CANVAS_STATE_TTL_MS,
} from './canvas.constants';
import type {
  AssistantCanvasContext,
  CanvasFormDraft,
  CanvasExperienceType,
  CanvasResumeStatus,
  CanvasPersistedState,
  CanvasFromScratchData,
  CanvasSituation,
  CanvasExtractionResult,
  InputPayload,
  TargetLanguage,
} from './canvas.types';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isTargetLanguage(value: unknown): value is TargetLanguage {
  return value === 'pt' || value === 'en' || value === 'es';
}

function isCanvasSituation(value: unknown): value is CanvasSituation {
  return value === 'working_change' || value === 'unemployed' || value === 'returning' || value === 'first_job' || value === 'career_change';
}

function isCanvasExperienceType(value: unknown): value is CanvasExperienceType {
  return value === 'formal' || value === 'self_employed' || value === 'odd_jobs' || value === 'mixed' || value === 'new_area';
}

function isCanvasResumeStatus(value: unknown): value is CanvasResumeStatus {
  return value === 'new' || value === 'old' || value === 'none';
}

function hasFreshSavedAt(value: unknown, ttlMs: number, now = Date.now()): value is number {
  return typeof value === 'number' && Number.isFinite(value) && now - value <= ttlMs;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function optionalRecord(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined;
}

function parseFromScratchData(value: unknown): CanvasFromScratchData | undefined {
  if (!isRecord(value) || !isRecord(value.personalData) || !Array.isArray(value.experiences) || !Array.isArray(value.education) || !Array.isArray(value.skills)) {
    return undefined;
  }

  const personalData = value.personalData;
  if (typeof personalData.fullName !== 'string' || typeof personalData.city !== 'string' || typeof personalData.phone !== 'string' || typeof personalData.linkedin !== 'string') {
    return undefined;
  }

  const experiences = value.experiences.filter((entry): entry is Record<string, unknown> => isRecord(entry)).map((entry) => ({
    role: typeof entry.role === 'string' ? entry.role : '',
    organization: typeof entry.organization === 'string' ? entry.organization : '',
    period: typeof entry.period === 'string' ? entry.period : '',
    activities: typeof entry.activities === 'string' ? entry.activities : '',
  }));
  const education = value.education.filter((entry): entry is Record<string, unknown> => isRecord(entry)).map((entry) => ({
    level: typeof entry.level === 'string' ? entry.level : '',
    course: typeof entry.course === 'string' ? entry.course : '',
    institution: typeof entry.institution === 'string' ? entry.institution : '',
    status: entry.status === 'in_progress' ? 'in_progress' as const : 'completed' as const,
  }));
  const skills = value.skills.filter((skill): skill is string => typeof skill === 'string').slice(0, 30);

  return {
    personalData: {
      fullName: personalData.fullName,
      city: personalData.city,
      phone: personalData.phone,
      linkedin: personalData.linkedin,
    },
    experiences,
    education,
    skills,
  };
}

export function parseJsonObject(raw: string): UnknownRecord | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function isAssistantCanvasContext(value: unknown): value is AssistantCanvasContext {
  if (!isRecord(value)) return false;

  return (
    typeof value.expiresAt === 'string' &&
    typeof value.objective === 'string' &&
    typeof value.refinement === 'string'
  );
}

export function normalizeAssistantCanvasContext(value: unknown): AssistantCanvasContext | null {
  if (!isRecord(value) || typeof value.expiresAt !== 'string') return null;
  if (new Date(value.expiresAt) <= new Date()) return null;

  return {
    objective: typeof value.objective === 'string' ? value.objective : 'geral',
    refinement: typeof value.refinement === 'string' ? value.refinement : 'geral',
    expiresAt: value.expiresAt,
  };
}

export function validateInputPayload(value: unknown, now = Date.now()): InputPayload | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.email !== 'string' ||
    typeof value.rawText !== 'string' ||
    !isStringOrNull(value.fileBase64) ||
    !isStringOrNull(value.fileName) ||
    !isStringOrNull(value.fileMimeType) ||
    typeof value.jobDescription !== 'string' ||
    typeof value.selectedTemplate !== 'string' ||
    !isTargetLanguage(value.targetLanguage) ||
    !hasFreshSavedAt(value.savedAt, CANVAS_INPUT_PAYLOAD_TTL_MS, now)
  ) {
    return null;
  }

  return {
    profession: typeof value.profession === 'string' ? value.profession : undefined,
    situation: isCanvasSituation(value.situation) ? value.situation : undefined,
    experienceType: isCanvasExperienceType(value.experienceType) ? value.experienceType : undefined,
    resumeStatus: isCanvasResumeStatus(value.resumeStatus) ? value.resumeStatus : undefined,
    hasJob: typeof value.hasJob === 'boolean' ? value.hasJob : undefined,
    fromScratchData: parseFromScratchData(value.fromScratchData),
    email: value.email,
    rawText: value.rawText,
    fileBase64: value.fileBase64,
    fileName: value.fileName,
    fileMimeType: value.fileMimeType,
    jobDescription: value.jobDescription,
    selectedTemplate: value.selectedTemplate,
    targetLanguage: value.targetLanguage,
    extractionId: optionalString(value.extractionId),
    extractionToken: optionalString(value.extractionToken),
    extractionSourceHash: optionalString(value.extractionSourceHash),
    draftId: optionalString(value.draftId),
    publicEditToken: optionalString(value.publicEditToken),
    draftStatus:
      value.draftStatus === 'DRAFT' ||
      value.draftStatus === 'QUEUED' ||
      value.draftStatus === 'PROCESSING' ||
      value.draftStatus === 'COMPLETED' ||
      value.draftStatus === 'FAILED'
        ? value.draftStatus
        : undefined,
    generationStatus:
      value.generationStatus === 'DRAFT' ||
      value.generationStatus === 'QUEUED' ||
      value.generationStatus === 'PROCESSING' ||
      value.generationStatus === 'COMPLETED' ||
      value.generationStatus === 'FAILED'
        ? value.generationStatus
        : undefined,
    createIdempotencyKey: optionalString(value.createIdempotencyKey),
    finalizeIdempotencyKey: optionalString(value.finalizeIdempotencyKey),
    preGenerationOffer:
      value.preGenerationOffer === 'FREE' ||
      value.preGenerationOffer === 'PDF_ONLY' ||
      value.preGenerationOffer === 'COMPLETE'
        ? value.preGenerationOffer
        : undefined,
    pendingOrderId: optionalString(value.pendingOrderId),
    savedAt: value.savedAt,
  };
}

export function validateCanvasFormDraft(value: unknown, now = Date.now()): CanvasFormDraft | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.email !== 'string' ||
    typeof value.jobDescription !== 'string' ||
    typeof value.selectedTemplate !== 'string' ||
    typeof value.selectedLanguage !== 'string' ||
    !isStringOrNull(value.sourceMode) ||
    typeof value.rawText !== 'string' ||
    !hasFreshSavedAt(value.savedAt, CANVAS_DRAFT_TTL_MS, now)
  ) {
    return null;
  }

  return {
    profession: typeof value.profession === 'string' ? value.profession : undefined,
    situation: isCanvasSituation(value.situation) ? value.situation : undefined,
    experienceType: isCanvasExperienceType(value.experienceType) ? value.experienceType : undefined,
    resumeStatus: isCanvasResumeStatus(value.resumeStatus) ? value.resumeStatus : undefined,
    hasJob: typeof value.hasJob === 'boolean' ? value.hasJob : undefined,
    fromScratchData: parseFromScratchData(value.fromScratchData),
    email: value.email,
    jobDescription: value.jobDescription,
    selectedTemplate: value.selectedTemplate,
    selectedLanguage: value.selectedLanguage,
    selectedLanguageManual:
      typeof value.selectedLanguageManual === 'boolean'
        ? value.selectedLanguageManual
        : undefined,
    sourceMode: value.sourceMode,
    rawText: value.rawText,
    extractionId: optionalString(value.extractionId),
    extractionToken: optionalString(value.extractionToken),
    extractionStatus:
      value.extractionStatus === 'idle' ||
      value.extractionStatus === 'processing' ||
      value.extractionStatus === 'completed' ||
      value.extractionStatus === 'failed'
        ? value.extractionStatus
        : undefined,
    extractionSourceHash: optionalString(value.extractionSourceHash),
    draftId: optionalString(value.draftId),
    publicEditToken: optionalString(value.publicEditToken),
    pendingOrderId: optionalString(value.pendingOrderId),
    extractionResult: isRecord(value.extractionResult) ? value.extractionResult as unknown as CanvasExtractionResult : undefined,
    canvasStep: optionalString(value.canvasStep),
    savedAt: value.savedAt,
  };
}

export function validateCanvasPersistedState(
  value: unknown,
  now = Date.now(),
): CanvasPersistedState | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.email !== 'string' ||
    typeof value.resumeId !== 'string' ||
    typeof value.publicEditToken !== 'string' ||
    !isRecord(value.previewData) ||
    (value.originalData !== undefined && !isRecord(value.originalData)) ||
    typeof value.selectedTemplate !== 'string' ||
    !isTargetLanguage(value.targetLanguage) ||
    !hasFreshSavedAt(value.savedAt, CANVAS_STATE_TTL_MS, now)
  ) {
    return null;
  }

  return {
    email: value.email,
    resumeId: value.resumeId,
    publicEditToken: value.publicEditToken,
    previewData: value.previewData,
    originalData: optionalRecord(value.originalData),
    analysisData: isRecord(value.analysisData) ? value.analysisData : null,
    selectedTemplate: value.selectedTemplate,
    targetLanguage: value.targetLanguage,
    jobDescription: optionalString(value.jobDescription),
    access: isRecord(value.access) ? value.access : undefined,
    savedAt: value.savedAt,
  } as CanvasPersistedState;
}
