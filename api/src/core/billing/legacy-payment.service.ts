import { BadRequestException, Logger } from '@nestjs/common';
import {
  DEFAULT_OFFER_ID,
  resolveOfferSnapshot,
  type OfferCurrency,
  type OfferDeliverable,
  type OfferId,
} from './catalog/offers.catalog';
import type { ResumeTemplateId } from '../../infrastructure/renderer/types/pdf-renderer.types';

interface LegacyPaymentMetadata {
  isMicroSaas?: unknown;
  ismicrosaas?: unknown;
  is_micro_saas?: unknown;
  email?: unknown;
  owneremail?: unknown;
  resumeId?: unknown;
  resumeid?: unknown;
  resume_id?: unknown;
  templateId?: unknown;
  templateid?: unknown;
  template_id?: unknown;
}

interface LegacyPaymentItem {
  id?: unknown;
}

interface LegacyPaymentAdditionalInfo {
  items?: LegacyPaymentItem[];
}

export interface LegacyPaymentResult {
  id?: string | number;
  external_reference?: string;
  metadata?: LegacyPaymentMetadata;
  additional_info?: LegacyPaymentAdditionalInfo;
  transaction_amount?: number;
  currency_id?: string;
}

export interface LegacyPaymentTransactionInput {
  paymentId: string;
  userId: string;
  credits: number;
  packageId: string;
  packageTitle: string;
  requestId?: string;
  status: 'PROCESSING';
  amount: number;
  currency: OfferCurrency;
  templateId: ResumeTemplateId;
  offerId: OfferId;
  offerTitle: string;
  deliverables: OfferDeliverable[];
  catalogVersion: number;
}

export interface LegacyPaymentDeliveryInput {
  orderId: string;
  mpPaymentId: string;
  userId: string;
  email: string;
  resumeId: string;
  templateId: ResumeTemplateId;
  offerId: OfferId;
  deliverables: OfferDeliverable[];
  amount: number;
  requestId?: string;
}

export interface LegacyPaymentHandlerDependencies {
  resolveDeliveryTemplateId(
    resumeId: string | undefined,
    snapshotTemplateId: unknown,
  ): Promise<ResumeTemplateId>;
  tryCreateTransactionRecord(input: LegacyPaymentTransactionInput): Promise<boolean>;
  dispatchOfferDelivery(
    input: LegacyPaymentDeliveryInput,
  ): Promise<{ received: true; credited: boolean }>;
}

export class LegacyPaymentService {
  private readonly logger = new Logger(LegacyPaymentService.name);

  constructor(private readonly dependencies: LegacyPaymentHandlerDependencies) {}

  async process(input: {
    payment: LegacyPaymentResult;
    paymentId: string;
    requestId?: string;
  }): Promise<{ received: true; credited: boolean; duplicate?: boolean }> {
    const { payment, paymentId, requestId } = input;
    const externalReference = payment.external_reference;

    if (!externalReference) {
      return { received: true, credited: false };
    }

    const userId = externalReference;
    const isMicroSaas =
      payment.metadata?.ismicrosaas === true ||
      payment.metadata?.ismicrosaas === 'true' ||
      payment.metadata?.isMicroSaas === true ||
      payment.metadata?.isMicroSaas === 'true' ||
      payment.metadata?.is_micro_saas === true ||
      payment.metadata?.is_micro_saas === 'true' ||
      payment.additional_info?.items?.[0]?.id === 'micro_saas_resume';

    if (!isMicroSaas) {
      this.logger.warn(`Legacy payment ${paymentId} is not a Micro-SaaS payment, ignoring`);
      return { received: true, credited: false };
    }

    const legacyOffer = resolveOfferSnapshot(DEFAULT_OFFER_ID, 'BRL');
    const paidCents = this.amountToCents(payment.transaction_amount);
    const expectedCents = this.amountToCents(legacyOffer.amount);
    const paidCurrency = payment.currency_id?.toUpperCase();
    if (paidCents !== expectedCents || paidCurrency !== legacyOffer.currency) {
      this.logger.warn(JSON.stringify({
        event: 'MICRO_SAAS_LEGACY_PAYMENT_AMOUNT_MISMATCH',
        paymentId,
        expectedCents,
        paidCents,
        expectedCurrency: legacyOffer.currency,
        paidCurrency: paidCurrency ?? null,
      }));
      return { received: true, credited: false };
    }

    const emailRaw = payment.metadata?.email ?? payment.metadata?.owneremail;
    const email = typeof emailRaw === 'string' ? emailRaw : undefined;
    const resumeIdRaw =
      payment.metadata?.resumeid ??
      payment.metadata?.resumeId ??
      payment.metadata?.resume_id;
    const resumeId = typeof resumeIdRaw === 'string' ? resumeIdRaw : undefined;
    const templateId = await this.dependencies.resolveDeliveryTemplateId(
      resumeId,
      payment.metadata?.templateid ??
        payment.metadata?.templateId ??
        payment.metadata?.template_id,
    );

    this.logger.log(
      JSON.stringify({
        event: 'MICRO_SAAS_PAYMENT_APPROVED_LEGACY',
        paymentId,
        resumeId,
        templateId,
      }),
    );

    if (!email || !resumeId) {
      throw new BadRequestException('Micro SaaS payment missing email or resumeId metadata');
    }

    const inserted = await this.dependencies.tryCreateTransactionRecord({
      paymentId,
      userId,
      credits: 0,
      packageId: 'micro_saas',
      packageTitle: legacyOffer.offerTitle,
      requestId,
      status: 'PROCESSING',
      amount: legacyOffer.amount,
      currency: legacyOffer.currency,
      templateId,
      offerId: legacyOffer.offerId,
      offerTitle: legacyOffer.offerTitle,
      deliverables: legacyOffer.deliverables,
      catalogVersion: legacyOffer.catalogVersion,
    });

    if (!inserted) {
      return { received: true, credited: false, duplicate: true };
    }

    return this.dependencies.dispatchOfferDelivery({
      orderId: paymentId,
      mpPaymentId: paymentId,
      userId,
      email,
      resumeId,
      amount: legacyOffer.amount,
      requestId,
      templateId,
      offerId: legacyOffer.offerId,
      deliverables: legacyOffer.deliverables,
    });
  }

  private amountToCents(amount: number | null | undefined): number {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      return 0;
    }
    return Math.round(amount * 100);
  }
}
