import { MIN_JOB_DESCRIPTION_LENGTH } from '@/lib/jobDescription';
import type { CanvasStepValidationInput } from './canvas.types';

export function isCanvasStepValid(input: CanvasStepValidationInput): boolean {
  switch (input.step) {
    case 'resume_method':
      return input.sourceMode !== null;
    case 'resume_input':
      if (input.sourceMode === 'file') return input.hasFile && !input.isResumeOcrProcessing;
      if (input.sourceMode === 'rawText') return input.rawText.trim().length >= 100;
      return false;
    case 'job_method':
      return input.jobMode !== null;
    case 'job_input':
      if (input.jobMode === 'text' || input.jobMode === 'ocr') {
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
    case 'generation_mode':
      return true;
    case 'email_delivery':
      return input.emailValid;
  }
}
