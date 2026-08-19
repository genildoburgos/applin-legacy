import { api } from '@/lib/api';
import { getAttributionSnapshot } from '@/lib/attribution';
import { persistInputPayload, readInputPayload } from '@/components/canvas/canvasRecovery';
import { trackEvent } from '@/lib/analytics';
import type {
  InputPayload,
  PublicGenerateResponse,
  PublicRecoveryResponse,
  PublicDraftGenerationStatus,
  ResultError,
} from '@/features/canvas/domain';

export interface ResumeGenerationSuccess {
  payload: InputPayload;
  response: PublicGenerateResponse;
}

export interface ResumeGenerationFailure {
  type: ResultError['type'];
  message: string;
  statusCode: number | null;
}

interface HttpErrorShape {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
  message?: string;
}

interface CreatePublicDraftResponse {
  draftId: string;
  status: 'DRAFT';
  publicEditToken: string;
}

interface PublicDraftRecoveryResponse {
  draftId: string;
  resumeId: string;
  publicEditToken: string;
  status: PublicDraftGenerationStatus;
  generationStatus: PublicDraftGenerationStatus;
  error?: string;
  result?: PublicRecoveryResponse;
}

class DraftGenerationFailedError extends Error {}

const DRAFT_POLL_INTERVAL_MS = 1_000;

function createIdempotencyKey(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
}

function persistPipelinePayload(payload: InputPayload): InputPayload {
  const persisted = { ...payload, savedAt: Date.now() };
  persistInputPayload(persisted);
  return persisted;
}

function waitForNextPoll(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(resolve, DRAFT_POLL_INTERVAL_MS);
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timeoutId);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

function buildDraftRequest(payload: InputPayload, idempotencyKey: string) {
  const attribution = getAttributionSnapshot();
  return {
    idempotencyKey,
    email: payload.email,
    rawText: payload.rawText.trim() || undefined,
    fileBase64: payload.fileBase64,
    fileMimeType: payload.fileMimeType,
    jobDescription: payload.jobDescription,
    targetLanguage: payload.targetLanguage,
    selectedTemplate: payload.selectedTemplate,
    profession: payload.profession,
    situation: payload.situation,
    experienceType: payload.experienceType,
    resumeStatus: payload.resumeStatus,
    hasJob: payload.hasJob,
    sourceType: payload.fromScratchData ? 'from_scratch' : payload.fileBase64 ? 'upload' : undefined,
    structuredResumeData: payload.fromScratchData
      ? JSON.stringify(payload.fromScratchData)
      : undefined,
    extractionId: payload.extractionId,
    extractionToken: payload.extractionToken,
    extractionSourceHash: payload.extractionSourceHash,
    consentGiven: true,
    attribution:
      attribution.firstTouch || attribution.lastTouch
        ? JSON.stringify(attribution)
        : undefined,
  };
}

export async function preparePublicDraft(
  payload: InputPayload,
  signal: AbortSignal,
): Promise<InputPayload> {
  const persistedPayload = readInputPayload();
  const resumablePayload =
    persistedPayload?.email === payload.email &&
    persistedPayload.jobDescription === payload.jobDescription
      ? persistedPayload
      : payload;
  let pipeline = persistPipelinePayload({
    ...resumablePayload,
    createIdempotencyKey:
      resumablePayload.createIdempotencyKey ?? createIdempotencyKey(),
    finalizeIdempotencyKey:
      resumablePayload.finalizeIdempotencyKey ?? createIdempotencyKey(),
  });
  if (pipeline.draftId && pipeline.publicEditToken) return pipeline;

  const { data } = await api.post<CreatePublicDraftResponse>(
    '/resumes/public/drafts',
    buildDraftRequest(pipeline, pipeline.createIdempotencyKey as string),
    { signal },
  );
  pipeline = persistPipelinePayload({
    ...pipeline,
    draftId: data.draftId,
    publicEditToken: data.publicEditToken,
    draftStatus: data.status,
    generationStatus: data.status,
  });
  trackEvent('canvas_draft_created', { resumeId: data.draftId });
  return pipeline;
}

export function classifyResumeGenerationError(error: unknown): ResumeGenerationFailure {
  const errorObj = error as HttpErrorShape;
  const originalMessage = errorObj.response?.data?.message || errorObj.message || '';
  const statusCode = errorObj.response?.status ?? null;

  if (
    statusCode === 429 ||
    originalMessage.includes('ThrottlerException') ||
    originalMessage.toLowerCase().includes('too many requests')
  ) {
    return {
      type: 'throttle',
      message: 'canvas.errorThrottle',
      statusCode,
    };
  }

  return {
    type: 'generic',
    message: originalMessage || 'canvas.errorGeneric',
    statusCode,
  };
}

export async function generatePublicResume(
  payload: InputPayload,
  signal: AbortSignal,
): Promise<ResumeGenerationSuccess> {
  const hadDraft = Boolean(payload.draftId && payload.publicEditToken);
  let pipeline = await preparePublicDraft(payload, signal);
  if (hadDraft) {
    trackEvent('canvas_generation_recovered', {
      resumeId: pipeline.draftId,
      generationStatus: pipeline.generationStatus ?? pipeline.draftStatus ?? 'DRAFT',
    });
  }

  const headers = { 'x-resume-edit-token': pipeline.publicEditToken as string };
  if (
    pipeline.generationStatus === undefined ||
    pipeline.generationStatus === 'DRAFT'
  ) {
    const { data } = await api.post<{ status: PublicDraftGenerationStatus }>(
      `/resumes/public/${pipeline.draftId}/finalize`,
      {
        idempotencyKey: pipeline.finalizeIdempotencyKey,
        intent: 'FREE',
      },
      { headers, signal },
    );
    pipeline = persistPipelinePayload({
      ...pipeline,
      draftStatus: data.status,
      generationStatus: data.status,
    });
    trackEvent('canvas_generation_finalized', { resumeId: pipeline.draftId });
  }

  let transientFailures = 0;
  while (!signal.aborted) {
    try {
      const { data } = await api.get<PublicDraftRecoveryResponse>(
        `/resumes/public/${pipeline.draftId}/recovery`,
        { headers, signal },
      );
      transientFailures = 0;
      pipeline = persistPipelinePayload({
        ...pipeline,
        draftStatus: data.status,
        generationStatus: data.generationStatus,
      });

      if (data.generationStatus === 'FAILED') {
        throw new DraftGenerationFailedError(data.error || 'canvas.errorGeneric');
      }
      if (data.generationStatus === 'COMPLETED' && data.result) {
        const response: PublicGenerateResponse = {
          resumeId: data.result.resumeId,
          previewData: data.result.previewData,
          originalData: data.result.originalData,
          analysis: data.result.analysis,
          publicEditToken: pipeline.publicEditToken,
          access: data.result.access,
        };
        return { payload: pipeline, response };
      }
    } catch (error) {
      if (error instanceof DraftGenerationFailedError) throw error;
      const status = (error as HttpErrorShape).response?.status;
      if (status || transientFailures >= 2) throw error;
      transientFailures += 1;
    }
    await waitForNextPoll(signal);
  }

  throw new DOMException('Aborted', 'AbortError');
}
