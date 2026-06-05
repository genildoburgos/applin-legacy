import {
  SUPPORTED_RESUME_TEMPLATE_IDS,
  type ResumeTemplateId,
} from '../../infrastructure/renderer/types/pdf-renderer.types';

const LEGACY_TEMPLATE_ALIASES: Record<string, ResumeTemplateId> = {
  'minimalist-free': 'minimalist',
};

export function resolveResumeTemplateId(
  templateId: unknown,
  fallback: ResumeTemplateId = 'harvard',
): ResumeTemplateId {
  if (typeof templateId !== 'string') {
    return fallback;
  }

  const normalized = templateId.trim().toLowerCase();
  const mapped = LEGACY_TEMPLATE_ALIASES[normalized] ?? normalized;

  return (SUPPORTED_RESUME_TEMPLATE_IDS as readonly string[]).includes(mapped)
    ? (mapped as ResumeTemplateId)
    : fallback;
}
