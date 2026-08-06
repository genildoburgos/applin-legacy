export type CanvasStep =
  | 'resume_method'
  | 'resume_input'
  | 'job_method'
  | 'job_input'
  | 'language'
  | 'template'
  | 'generation_mode'
  | 'email_delivery';

export const STEPS_ORDER: CanvasStep[] = [
  'resume_method',
  'resume_input',
  'job_method',
  'job_input',
  'language',
  'template',
  'generation_mode',
  'email_delivery',
];

export const REVEAL_ORDER = [
  'score',
  'improvements',
  'keywords',
  'preview',
] as const;

export type RevealSection = (typeof REVEAL_ORDER)[number];
