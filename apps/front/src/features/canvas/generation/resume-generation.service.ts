import { api } from '@/lib/api';
import { getAttributionSnapshot } from '@/lib/attribution';
import { base64ToFile } from '@/components/canvas/fileEncoding';
import type {
  InputPayload,
  PublicGenerateResponse,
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

export function buildPublicGenerateFormData(payload: InputPayload): FormData {
  const formData = new FormData();

  if (payload.fileBase64 && payload.fileName && payload.fileMimeType) {
    const fileObj = base64ToFile(payload.fileBase64, payload.fileName, payload.fileMimeType);
    formData.append('file', fileObj);
  }

  if (payload.rawText.trim()) {
    formData.append('rawText', payload.rawText);
  }

  formData.append('email', payload.email);
  formData.append('jobDescription', payload.jobDescription);
  formData.append('targetLanguage', payload.targetLanguage);
  formData.append('selectedTemplate', payload.selectedTemplate);
  if (payload.profession) formData.append('profession', payload.profession);
  if (payload.situation) formData.append('situation', payload.situation);
  if (payload.experienceType) formData.append('experienceType', payload.experienceType);
  if (payload.resumeStatus) formData.append('resumeStatus', payload.resumeStatus);
  if (payload.hasJob !== undefined) formData.append('hasJob', String(payload.hasJob));
  if (payload.fromScratchData) {
    formData.append('sourceType', 'from_scratch');
    formData.append('structuredResumeData', JSON.stringify(payload.fromScratchData));
  }
  formData.append('consentGiven', 'true');

  const attribution = getAttributionSnapshot();
  if (attribution.firstTouch || attribution.lastTouch) {
    formData.append('attribution', JSON.stringify(attribution));
  }

  return formData;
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
  const formData = buildPublicGenerateFormData(payload);
  const { data } = await api.post<PublicGenerateResponse>('/resumes/public/generate', formData, {
    signal,
  });

  return {
    payload,
    response: data,
  };
}
