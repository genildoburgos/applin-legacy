export type CanvasStep =
  | 'language'
  | 'template'
  | 'resume'
  | 'job'
  | 'email_generation'
  | 'review';

export type LegacyCanvasStep =
  | 'resume_method'
  | 'resume_input'
  | 'job_method'
  | 'job_input'
  | 'generation_mode'
  | 'email_delivery';

export const STEPS_ORDER: CanvasStep[] = [
  'language',
  'template',
  'resume',
  'job',
  'email_generation',
  'review',
];

export function normalizeCanvasStep(value: string | undefined): CanvasStep | undefined {
  switch (value) {
    case 'language':
      return 'language';
    case 'template':
      return 'template';
    case 'resume_method':
    case 'resume_input':
    case 'resume':
      return 'resume';
    case 'job_method':
    case 'job_input':
    case 'job':
      return 'job';
    case 'generation_mode':
    case 'email_delivery':
    case 'email_generation':
      return 'email_generation';
    case 'review':
      return 'review';
    default:
      return undefined;
  }
}

export const REVEAL_ORDER = [
  'score',
  'improvements',
  'keywords',
  'preview',
] as const;

export type RevealSection = (typeof REVEAL_ORDER)[number];
