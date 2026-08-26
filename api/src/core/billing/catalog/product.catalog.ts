import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { MaterialType } from '../../services/catalog/material-type';

export type ServiceProductId =
  | 'RESUME_OPTIMIZATION'
  | 'RESUME_PDF'
  | 'RESUME_ADAPTATION'
  | 'COVER_LETTER'
  | 'APPLICATION_MATERIALS'
  | 'INTERVIEW_PREPARATION'
  | 'APPLICATION_KIT'
  | 'INTERVIEW_KIT';

export type ProductKind = 'SERVICE' | 'KIT';
export type ProductCurrency = 'BRL';

export interface ServiceProductCatalogEntry {
  readonly id: ServiceProductId;
  readonly kind: ProductKind;
  readonly title: string;
  readonly enabled: boolean;
  readonly priceEnv: string;
  readonly defaultPriceInCents: number;
  readonly entitlements: readonly MaterialType[];
  readonly requiresJobDescription: boolean;
  readonly catalogVersion: number;
}

export interface ServiceProductSnapshot {
  readonly productId: ServiceProductId;
  readonly title: string;
  readonly kind: ProductKind;
  readonly amountInCents: number;
  readonly currency: ProductCurrency;
  readonly entitlements: MaterialType[];
  readonly requiresJobDescription: boolean;
  readonly catalogVersion: number;
}

const resumeDocuments = [MaterialType.OPTIMIZED_RESUME, MaterialType.PDF, MaterialType.DOCX] as const;
const adaptationDocuments = [MaterialType.ADAPTED_RESUME, MaterialType.COMPATIBILITY_REPORT] as const;
const applicationDocuments = [MaterialType.COMPATIBILITY_REPORT, MaterialType.WHATSAPP_MESSAGE, MaterialType.EMAIL_TEXT] as const;
const interviewDocuments = [
  MaterialType.INTERVIEW_QUESTIONS,
  MaterialType.SUGGESTED_ANSWERS,
  MaterialType.OBJECTIONS,
  MaterialType.PERSONAL_PITCH_30S,
  MaterialType.PERSONAL_PITCH_60S,
] as const;

const resumeOptimization = [...resumeDocuments] as const;
const resumeAdaptation = [...resumeDocuments, ...adaptationDocuments] as const;
const applicationKit = [...resumeAdaptation, ...applicationDocuments, MaterialType.COVER_LETTER] as const;
const interviewKit = [...applicationKit, ...interviewDocuments] as const;

export const SERVICE_PRODUCT_CATALOG: readonly ServiceProductCatalogEntry[] = [
  {
    id: 'RESUME_OPTIMIZATION', kind: 'SERVICE', title: 'Otimização de currículo', enabled: true,
    priceEnv: 'BILLING_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL', defaultPriceInCents: 1900,
    entitlements: resumeOptimization, requiresJobDescription: false, catalogVersion: 1,
  },
  {
    id: 'RESUME_PDF', kind: 'SERVICE', title: 'Currículo otimizado em PDF', enabled: true,
    priceEnv: 'BILLING_SERVICE_RESUME_PDF_PRICE_BRL', defaultPriceInCents: 990,
    entitlements: [MaterialType.OPTIMIZED_RESUME, MaterialType.PDF], requiresJobDescription: false, catalogVersion: 1,
  },
  {
    id: 'RESUME_ADAPTATION', kind: 'SERVICE', title: 'Adaptação de currículo para uma vaga', enabled: true,
    priceEnv: 'BILLING_SERVICE_RESUME_ADAPTATION_PRICE_BRL', defaultPriceInCents: 1900,
    entitlements: adaptationDocuments, requiresJobDescription: true, catalogVersion: 1,
  },
  {
    id: 'COVER_LETTER', kind: 'SERVICE', title: 'Carta de apresentação', enabled: true,
    priceEnv: 'BILLING_SERVICE_COVER_LETTER_PRICE_BRL', defaultPriceInCents: 1500,
    entitlements: [MaterialType.COVER_LETTER], requiresJobDescription: true, catalogVersion: 1,
  },
  {
    id: 'APPLICATION_MATERIALS', kind: 'SERVICE', title: 'Materiais de candidatura', enabled: true,
    priceEnv: 'BILLING_SERVICE_APPLICATION_MATERIALS_PRICE_BRL', defaultPriceInCents: 1900,
    entitlements: applicationDocuments, requiresJobDescription: true, catalogVersion: 1,
  },
  {
    id: 'INTERVIEW_PREPARATION', kind: 'SERVICE', title: 'Preparação para entrevista', enabled: true,
    priceEnv: 'BILLING_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL', defaultPriceInCents: 1900,
    entitlements: interviewDocuments, requiresJobDescription: true, catalogVersion: 1,
  },
  {
    id: 'APPLICATION_KIT', kind: 'KIT', title: 'Kit de candidatura', enabled: true,
    priceEnv: 'BILLING_SERVICE_APPLICATION_KIT_PRICE_BRL', defaultPriceInCents: 3700,
    entitlements: applicationKit, requiresJobDescription: true, catalogVersion: 1,
  },
  {
    id: 'INTERVIEW_KIT', kind: 'KIT', title: 'Kit completo de candidatura e entrevista', enabled: true,
    priceEnv: 'BILLING_SERVICE_INTERVIEW_KIT_PRICE_BRL', defaultPriceInCents: 6700,
    entitlements: interviewKit, requiresJobDescription: true, catalogVersion: 1,
  },
] as const;

export const LEGACY_PRODUCT_ALIASES: Readonly<Record<string, ServiceProductId>> = {
  CURRICULUM_PRO: 'RESUME_OPTIMIZATION',
  COMPLETE: 'RESUME_OPTIMIZATION',
  resume_complete: 'RESUME_OPTIMIZATION',
  PDF_ONLY: 'RESUME_PDF',
  resume_pdf: 'RESUME_PDF',
  APPLICATION_KIT: 'APPLICATION_KIT',
  INTERVIEW_KIT: 'INTERVIEW_KIT',
  career_kit: 'INTERVIEW_KIT',
};

export function resolveServiceProduct(productId: string): ServiceProductCatalogEntry {
  const normalizedId = LEGACY_PRODUCT_ALIASES[productId] ?? productId;
  const product = SERVICE_PRODUCT_CATALOG.find((candidate) => candidate.id === normalizedId);
  if (!product) throw new BadRequestException(`Unknown service product: ${productId}`);
  if (!product.enabled) throw new BadRequestException('Service product is disabled');
  return product;
}

export function resolveServiceProductSnapshot(productId: string): ServiceProductSnapshot {
  const product = resolveServiceProduct(productId);
  const configuredPrice = process.env[product.priceEnv];
  const amountInCents = configuredPrice
    ? Math.round(Number(configuredPrice) * 100)
    : product.defaultPriceInCents;

  if (!Number.isFinite(amountInCents) || amountInCents <= 0) {
    throw new InternalServerErrorException(`${product.priceEnv} is not configured with a valid value`);
  }

  return {
    productId: product.id,
    title: product.title,
    kind: product.kind,
    amountInCents,
    currency: 'BRL',
    entitlements: [...product.entitlements],
    requiresJobDescription: product.requiresJobDescription,
    catalogVersion: product.catalogVersion,
  };
}
