import { BadRequestException } from '@nestjs/common';

export type PlanId = 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

export enum MaterialType {
  OPTIMIZED_RESUME = 'OPTIMIZED_RESUME', ATS_TEMPLATES = 'ATS_TEMPLATES', PDF = 'PDF', DOCX = 'DOCX',
  ADAPTED_RESUME = 'ADAPTED_RESUME', COMPATIBILITY_REPORT = 'COMPATIBILITY_REPORT', WHATSAPP_MESSAGE = 'WHATSAPP_MESSAGE',
  EMAIL_TEXT = 'EMAIL_TEXT', COVER_LETTER = 'COVER_LETTER', INTERVIEW_QUESTIONS = 'INTERVIEW_QUESTIONS',
  SUGGESTED_ANSWERS = 'SUGGESTED_ANSWERS', OBJECTIONS = 'OBJECTIONS', PERSONAL_PITCH_30S = 'PERSONAL_PITCH_30S',
  PERSONAL_PITCH_60S = 'PERSONAL_PITCH_60S',
}

export interface PlanCatalogEntry {
  readonly id: PlanId;
  readonly priceInCents: number;
  readonly name: string;
  readonly entitlements: readonly MaterialType[];
  readonly catalogVersion: number;
}

const curriculumMaterials = [MaterialType.OPTIMIZED_RESUME, MaterialType.ATS_TEMPLATES, MaterialType.PDF, MaterialType.DOCX] as const;
const applicationMaterials = [...curriculumMaterials, MaterialType.ADAPTED_RESUME, MaterialType.COMPATIBILITY_REPORT, MaterialType.WHATSAPP_MESSAGE, MaterialType.EMAIL_TEXT, MaterialType.COVER_LETTER] as const;
const interviewMaterials = [...applicationMaterials, MaterialType.INTERVIEW_QUESTIONS, MaterialType.SUGGESTED_ANSWERS, MaterialType.OBJECTIONS, MaterialType.PERSONAL_PITCH_30S, MaterialType.PERSONAL_PITCH_60S] as const;

export const PLAN_CATALOG: Record<PlanId, PlanCatalogEntry> = {
  CURRICULUM_PRO: { id: 'CURRICULUM_PRO', priceInCents: 1900, name: 'Currículo Pro', entitlements: curriculumMaterials, catalogVersion: 1 },
  APPLICATION_KIT: { id: 'APPLICATION_KIT', priceInCents: 3700, name: 'Candidatura para a Vaga', entitlements: applicationMaterials, catalogVersion: 1 },
  INTERVIEW_KIT: { id: 'INTERVIEW_KIT', priceInCents: 6700, name: 'Candidatura + Entrevista', entitlements: interviewMaterials, catalogVersion: 1 },
};

export function resolvePlanById(planId: string): PlanCatalogEntry {
  const entry = PLAN_CATALOG[planId as PlanId];
  if (!entry) throw new BadRequestException(`Unknown planId: ${planId}`);
  return entry;
}

export function getMaterialsForPlan(planId: PlanId): readonly MaterialType[] {
  return resolvePlanById(planId).entitlements;
}
