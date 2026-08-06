import { describe, expect, it } from 'vitest';
import { isCanvasFlowStepValid } from './canvas-validation';

describe('isCanvasFlowStepValid', () => {
  it('requires a resume on the resume step', () => {
    expect(isCanvasFlowStepValid({
      step: 'resume',
      hasResume: false,
      jobDescription: '',
      emailValid: false,
    })).toBe(false);

    expect(isCanvasFlowStepValid({
      step: 'resume',
      hasResume: true,
      jobDescription: '',
      emailValid: false,
    })).toBe(true);
  });

  it('requires resume, minimum job description and valid email on the job step', () => {
    expect(isCanvasFlowStepValid({
      step: 'job',
      hasResume: true,
      jobDescription: 'Vaga curta',
      emailValid: true,
    })).toBe(false);

    expect(isCanvasFlowStepValid({
      step: 'job',
      hasResume: true,
      jobDescription: 'Vaga de Desenvolvedor Frontend React TypeScript com experiencia em NextJS e Tailwind.',
      emailValid: true,
    })).toBe(true);
  });
});
