import { MIN_JOB_DESCRIPTION_LENGTH } from '@/lib/jobDescription';
import type { CanvasFlowStep } from './canvas-flow.types';

interface CanvasFlowStepValidationInput {
  step: CanvasFlowStep;
  hasResume: boolean;
  jobDescription: string;
  emailValid: boolean;
}

export function isCanvasFlowStepValid({
  step,
  hasResume,
  jobDescription,
  emailValid,
}: CanvasFlowStepValidationInput): boolean {
  if (step === 'resume') {
    return hasResume;
  }

  return hasResume && jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH && emailValid;
}
