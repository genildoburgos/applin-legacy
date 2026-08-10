import { MIN_JOB_DESCRIPTION_LENGTH } from '@/lib/jobDescription';
import type { CanvasStepValidationInput } from './canvas.types';

export function isCanvasStepValid(input: CanvasStepValidationInput): boolean {
  switch (input.step) {
    case 'profession':
      return Boolean(input.profession?.trim());
    case 'situation':
      return Boolean(input.situation);
    case 'experience':
      return Boolean(input.experienceType);
    case 'resume_status':
      return Boolean(input.resumeStatus);
    case 'job_status':
      return input.hasJob !== undefined;
    case 'resume':
      if (input.sourceMode === 'file') return input.hasFile && !input.isResumeOcrProcessing;
      if (input.sourceMode === 'rawText') return input.rawText.trim().length >= 100;
      return false;
    case 'job':
      if (input.jobMode === 'text') {
        return input.jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
      }
      if (input.jobMode === 'example') {
        return input.jobDescription.trim().length > 0;
      }
      return false;
    case 'language':
      return ['pt', 'en', 'es'].includes(input.targetLanguage);
    case 'template':
      return input.selectedTemplate.trim().length > 0;
    case 'email_generation':
      return input.emailValid;
    case 'review':
      return input.emailValid && input.sourceMode !== null && input.jobMode !== null;
    case 'offer':
      return true;
  }
}
