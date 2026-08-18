/** Idiomas suportados pelos dados normalizados e pelo renderer de currículo. */
export type ResumeTargetLanguage = 'pt' | 'en' | 'es';

/** Templates de currículo disponíveis em todas as camadas. */
export type ResumeTemplateId =
  | 'harvard'
  | 'linkedin'
  | 'professional'
  | 'minimalist'
  | 'modern';

export const SUPPORTED_RESUME_TEMPLATE_IDS = [
  'harvard',
  'linkedin',
  'professional',
  'minimalist',
  'modern',
] as const;
