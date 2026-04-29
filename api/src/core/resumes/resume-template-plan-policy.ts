import type { ResumeTemplateId } from '../../infrastructure/renderer/types/pdf-renderer.types';

export type AccountPlan = 'FREE' | 'CLASSIC' | 'ELITE';

const DEFAULT_ACCOUNT_PLAN: AccountPlan = 'FREE';

export const ALLOWED_TEMPLATES_BY_ACCOUNT_PLAN: Record<
  AccountPlan,
  readonly ResumeTemplateId[]
> = {
  FREE: ['minimalist', 'harvard', 'professional', 'linkedin', 'modern'],
  CLASSIC: ['minimalist', 'harvard', 'professional'],
  ELITE: ['minimalist', 'harvard', 'professional', 'linkedin', 'modern'],
} as const;

export const DEFAULT_TEMPLATE_BY_ACCOUNT_PLAN: Record<
  AccountPlan,
  ResumeTemplateId
> = {
  FREE: 'minimalist',
  CLASSIC: 'harvard',
  ELITE: 'modern',
};

export function normalizeAccountPlan(value: unknown): AccountPlan {
  if (value === 'CLASSIC' || value === 'ELITE' || value === 'FREE') {
    return value;
  }
  return DEFAULT_ACCOUNT_PLAN;
}

export function getAllowedTemplatesForAccountPlan(
  accountPlan: AccountPlan,
): readonly ResumeTemplateId[] {
  return ALLOWED_TEMPLATES_BY_ACCOUNT_PLAN[accountPlan];
}

export function isTemplateAllowedForAccountPlan(
  accountPlan: AccountPlan,
  templateId: string | undefined,
): templateId is ResumeTemplateId {
  if (!templateId) {
    return false;
  }
  return getAllowedTemplatesForAccountPlan(accountPlan).includes(
    templateId as ResumeTemplateId,
  );
}

export function normalizeTemplateForAccountPlan(
  accountPlan: AccountPlan,
  templateId: string | undefined,
): ResumeTemplateId {
  if (isTemplateAllowedForAccountPlan(accountPlan, templateId)) {
    return templateId;
  }
  return DEFAULT_TEMPLATE_BY_ACCOUNT_PLAN[accountPlan];
}
