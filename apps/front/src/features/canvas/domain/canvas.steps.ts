export type CanvasStep =
  | 'profession'
  | 'situation'
  | 'experience'
  | 'resume_status'
  | 'job_status'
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
  'resume_status',
  'resume',
  'profession',
  'job',
  'situation',
  'experience',
  'email_generation',
  'offer',
];

/** Canvas 3.0 flow identifiers. Kept beside the legacy identifiers so existing
 * result/recovery code can continue to compile while /canvas uses the new flow. */
export type Canvas3Step =
  | 'welcome'
  | 'email'
  | 'situation'
  | 'experience'
  | 'profession'
  | 'job'
  | 'resume'
  | 'submitted'
  | 'analysis_processing'
  | 'analysis_report'
  | 'data_review'
  | 'plans'
  | 'checkout_tracking';

export const CANVAS3_STEPS_ORDER: Canvas3Step[] = [
  'email',
  'situation',
  'experience',
  'profession',
  'job',
  'resume',
  'plans',
  'checkout_tracking',
];

export const ANALYSIS_BRANCH: Canvas3Step[] = [
  'analysis_processing',
  'analysis_report',
  'data_review',
];

export const PROGRESS_BAR_STEPS: Canvas3Step[] = [
  'email',
  'situation',
  'experience',
  'profession',
  'job',
  'resume',
];

export function isCanvas3Step(value: string | undefined): value is Canvas3Step {
  return Boolean(value && ([...CANVAS3_STEPS_ORDER, ...ANALYSIS_BRANCH, 'welcome', 'submitted'] as string[]).includes(value));
}

export function normalizeCanvas3Step(value: string | undefined): Canvas3Step | undefined {
  if (!isCanvas3Step(value)) return undefined;

  // These states belonged to the previous visual journey. Keep them readable
  // so old drafts can be resumed without rendering the removed screens.
  if (value === 'welcome') return 'email';
  if (value === 'submitted' || value === 'analysis_processing' || value === 'analysis_report' || value === 'data_review') {
    return 'resume';
  }

  return value;
}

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
