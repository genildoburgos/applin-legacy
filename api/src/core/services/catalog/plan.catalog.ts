import { BadRequestException } from '@nestjs/common';
import { MaterialType } from './material-type';
import { resolveServiceProductSnapshot } from '../../billing/catalog/product.catalog';
import type { ServiceProductId } from '../../billing/catalog/product.catalog';

export { MaterialType } from './material-type';

export type PlanId = ServiceProductId | 'CURRICULUM_PRO';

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

export const PLAN_CATALOG: Record<'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT', PlanCatalogEntry> = {
  CURRICULUM_PRO: { id: 'CURRICULUM_PRO', priceInCents: 1900, name: 'Currículo Pro', entitlements: curriculumMaterials, catalogVersion: 1 },
  APPLICATION_KIT: { id: 'APPLICATION_KIT', priceInCents: 3700, name: 'Candidatura para a Vaga', entitlements: applicationMaterials, catalogVersion: 1 },
  INTERVIEW_KIT: { id: 'INTERVIEW_KIT', priceInCents: 6700, name: 'Candidatura + Entrevista', entitlements: interviewMaterials, catalogVersion: 1 },
};

export function resolveServiceCatalog(serviceId: string): PlanCatalogEntry {
  const entry = PLAN_CATALOG[serviceId as PlanId];
  const productId = serviceId === 'CURRICULUM_PRO' ? 'RESUME_OPTIMIZATION' : serviceId;
  const product = resolveServiceProductSnapshot(productId);
  if (!entry) {
    return {
      id: product.productId,
      priceInCents: product.amountInCents,
      name: product.title,
      entitlements: product.entitlements,
      catalogVersion: product.catalogVersion,
    };
  }
  return { ...entry, priceInCents: product.amountInCents, catalogVersion: product.catalogVersion };
}

export function getMaterialsForService(serviceId: PlanId): readonly MaterialType[] {
  return resolveServiceCatalog(serviceId).entitlements;
}
