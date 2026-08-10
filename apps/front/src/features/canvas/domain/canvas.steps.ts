export type CanvasStep =
  | 'profession'
  | 'situation'
  | 'experience'
  | 'resume_status'
  | 'job_status'
  | 'language'
  | 'template'
  | 'resume'
  | 'job'
  | 'email_generation'
  | 'review'
  | 'offer';

export type LegacyCanvasStep =
  | 'resume_method'
  | 'resume_input'
  | 'job_method'
  | 'job_input'
  | 'generation_mode'
  | 'email_delivery';

export const STEPS_ORDER: CanvasStep[] = [
  'profession',
  'situation',
  'experience',
  'resume_status',
  'resume',
  'job_status',
  'job',
  'template',
  'language',
  'email_generation',
  'review',
  'offer',
];

export function normalizeCanvasStep(value: string | undefined): CanvasStep | undefined {
  switch (value) {
    case 'profession':
      return 'profession';
    case 'situation':
      return 'situation';
    case 'experience':
      return 'experience';
    case 'resume_status':
      return 'resume_status';
    case 'job_status':
      return 'job_status';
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
    case 'offer':
      return 'offer';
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
