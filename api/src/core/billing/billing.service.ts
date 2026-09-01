import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  ScanCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { MonitoringService } from '../monitoring/monitoring.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';
import { KitCandidateService } from '../services/service-candidate.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import {
  SUPPORTED_RESUME_TEMPLATE_IDS,
  type ResumeTemplateId,
} from '../../infrastructure/renderer/types/pdf-renderer.types';
import { resolveResumeTemplateId } from '../../common/shared/resume-template';
import {
  DEFAULT_OFFER_ID,
  legacyDeliverables,
  resolveOfferSnapshot,
  type OfferCurrency,
  type OfferDeliverable,
  type OfferId,
} from './catalog/offers.catalog';
import {
  sanitizeAttributionSnapshot,
  type AttributionSnapshot,
  type AttributionTouch,
} from '../../common/shared/attribution';
import { resolveServiceCatalog, type PlanId } from '../services/catalog/plan.catalog';
import type { ServiceProductId } from './catalog/product.catalog';
import { DeliveryService } from '../services/delivery.service';
import { KitPreparationService } from '../services/service-preparation.service';
import { KitRepository } from '../services/service.repository';
interface AtsReport {
  alignmentScore: number;
  strengths: string[];
  attentionPoints: string[];
  improvements: { title: string; description: string }[];
  recommendations: string[];
}

interface PaymentResult {
  id?: string | number;
  external_reference?: string;
  status?: string;
  transaction_amount?: number;
  currency_id?: string;
}

interface CheckoutReturnUrls {
  success: string;
  failure: string;
  pending: string;
}

export interface CreateMicroSaasPreferenceInput {
  email: string;
  resumeId: string;
  returnUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  couponCode?: string;
  uiLanguage?: string;
  attribution?: AttributionSnapshot;
  offerId?: string;
  serviceId?: ServiceProductId;
  serviceIds?: ServiceProductId[];
}

export interface TransactionRecord {
  paymentId: string;
  provider?: string;
  userId?: string;
  credits?: number;
  status?: string;
  packageId?: string;
  packageTitle?: string;
  createdAt?: number;
  updatedAt?: number;
  resumeId?: string;
  isMicroSaas?: boolean;
  email?: string;
  mpPaymentId?: string;
  amount?: number;
  paymentUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  firstTouch?: AttributionTouch;
  lastTouch?: AttributionTouch;
  landingPage?: string;
  referrer?: string;
  attribution?: AttributionSnapshot;
  templateId?: ResumeTemplateId;
  uiLanguage?: string;
  offerId?: OfferId;
  offerTitle?: string;
  deliverables?: OfferDeliverable[];
  catalogVersion?: number;
  currency?: OfferCurrency;
  checkoutExpiresAt?: number;
  preferenceId?: string;
  planId?: PlanId;
  serviceId?: ServiceProductId;
  serviceIds?: ServiceProductId[];
  kitId?: string;
  paymentConfirmationSentAt?: number;
  upgradeFromPlanId?: PlanId;
}

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly transactionsTable =
    process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly webhookInboxTable =
    process.env.TABLE_BILLING_WEBHOOK_INBOX ?? 'BillingWebhookInbox';
  private readonly mpClient: MercadoPagoConfig;

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly mailService: MailService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly candidateService: KitCandidateService,
    private readonly docxGeneratorService: DocxGeneratorService,
    private readonly s3Service: S3Service,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
    @Optional()
    private readonly monitoringService?: MonitoringService,
    @Optional() private readonly deliveryService?: DeliveryService,
    @Optional() private readonly kitRepository?: KitRepository,
    @Optional() private readonly kitPreparationService?: KitPreparationService,
  ) {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!accessToken) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_ACCESS_TOKEN is not configured',
      );
    }
    this.mpClient = new MercadoPagoConfig({ accessToken });
  }

  public calculateUpgradePrice(currentPlanId: PlanId, targetPlanId: PlanId): number {
    const difference = resolveServiceCatalog(targetPlanId).priceInCents - resolveServiceCatalog(currentPlanId).priceInCents;
    if (difference <= 0) throw new BadRequestException('Target plan must be higher than current plan');
    return difference;
  }

  private amountToCents(amount: number | null | undefined): number {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      return 0;
    }
    return Math.round(amount * 100);
  }

  private getCurrentOrderPriceCents(order: Pick<TransactionRecord, 'planId' | 'upgradeFromPlanId' | 'offerId' | 'serviceIds'>): number {
    if (order.serviceIds?.length) {
      return order.serviceIds.reduce((total, serviceId) => total + resolveServiceCatalog(serviceId).priceInCents, 0);
    }
    if (order.planId) {
      const targetPlan = resolveServiceCatalog(order.planId);
      if (order.upgradeFromPlanId) {
        return Math.max(
          0,
          targetPlan.priceInCents - resolveServiceCatalog(order.upgradeFromPlanId).priceInCents,
        );
      }
      return targetPlan.priceInCents;
    }
    return this.amountToCents(resolveOfferSnapshot(order.offerId, 'BRL').amount);
  }

  public paymentMatchesOrder(
    order: TransactionRecord,
    amount: number | null | undefined,
    currency: string | null | undefined,
  ): boolean {
    if (typeof order.amount !== 'number' || !order.currency) return true;
    return (
      typeof amount === 'number' &&
      Math.round(amount * 100) === Math.round(order.amount * 100) &&
      currency?.toUpperCase() === order.currency
    );
  }

  public async persistCheckoutDetailsWithRetry(
    orderId: string,
    details: { paymentUrl: string; preferenceId: string; checkoutExpiresAt?: number },
  ): Promise<void> {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.transactionsTable,
          Key: { paymentId: orderId },
          UpdateExpression: 'SET paymentUrl = :url, preferenceId = :preferenceId, checkoutExpiresAt = :expires, updatedAt = :updatedAt',
          ExpressionAttributeValues: {
            ':url': details.paymentUrl,
            ':preferenceId': details.preferenceId,
            ':expires': details.checkoutExpiresAt ?? null,
            ':updatedAt': Date.now(),
          },
        }));
        return;
      } catch (error: unknown) {
        lastError = error;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 25 * (attempt + 1)));
      }
    }
    throw lastError;
  }

  private async markPriceStale(orderId: string): Promise<void> {
    try {
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.transactionsTable,
        Key: { paymentId: orderId },
        ConditionExpression: '#status = :pending',
        UpdateExpression: 'SET #status = :stale, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':pending': 'PENDING', ':stale': 'PRICE_STALE', ':updatedAt': Date.now(),
        },
      }));
    } catch (error: unknown) {
      if (!(error instanceof ConditionalCheckFailedException)) throw error;
    }
  }

  private normalizeEmail(email: string | undefined): string | undefined {
    const normalized = email?.trim().toLowerCase();
    if (!normalized || normalized.length === 0) {
      return undefined;
    }
    return normalized;
  }

  private generateOrderId(): string {
    return `ord_${crypto.randomBytes(8).toString('hex')}`;
  }

  async createMicroSaasPreference(
    input: CreateMicroSaasPreferenceInput,
  ): Promise<{
    initPoint: string;
    preferenceId: string;
    orderId: string;
  }> {
    const {
      email,
      resumeId,
      returnUrl,
      utmSource,
      utmMedium,
      utmCampaign,
      couponCode,
      uiLanguage,
      attribution: attributionInput,
      offerId,
      serviceId,
      serviceIds,
    } = input;
    const selectedServiceIds = [...new Set(serviceIds?.length ? serviceIds : serviceId ? [serviceId] : [])];

    this.trace('CHECKOUT_PREFERENCE_START_MICRO_SAAS', {
      email,
      resumeId,
      returnUrl: returnUrl ?? null,
      hasCoupon: Boolean(couponCode),
    });
    const requestedEmail = this.normalizeEmail(email);
    const attribution = sanitizeAttributionSnapshot(attributionInput);
    const utmContent = attribution?.lastTouch?.utm_content ?? attribution?.firstTouch?.utm_content;
    const context = await this.candidateService.getContext(resumeId);
    const ownerEmail = this.normalizeEmail(context.email) ?? requestedEmail;
    const publicUserId = resumeId;
    const templateId = resolveResumeTemplateId(
      typeof context.candidateData.template_key === 'string' ? context.candidateData.template_key : undefined,
      'harvard',
    );
    if (!requestedEmail || requestedEmail !== ownerEmail) {
      throw new BadRequestException('Email does not match resume owner');
    }
    const plans = selectedServiceIds.map((id) => resolveServiceCatalog(id));
    const plan = plans.length === 1 ? plans[0] : undefined;
    let upgradeFromPlanId: PlanId | undefined;
    let offer = plans.length > 0
      ? { amount: plans.reduce((total, item) => total + item.priceInCents, 0) / 100, currency: 'BRL' as const, offerTitle: plans.map((item) => item.name).join(' + '), offerId: DEFAULT_OFFER_ID as OfferId, deliverables: legacyDeliverables(undefined), catalogVersion: Math.max(...plans.map((item) => item.catalogVersion)) }
      : resolveOfferSnapshot(offerId, 'BRL');
    if (plan && this.kitRepository) {
      const completed = (await this.kitRepository.getKitsByResume(resumeId)).filter((kit) => kit.status === 'COMPLETED');
      if (completed.some((kit) => kit.serviceId === plan.id)) throw new BadRequestException('Serviço já adquirido para este currículo');
      const rank: Partial<Record<PlanId, number>> = { CURRICULUM_PRO: 1, APPLICATION_KIT: 2, INTERVIEW_KIT: 3 };
      const lower = completed
        .filter((kit) => rank[kit.serviceId] !== undefined && rank[plan.id] !== undefined && rank[kit.serviceId]! < rank[plan.id]!)
        .sort((a, b) => rank[b.serviceId]! - rank[a.serviceId]!)[0];
      if (lower) { upgradeFromPlanId = lower.serviceId; offer = { ...offer, amount: this.calculateUpgradePrice(lower.serviceId, plan.id) / 100 }; }
    }

    // ── BYPASS GRATUITO POR CUPOM ADMINISTRATIVO ──────────────────────────────
    const adminCoupon = process.env.ADMIN_FREE_COUPON?.trim();
    if (
      adminCoupon &&
      couponCode &&
      couponCode.trim().toUpperCase() === adminCoupon.toUpperCase()
    ) {
      const orderId = this.generateOrderId();

      await this.tryCreateTransactionRecord({
        paymentId: orderId,
        userId: publicUserId,
        credits: 0,
        packageId: 'micro_saas',
        packageTitle: offer.offerTitle,
        status: 'PROCESSING',
        resumeId,
        isMicroSaas: true,
        email: ownerEmail,
        amount: offer.amount,
        currency: offer.currency,
        offerId: offer.offerId,
        offerTitle: offer.offerTitle,
        deliverables: offer.deliverables,
        catalogVersion: offer.catalogVersion,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        attribution,
        firstTouch: attribution?.firstTouch,
        lastTouch: attribution?.lastTouch,
        landingPage: attribution?.landingPage,
        referrer: attribution?.referrer,
        templateId,
        uiLanguage,
        serviceId: selectedServiceIds.length === 1 ? selectedServiceIds[0] : undefined,
        serviceIds: selectedServiceIds,
        upgradeFromPlanId,
      });

      this.trace('BILLING_ADMIN_COUPON_BYPASS', {
        orderId,
        email: ownerEmail,
        resumeId,
      });

      const frontendBaseUrl =
        process.env.FRONTEND_URL ??
        process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
        'http://localhost:3001';

      // Inicia a entrega de forma assíncrona (não bloqueia a resposta)
      this.kitPreparationService?.ensureCandidateReady(resumeId).then(async () => {
        for (const selectedServiceId of selectedServiceIds) {
          await this.deliveryService?.dispatchService({ orderId, userId: publicUserId, email: ownerEmail!, resumeId, serviceId: selectedServiceId });
        }
      }).catch((err: unknown) => {
        this.logger.error(
          JSON.stringify({
            event: 'ADMIN_COUPON_DELIVERY_ERROR',
            orderId,
            resumeId,
            error: this.serializeUnknownError(err),
          }),
        );
      });

      return {
        initPoint: new URL('/', frontendBaseUrl).toString(),
        preferenceId: 'coupon_bypass',
        orderId,
      };
    }
    // ─────────────────────────────────────────────────────────────────────────

    const orderId = this.generateOrderId();
    const expectedAmount = offer.amount;
    const checkoutExpiresAt = Date.now() + 30 * 60 * 1000;
    const preference = new Preference(this.mpClient);
    const returnUrls = this.resolveCheckoutReturnUrls(orderId, returnUrl);
    const autoReturn = this.resolveAutoReturn(returnUrls.success);
    const notificationUrl = this.resolveNotificationUrl();
    const testPayerEmail = process.env.MERCADO_PAGO_TEST_PAYER_EMAIL?.trim();
    const preferenceBody = {
      external_reference: orderId,
      auto_return: autoReturn,
      back_urls: {
        success: returnUrls.success,
        failure: returnUrls.failure,
        pending: returnUrls.pending,
      },
      notification_url: notificationUrl,
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(checkoutExpiresAt).toISOString(),
      payer: {
        email: testPayerEmail || ownerEmail,
      },
      metadata: {
        isMicroSaas: true,
        resumeId,
        email: ownerEmail,
        templateId,
        offerId: offer.offerId,
        catalogVersion: offer.catalogVersion,
        ...(selectedServiceIds.length === 1 ? { serviceId: selectedServiceIds[0] } : {}),
        serviceIds: selectedServiceIds,
      },
      items: plans.length > 0
        ? plans.map((item) => ({
            id: item.id,
            title: item.name,
            currency_id: offer.currency,
            unit_price: item.priceInCents / 100,
            quantity: 1,
          }))
        : [{
            id: 'micro_saas_resume',
            title: offer.offerTitle,
            currency_id: offer.currency,
            unit_price: expectedAmount,
            quantity: 1,
          }],
    };

    // Pre-create the transaction record as PENDING
    await this.tryCreateTransactionRecord({
      paymentId: orderId,
      userId: publicUserId,
      credits: 0,
      packageId: 'micro_saas',
      packageTitle: offer.offerTitle,
      status: 'PENDING',
      provider: 'MERCADO_PAGO',
      resumeId,
      isMicroSaas: true,
      email: ownerEmail,
      amount: offer.amount,
      currency: offer.currency,
      offerId: offer.offerId,
      offerTitle: offer.offerTitle,
      deliverables: offer.deliverables,
      catalogVersion: offer.catalogVersion,
      checkoutExpiresAt,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      attribution,
      firstTouch: attribution?.firstTouch,
      lastTouch: attribution?.lastTouch,
      landingPage: attribution?.landingPage,
      referrer: attribution?.referrer,
      templateId,
      uiLanguage,
      serviceId: selectedServiceIds.length === 1 ? selectedServiceIds[0] : undefined,
      serviceIds: selectedServiceIds,
      upgradeFromPlanId,
    });

    let created: Awaited<ReturnType<typeof preference.create>>;
    try {
      created = await preference.create({ body: preferenceBody });
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'MERCADO_PAGO_PREFERENCE_ERROR',
          userId: publicUserId,
          resumeId,
          error: this.serializeUnknownError(error),
        }),
      );
      throw new InternalServerErrorException('Failed to create payment preference');
    }

    if (!created.init_point || !created.id) {
      throw new InternalServerErrorException('Invalid response from Mercado Pago');
    }

    // The order page is only useful after the provider URL is safely persisted.
    try {
      await this.persistCheckoutDetailsWithRetry(orderId, {
        paymentUrl: created.init_point,
        preferenceId: created.id,
        checkoutExpiresAt,
      });
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'ORDER_PAYMENT_URL_PERSIST_FAILED',
          orderId,
          error: this.serializeUnknownError(error),
        }),
      );
      throw new InternalServerErrorException('Failed to persist payment checkout');
    }

    // Send order confirmation email (non-blocking)
    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';
    const orderPageUrl = new URL('/', frontendBaseUrl).toString();

    this.mailService
      .sendOrderCreatedEmail({
        to: ownerEmail!,
        orderId,
        orderPageUrl,
        paymentUrl: orderPageUrl,
        lang: uiLanguage,
      })
      .catch((err: unknown) => {
        this.logger.error(
          JSON.stringify({
            event: 'ORDER_CREATED_EMAIL_FAILED',
            orderId,
            email: ownerEmail,
            error: this.serializeUnknownError(err),
          }),
        );
      });

    this.monitoringService?.trackCheckoutCreated();

    return {
      initPoint: created.init_point,
      preferenceId: created.id,
      orderId,
    };
  }



  private sanitizeReturnPath(returnUrl?: string): string | undefined {
    if (!returnUrl) {
      return undefined;
    }
    if (!returnUrl.startsWith('/')) {
      return undefined;
    }
    if (returnUrl.startsWith('//')) {
      return undefined;
    }
    return returnUrl;
  }

  private resolveAutoReturn(successUrl: string): 'approved' | undefined {
    const mode = process.env.BILLING_AUTO_RETURN?.trim().toLowerCase();
    if (mode === 'disabled' || mode === 'off' || mode === 'false') {
      return undefined;
    }

    try {
      const parsed = new URL(successUrl);
      const host = parsed.hostname.toLowerCase();
      const protocol = parsed.protocol.toLowerCase();
      const isLocalhost =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '::1';

      // Mercado Pago exige HTTPS e domínio público para permitir auto_return="approved".
      // Se for HTTP local (como localhost), não podemos enviar, senão o Mercado Pago retorna erro 400.
      if (isLocalhost || protocol !== 'https:') {
        return undefined;
      }

      return 'approved';
    } catch {
      return undefined;
    }
  }

  shouldSkipWebhookSignatureValidation(): boolean {
    const skipSignatureRaw =
      process.env.BILLING_WEBHOOK_SKIP_SIGNATURE?.trim().toLowerCase() ?? '';
    return (
      process.env.NODE_ENV !== 'production' &&
      (skipSignatureRaw === '1' ||
        skipSignatureRaw === 'true' ||
        skipSignatureRaw === 'yes')
    );
  }

  private resolveCheckoutReturnUrls(orderId: string, returnUrl?: string): CheckoutReturnUrls {
    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';
    
    // The operational frontend was removed. All payment outcomes return to
    // the remaining public website until a dedicated confirmation page exists.
    const path = this.sanitizeReturnPath(returnUrl) ?? '/';
    const successUrl = new URL(path, frontendBaseUrl);
    const pendingUrl = new URL(path, frontendBaseUrl);
    const failureUrl = new URL(path, frontendBaseUrl);
    successUrl.searchParams.set('orderId', orderId);
    pendingUrl.searchParams.set('orderId', orderId);
    failureUrl.searchParams.set('orderId', orderId);
    failureUrl.searchParams.set('status', 'failure');

    return {
      success: successUrl.toString(),
      failure: failureUrl.toString(),
      pending: pendingUrl.toString(),
    };
  }

  private resolveNotificationUrl(): string | undefined {
    const explicitWebhookUrl = process.env.BILLING_WEBHOOK_URL;

    if (explicitWebhookUrl) {
      return explicitWebhookUrl;
    }

    const backendBaseUrl =
      process.env.API_URL ?? process.env.BACKEND_URL ?? process.env.APP_URL;
    if (!backendBaseUrl) {
      return undefined;
    }

    return new URL('/billing/webhook', backendBaseUrl).toString();
  }

  validateMercadoPagoWebhookSignature(input: {
    xSignature?: string;
    xRequestId?: string;
    dataId?: string;
  }): boolean {
    const secret = process.env.BILLING_WEBHOOK_SECRET?.trim();
    if (!secret) {
      this.logger.error('BILLING_WEBHOOK_SECRET is not configured');
      return false;
    }

    if (!input.xSignature || !input.xRequestId || !input.dataId) {
      return false;
    }

    const parts = input.xSignature.split(',').map((part) => part.trim());
    const ts = parts.find((part) => part.startsWith('ts='))?.replace('ts=', '');
    const v1 = parts.find((part) => part.startsWith('v1='))?.replace('v1=', '');
    if (!ts || !v1) {
      return false;
    }

    const normalizedDataId = input.dataId.toLowerCase();
    const manifest = `id:${normalizedDataId};request-id:${input.xRequestId};ts:${ts};`;
    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex');

    if (!/^[a-fA-F0-9]+$/.test(v1) || v1.length % 2 !== 0) {
      return false;
    }
    const expectedBuffer = Buffer.from(v1, 'hex');
    const generatedBuffer = Buffer.from(generatedSignature, 'hex');
    if (expectedBuffer.length !== generatedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuffer, generatedBuffer);
  }

  async handleWebhookNotification(payload: {
    type: string;
    data: { id: string };
    requestId?: string;
  }): Promise<{ received: true; credited: boolean; duplicate?: boolean }> {
    this.trace('BILLING_WEBHOOK_RECEIVED', {
      requestId: payload.requestId,
      type: payload.type,
      paymentId: payload.data?.id,
    });

    if (payload.type !== 'payment' || !payload.data?.id) {
      this.trace('BILLING_WEBHOOK_IGNORED_NON_PAYMENT', {
        requestId: payload.requestId,
        type: payload.type,
        paymentId: payload.data?.id,
      });
      return { received: true, credited: false };
    }

    const paymentClient = new Payment(this.mpClient);
    let paymentDataRaw: PaymentResult | null = null;
    let lastFetchError: unknown = null;

    const retryDelays = [10000, 30000, 60000];

    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      try {
        paymentDataRaw = (await paymentClient.get({
          id: payload.data.id,
        })) as PaymentResult;

        this.trace('BILLING_WEBHOOK_PAYMENT_FETCH_SUCCESS', {
          requestId: payload.requestId,
          paymentId: String(paymentDataRaw.id ?? payload.data.id),
          paymentStatus: paymentDataRaw.status ?? null,
        });

        lastFetchError = null;
        break; // fetched successfully
      } catch (error: unknown) {
        lastFetchError = error;
        const serializedError = this.serializeUnknownError(error);
        const normalizedError = serializedError.toLowerCase();
        const isPaymentNotFound =
          normalizedError.includes('payment not found') ||
          normalizedError.includes('"status":404') ||
          normalizedError.includes('"error":"not_found"');

        if (isPaymentNotFound && attempt < retryDelays.length) {
          this.logger.warn(
            JSON.stringify({
              event: 'BILLING_WEBHOOK_PAYMENT_RETRY_SCHEDULED',
              requestId: payload.requestId,
              paymentId: payload.data.id,
              attempt: attempt + 1,
              delayMs: retryDelays[attempt],
            }),
          );
          await new Promise((resolve) => setTimeout(resolve, retryDelays[attempt]));
        } else {
          break; // Out of retries or different error
        }
      }
    }

    if (lastFetchError || !paymentDataRaw) {
      const error = lastFetchError ?? new Error('Failed to fetch payment (unknown error)');
      const serializedError = this.serializeUnknownError(error);
      this.logger.warn(
        JSON.stringify({
          event: 'BILLING_WEBHOOK_PAYMENT_FETCH_FAILED',
          requestId: payload.requestId,
          paymentId: payload.data.id,
          error: serializedError,
        }),
      );
      const normalizedError = serializedError.toLowerCase();
      const isPaymentNotFound =
        normalizedError.includes('payment not found') ||
        normalizedError.includes('"status":404') ||
        normalizedError.includes('"error":"not_found"');

      if (isPaymentNotFound) {
        this.trace('BILLING_WEBHOOK_PAYMENT_NOT_FOUND', {
          requestId: payload.requestId,
          paymentId: payload.data.id,
        });
        // Lançamos erro 404 para forçar o Mercado Pago a fazer retry do webhook
        throw new NotFoundException('Payment not found');
      }

      this.trace('BILLING_WEBHOOK_PAYMENT_FETCH_FAILED', {
        requestId: payload.requestId,
        paymentId: payload.data.id,
        reason: serializedError,
      });
      throw new InternalServerErrorException(
        'Failed to fetch payment details from provider',
      );
    }

    if (paymentDataRaw.status !== 'approved') {
      this.trace('BILLING_WEBHOOK_PAYMENT_NOT_APPROVED', {
        requestId: payload.requestId,
        paymentId: String(paymentDataRaw.id ?? payload.data.id),
        paymentStatus: paymentDataRaw.status ?? null,
      });
      return { received: true, credited: false };
    }

    const mpPaymentId = String(paymentDataRaw.id ?? payload.data.id);
    const externalRef = paymentDataRaw.external_reference;
    if (!externalRef) {
      this.logger.warn(`Missing external_reference for payment ${mpPaymentId}`);
      return { received: true, credited: false };
    }

    const isNewOrderFormat = externalRef.startsWith('ord_');

    if (isNewOrderFormat) {
      // Tenta localizar o pedido pelo external_reference (orderId)
      const orderResult = await this.dynamoClient.send(
        new GetCommand({
          TableName: this.transactionsTable,
          Key: { paymentId: externalRef },
        }),
      );
      const order = orderResult.Item as TransactionRecord | undefined;

      if (!order) {
        this.logger.warn(`Order not found for external_reference ${externalRef}`);
        return { received: true, credited: false };
      }

      const statusesEligibleForApprovedPayment = [
        'PENDING',
        'PRICE_STALE',
        'EXPIRED',
        // Permite reprocessar um pagamento que foi colocado em revisão por
        // uma validação antiga de preço. A validação atual ainda exige valor
        // e moeda exatamente iguais antes de liberar a entrega.
        'PAYMENT_REQUIRES_REVIEW',
      ];
      // PRICE_STALE/EXPIRED describe an unpaid checkout and must not hide a later approved payment.
      if (!statusesEligibleForApprovedPayment.includes(order.status ?? '')) {
        this.trace('BILLING_WEBHOOK_ALREADY_PROCESSED', {
          requestId: payload.requestId,
          paymentId: mpPaymentId,
          orderId: externalRef,
          status: order.status,
        });
        return { received: true, credited: false, duplicate: true };
      }

      const expectedCents = this.amountToCents(order.amount);
      const currentPriceCents = this.getCurrentOrderPriceCents(order);
      const paidCents = this.amountToCents(paymentDataRaw.transaction_amount);
      const paidCurrency = paymentDataRaw.currency_id?.toUpperCase();
      const hasStalePrice = expectedCents !== currentPriceCents;
      const hasExpiredCheckout = typeof order.checkoutExpiresAt === 'number' &&
        order.checkoutExpiresAt <= Date.now();
      const requiresReview = hasStalePrice || hasExpiredCheckout ||
        order.status === 'PRICE_STALE' || order.status === 'EXPIRED';
      if (expectedCents === 0 || requiresReview || paidCents !== expectedCents || paidCurrency !== 'BRL') {
        const invalidStatus = requiresReview ? 'PAYMENT_REQUIRES_REVIEW' : 'PAYMENT_AMOUNT_MISMATCH';
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.transactionsTable,
          Key: { paymentId: externalRef },
          ConditionExpression: '#status IN (:pending, :priceStale, :expired, :requiresReview)',
          UpdateExpression: 'SET #status = :mismatch, mpPaymentId = :mpPaymentId, updatedAt = :updatedAt REMOVE paymentUrl',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':pending': 'PENDING', ':priceStale': 'PRICE_STALE', ':expired': 'EXPIRED', ':requiresReview': 'PAYMENT_REQUIRES_REVIEW',
            ':mismatch': invalidStatus,
            ':mpPaymentId': mpPaymentId, ':updatedAt': Date.now(),
          },
        }));
        this.logger.error(JSON.stringify({
          event: 'BILLING_WEBHOOK_PAYMENT_AMOUNT_MISMATCH', requestId: payload.requestId,
          paymentId: mpPaymentId, orderId: externalRef, expectedCents, currentPriceCents, paidCents,
          paidCurrency: paidCurrency ?? null,
        }));
        this.operationalEventsService?.emit({
          event: 'BILLING_WEBHOOK_PAYMENT_AMOUNT_MISMATCH', level: 'error',
          message: `Payment ${mpPaymentId} does not match order ${externalRef}`,
          requestId: payload.requestId, userId: order.userId, critical: true,
        });
        return { received: true, credited: false };
      }

      const userId = order.userId;
      if (!userId) {
         this.logger.error(`Order ${externalRef} missing userId`);
         return { received: true, credited: false };
      }

      if (order.isMicroSaas) {
        if (!order.email || !order.resumeId) {
          this.logger.error(
            JSON.stringify({
              event: 'MICRO_SAAS_DELIVERY_MISSING_METADATA',
              paymentId: mpPaymentId,
              orderId: externalRef,
              resumeId: order.resumeId,
            }),
          );
          throw new BadRequestException('Micro SaaS order missing email or resumeId');
        }
      }

      if (!this.paymentMatchesOrder(order, paymentDataRaw.transaction_amount, paymentDataRaw.currency_id)) {
        this.logger.warn(`Payment amount or currency mismatch for order ${externalRef}`);
        return { received: true, credited: false };
      }

      // Marca como PROCESSING para evitar concorrência
      try {
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.transactionsTable,
            Key: { paymentId: externalRef },
            ConditionExpression: '#status IN (:pending, :priceStale, :expired, :requiresReview)',
            UpdateExpression: 'SET #status = :processing, mpPaymentId = :mpPaymentId, updatedAt = :updatedAt',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':pending': 'PENDING',
              ':priceStale': 'PRICE_STALE',
              ':expired': 'EXPIRED',
              ':requiresReview': 'PAYMENT_REQUIRES_REVIEW',
              ':processing': 'PROCESSING',
              ':mpPaymentId': mpPaymentId,
              ':updatedAt': Date.now(),
            },
          }),
        );
      } catch (_error) {
        this.trace('BILLING_WEBHOOK_CONCURRENT_UPDATE', {
          requestId: payload.requestId,
          paymentId: mpPaymentId,
          orderId: externalRef,
        });
        return { received: true, credited: false, duplicate: true };
      }

      // O pagamento foi validado e a ordem foi reservada atomically. Enviamos
      // esta confirmação antes de iniciar a geração, sem fazer a entrega
      // depender do SES: uma indisponibilidade de e-mail não pode deixar o
      // pagamento preso em PROCESSING.
      if (order.isMicroSaas) {
        await this.sendPaymentConfirmationWithRetry({
          to: order.email!,
          orderId: externalRef,
          amount: order.amount,
          currency: order.currency,
          lang: order.uiLanguage,
        });
      }

      if (order.isMicroSaas) {
        const servicesToDeliver = order.serviceIds?.length ? order.serviceIds : order.serviceId ? [order.serviceId] : [];
        if (servicesToDeliver.length > 0 && this.deliveryService) {
          try {
            await this.kitPreparationService?.ensureCandidateReady(order.resumeId!);
            const services: Array<{ status: string }> = [];
            for (const serviceId of servicesToDeliver) {
              services.push(await this.deliveryService.dispatchService({ orderId: externalRef, userId, email: order.email!, resumeId: order.resumeId!, serviceId }));
            }
            return { received: true, credited: services.every((service) => service.status === 'COMPLETED') };
          } catch (error: unknown) {
            await this.markTransactionStatus(externalRef, 'CREDIT_FAILED', {
              requestId: payload.requestId,
              error: this.serializeUnknownError(error),
            });
            throw error;
          }
        }
        return this.dispatchOfferDelivery({
          orderId: externalRef,
          mpPaymentId,
          userId,
          email: order.email!,
          resumeId: order.resumeId!,
          amount: order.amount!,
          requestId: payload.requestId,
          templateId: await this.resolveDeliveryTemplateId(
            order.resumeId!,
            order.templateId,
          ),
          offerId: order.offerId ?? DEFAULT_OFFER_ID,
          deliverables: order.deliverables,
        });
      } else {
        this.logger.warn(`Order ${externalRef} is not a Micro-SaaS order, ignoring top-up`);
        return { received: true, credited: false };
      }

    }

    this.logger.warn(JSON.stringify({
      event: 'BILLING_WEBHOOK_UNSUPPORTED_EXTERNAL_REFERENCE',
      paymentId: mpPaymentId,
      externalReference: externalRef,
    }));
    return { received: true, credited: false };
  }

  public async enqueueWebhookNotification(payload: {
    type: string;
    data: { id: string };
    requestId?: string;
  }): Promise<void> {
    if (!payload.data?.id) return;

    const eventFingerprint = crypto
      .createHash('sha256')
      .update(`${payload.type}:${payload.data.id}:${payload.requestId ?? Date.now()}`)
      .digest('hex');
    const inboxId = `webhook_${eventFingerprint}`;
    try {
      await this.dynamoClient.send(new PutCommand({
        TableName: this.webhookInboxTable,
        Item: {
          paymentId: inboxId,
          recordType: 'BILLING_WEBHOOK',
          webhookType: payload.type,
          webhookPaymentId: payload.data.id,
          requestId: payload.requestId ?? null,
          status: 'PENDING',
          attempts: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        ConditionExpression: 'attribute_not_exists(paymentId)',
      }));
    } catch (error: unknown) {
      if (!this.isConditionalCheckFailure(error)) throw error;
    }
  }

  @Cron('*/1 * * * *')
  async processPendingWebhookNotifications(): Promise<number> {
    const cutoff = Date.now() - 5 * 60 * 1000;
    const queryByStatus = (status: string, stale = false) =>
      this.dynamoClient.send(new QueryCommand({
        TableName: this.webhookInboxTable,
        IndexName: 'StatusIndex',
        KeyConditionExpression: stale
          ? '#status = :status AND updatedAt < :cutoff'
          : '#status = :status',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: stale
          ? { ':status': status, ':cutoff': cutoff }
          : { ':status': status },
        Limit: 10,
      }));
    const [pending, failed, processing] = await Promise.all([
      queryByStatus('PENDING'),
      queryByStatus('FAILED'),
      queryByStatus('PROCESSING', true),
    ]);
    const items = [
      ...(pending.Items ?? []),
      ...(failed.Items ?? []),
      ...(processing.Items ?? []),
    ] as Array<Record<string, unknown>>;

    let processed = 0;
    for (const item of items) {
      const inboxId = typeof item.paymentId === 'string' ? item.paymentId : undefined;
      const webhookType = typeof item.webhookType === 'string' ? item.webhookType : undefined;
      const webhookPaymentId = typeof item.webhookPaymentId === 'string' ? item.webhookPaymentId : undefined;
      if (!inboxId || !webhookType || !webhookPaymentId) continue;

      try {
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.webhookInboxTable,
          Key: { paymentId: inboxId },
          ConditionExpression: '#status IN (:pending, :failed) OR (#status = :processing AND updatedAt < :cutoff)',
          UpdateExpression: 'SET #status = :processing, attempts = if_not_exists(attempts, :zero) + :one, updatedAt = :updatedAt',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':pending': 'PENDING',
            ':failed': 'FAILED',
            ':processing': 'PROCESSING',
            ':cutoff': Date.now() - 5 * 60 * 1000,
            ':zero': 0,
            ':one': 1,
            ':updatedAt': Date.now(),
          },
        }));
      } catch (error: unknown) {
        if (this.isConditionalCheckFailure(error)) continue;
        throw error;
      }

      try {
        await this.handleWebhookNotification({
          type: webhookType,
          data: { id: webhookPaymentId },
          requestId: typeof item.requestId === 'string' ? item.requestId : undefined,
        });
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.webhookInboxTable,
          Key: { paymentId: inboxId },
          UpdateExpression: 'SET #status = :completed, updatedAt = :updatedAt',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':completed': 'COMPLETED', ':updatedAt': Date.now() },
        }));
        processed += 1;
      } catch (error: unknown) {
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.webhookInboxTable,
          Key: { paymentId: inboxId },
          UpdateExpression: 'SET #status = :failed, #error = :error, updatedAt = :updatedAt',
          ExpressionAttributeNames: { '#status': 'status', '#error': 'error' },
          ExpressionAttributeValues: {
            ':failed': 'FAILED',
            ':error': this.serializeUnknownError(error),
            ':updatedAt': Date.now(),
          },
        }));
      }
    }
    return processed;
  }

  public dispatchOfferDelivery(
    input: Parameters<BillingService['deliverMicroSaasProduct']>[0],
  ): Promise<{ received: true; credited: boolean }> {
    const offerId = input.offerId ?? DEFAULT_OFFER_ID;
    if (offerId === 'career_kit') {
      throw new BadRequestException('Delivery handler is not enabled for career_kit');
    }
    return this.deliverMicroSaasProduct(input);
  }

  public async deliverMicroSaasProduct(input: {
    orderId: string;
    mpPaymentId: string;
    userId: string;
    email: string;
    resumeId: string;
    templateId: ResumeTemplateId;
    offerId?: OfferId;
    deliverables?: OfferDeliverable[];
    amount?: number | null;
    requestId?: string;
  }): Promise<{ received: true; credited: boolean }> {
    const {
      orderId,
      mpPaymentId,
      userId,
      email,
      resumeId,
      templateId,
      amount,
      requestId,
      offerId = DEFAULT_OFFER_ID,
    } = input;
    const resolvedDeliverables = legacyDeliverables(input.deliverables);
    if (offerId === 'career_kit') {
      throw new BadRequestException('Delivery handler is not enabled for career_kit');
    }
    const shouldGeneratePdf = resolvedDeliverables.includes('PDF');
    const shouldGenerateDocx = resolvedDeliverables.includes('DOCX');
    const shouldGenerateAts = resolvedDeliverables.includes('ATS_REPORT');

    const orderResult = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.transactionsTable,
        Key: { paymentId: orderId },
      }),
    );
    const order = orderResult.Item;
    const isPdfOnly = offerId === 'resume_pdf' || offerId === 'PDF_ONLY';
    const isComplete = offerId === 'resume_complete' || offerId === 'COMPLETE';

    try {
      // Esta etapa precisa estar dentro do try. Antes, uma falha na geração
      // do draft escapava antes do catch e deixava a ordem eternamente em
      // PROCESSING, impedindo o polling e novas tentativas.
      if (isPdfOnly || isComplete) {
        await this.capturePostHogEvent('generation_started_after_payment', userId, {
          orderId,
          resumeId,
          offerCode: isPdfOnly ? 'PDF_ONLY' : 'COMPLETE',
        });
        await this.kitPreparationService?.ensureCandidateReady(resumeId);
      }

      // Gera o PDF
      if (shouldGeneratePdf) {
        await this.pdfRendererService.generateFromResume(
          resumeId,
          userId,
          templateId,
        );
      }

      // Gera o DOCX somente quando faz parte do snapshot da oferta.
      let docxDownloadUrl: string | undefined;
      if (shouldGenerateDocx) try {
        await this.docxGeneratorService.generateFromResume(
          resumeId,
          userId,
          templateId,
        );
        const generated = await this.candidateService.getResume(resumeId);
        if (generated.docxKey) docxDownloadUrl = await this.s3Service.getPresignedDownloadUrl(generated.docxKey, 604800);
      } catch (docxErr) {
        this.logger.error(`Falha ao gerar ou assinar download do DOCX (resumeId=${resumeId}): ${docxErr instanceof Error ? docxErr.message : docxErr}`);
      }
      
      // Pega URL de download assinada (7 dias)
      const resume = await this.candidateService.getResume(resumeId);
      const resumeDownloadUrl = shouldGeneratePdf && resume.pdfKey
        ? await this.s3Service.getPresignedDownloadUrl(resume.pdfKey, 604800)
        : undefined;

      // Busca dados do currículo
      const lang = order?.uiLanguage;

      // Busca o relatório ATS (se houver)
      let atsReport: AtsReport | undefined;
      if (shouldGenerateAts) try {
        const analysis = (await this.kitRepository?.getKitsByResume(resumeId))?.find((kit) => kit.status === 'COMPLETED')?.materials?.COMPATIBILITY_REPORT;
        if (analysis?.status === 'COMPLETED' && analysis.s3Key) {
          atsReport = { alignmentScore: 0, strengths: [], attentionPoints: [], improvements: [], recommendations: [] };
        }
      } catch (analysisErr) {
        this.logger.error(`Falha ao carregar relatorio ATS para o e-mail (resumeId=${resumeId}): ${analysisErr instanceof Error ? analysisErr.message : analysisErr}`);
      }

      // Envia E-mail
      await this.mailService.sendMicroSaasDeliveryEmail({
        to: email,
        resumeDownloadUrl: resumeDownloadUrl!,
        docxDownloadUrl,
        jobDescription: resume.jobDescription ?? undefined,
        atsReport,
        lang,
        offerId,
      });

      await this.markTransactionStatus(orderId, 'APPROVED_CREDITED', {
        requestId,
      });

      // Disparar payment_approved no backend para o PostHog
      try {
        if (!order) {
          throw new Error('order is undefined');
        }
        const distinctId = userId; // anon_{email}
        const attribution = order.attribution;
        const firstTouchSource = attribution?.firstTouch?.utm_source || attribution?.firstTouch?.trafficType || 'direct';
        const lastTouchSource = attribution?.lastTouch?.utm_source || attribution?.lastTouch?.trafficType || firstTouchSource;

        await this.capturePostHogEvent('payment_approved', distinctId, {
          orderId,
          resumeId,
          amount: amount ?? order.amount ?? null,
          email: email,
          environment: process.env.NODE_ENV || 'development',
          sessionId: attribution?.sessionId ?? null,
          firstTouchSource,
          lastTouchSource,
          utm_source: attribution?.lastTouch?.utm_source ?? null,
          utm_medium: attribution?.lastTouch?.utm_medium ?? null,
          utm_campaign: attribution?.lastTouch?.utm_campaign ?? null,
          utm_content: attribution?.lastTouch?.utm_content ?? null,
          utm_term: attribution?.lastTouch?.utm_term ?? null,
        });
      } catch (posthogErr) {
        this.logger.error(`Failed to send payment_approved to PostHog: ${posthogErr instanceof Error ? posthogErr.message : posthogErr}`);
      }



      // Distingue cupom admin de pagamento real para manter métricas de conversão limpas
      if (mpPaymentId.startsWith('coupon_')) {
        this.monitoringService?.trackCouponDelivery();
      } else {
        this.monitoringService?.trackPaymentApproved(this.amountToCents(amount));
      }
      this.monitoringService?.trackPaymentConfirmed(orderId, userId, order?.serviceId ?? order?.planId, amount ?? undefined);



      this.logger.log(
        JSON.stringify({
          event: 'MICRO_SAAS_DELIVERY_SUCCESS',
          paymentId: mpPaymentId,
          orderId,
          resumeId,
          templateId,
        }),
      );
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'MICRO_SAAS_DELIVERY_ERROR',
          paymentId: mpPaymentId,
          orderId,
          resumeId,
          error: this.serializeUnknownError(error),
        }),
      );
      await this.markTransactionStatus(orderId, 'CREDIT_FAILED', {
        requestId,
        error: this.serializeUnknownError(error),
      });
      throw new InternalServerErrorException('Failed to deliver Micro SaaS product');
    }

    return { received: true, credited: true };
  }

  // Métodos legados de pacotes e créditos removidos

  public async tryCreateTransactionRecord(input: {
    paymentId: string;
    userId: string;
    credits: number;
    packageId?: string;
    packageTitle?: string;
    requestId?: string;
    status: 'PENDING' | 'PROCESSING' | 'APPROVED_CREDITED' | 'CREDIT_FAILED';
    resumeId?: string;
    isMicroSaas?: boolean;
    email?: string;
    amount?: number;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    firstTouch?: AttributionTouch;
    lastTouch?: AttributionTouch;
    landingPage?: string;
    referrer?: string;
    attribution?: AttributionSnapshot;
    templateId?: ResumeTemplateId;
    uiLanguage?: string;
    provider?: string;
    offerId?: OfferId;
    offerTitle?: string;
    deliverables?: OfferDeliverable[];
    catalogVersion?: number;
    currency?: OfferCurrency;
    checkoutExpiresAt?: number;
    preferenceId?: string;
    serviceId?: ServiceProductId;
    serviceIds?: ServiceProductId[];
    upgradeFromPlanId?: PlanId;
  }): Promise<boolean> {
    try {
      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.transactionsTable,
          Item: {
            paymentId: input.paymentId,
            provider: input.provider || 'mercado_pago',
            userId: input.userId,
            credits: input.credits,
            packageId: input.packageId ?? null,
            packageTitle: input.packageTitle ?? null,
            status: input.status,
            requestId: input.requestId,
            resumeId: input.resumeId ?? null,
            isMicroSaas: input.isMicroSaas ?? false,
            email: input.email ?? null,
            amount: input.amount ?? null,
            utmSource: input.utmSource ?? null,
            utmMedium: input.utmMedium ?? null,
            utmCampaign: input.utmCampaign ?? null,
            utmContent: input.utmContent ?? null,
            firstTouch: input.firstTouch ?? null,
            lastTouch: input.lastTouch ?? null,
            landingPage: input.landingPage ?? null,
            referrer: input.referrer ?? null,
            attribution: input.attribution ?? null,
            templateId: input.templateId ?? null,
            uiLanguage: input.uiLanguage ?? null,
            offerId: input.offerId ?? null,
            offerTitle: input.offerTitle ?? null,
            deliverables: input.deliverables ?? null,
            catalogVersion: input.catalogVersion ?? null,
            currency: input.currency ?? null,
            checkoutExpiresAt: input.checkoutExpiresAt ?? null,
            preferenceId: input.preferenceId ?? null,
            ...(input.serviceId ? { serviceId: input.serviceId } : {}),
            ...(input.serviceIds?.length ? { serviceIds: input.serviceIds } : {}),
            ...(input.upgradeFromPlanId ? { upgradeFromPlanId: input.upgradeFromPlanId } : {}),
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
          ConditionExpression: 'attribute_not_exists(paymentId)',
        }),
      );
      return true;
    } catch (error: unknown) {
      if (
        error instanceof ConditionalCheckFailedException ||
        (typeof error === 'object' &&
          error !== null &&
          'name' in error &&
          (error as { name: string }).name === 'ConditionalCheckFailedException')
      ) {
        this.logger.log(
          JSON.stringify({
            event: 'BILLING_DUPLICATE_WEBHOOK',
            paymentId: input.paymentId,
            requestId: input.requestId,
          }),
        );
        return false;
      }
      throw error;
    }
  }

  // Atomic credits application removed

  async regenerateApprovedOrderFiles(paymentId: string): Promise<{
    status: string;
    downloadUrl?: string;
    docxUrl?: string;
    productStatus?: string;
    isMicroSaas?: boolean;
    offerCode?: string;
    amount?: number;
    currency?: string;
    includedArtifacts?: string[];
    reportUnlocked?: boolean;
    resumeId?: string;
    previewData?: Record<string, unknown>;
    jobDescription?: string;
    targetLanguage?: 'pt' | 'en' | 'es';
  }> {
    const result = await this.dynamoClient.send(new GetCommand({
      TableName: this.transactionsTable,
      Key: { paymentId },
    }));
    const order = result.Item as TransactionRecord | undefined;

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const deliverables = legacyDeliverables(order.deliverables);
    if (
      !order.isMicroSaas ||
      order.status !== 'APPROVED_CREDITED' ||
      !order.userId ||
      !order.resumeId ||
      !deliverables.includes('PDF') ||
      !deliverables.includes('DOCX')
    ) {
      throw new ForbiddenException('Order does not allow file regeneration');
    }

    const templateId = await this.resolveDeliveryTemplateId(order.resumeId, undefined);
    await this.pdfRendererService.generateFromResume(
      order.resumeId,
      order.userId,
      templateId,
    );
    await this.docxGeneratorService.generateFromResume(
      order.resumeId,
      order.userId,
      templateId,
    );

    return this.getTransactionStatus(paymentId);
  }

  private async getTransactionRecord(
    paymentId: string,
  ): Promise<TransactionRecord | undefined> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
      }),
    );

    return result.Item as TransactionRecord | undefined;
  }

  private isMercadoPagoOrder(order: TransactionRecord): boolean {
    return !order.provider || order.provider.toLowerCase().includes('mercado');
  }

  private async resolveOrderState(
    order: TransactionRecord,
    options: {
      retryOnConflict: boolean;
      expireNonMercadoPago: boolean;
    },
  ): Promise<{ order: TransactionRecord; status: string }> {
    let status = order.status || 'PENDING';

    if (this.isMercadoPagoOrder(order) && status === 'PENDING') {
      const now = Date.now();
      const isExpired =
        typeof order.checkoutExpiresAt !== 'number' ||
        order.checkoutExpiresAt <= now;
      let hasCurrentPrice = false;

      try {
        hasCurrentPrice =
          this.amountToCents(order.amount) ===
          this.getCurrentOrderPriceCents(order);
      } catch {
        hasCurrentPrice = false;
      }

      if (isExpired || !hasCurrentPrice) {
        const invalidStatus = isExpired ? 'EXPIRED' : 'PRICE_STALE';

        try {
          await this.dynamoClient.send(
            new UpdateCommand({
              TableName: this.transactionsTable,
              Key: { paymentId: order.paymentId },
              ConditionExpression: '#status = :pending',
              UpdateExpression:
                'SET #status = :invalidStatus, updatedAt = :updatedAt REMOVE paymentUrl',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: {
                ':pending': 'PENDING',
                ':invalidStatus': invalidStatus,
                ':updatedAt': now,
              },
            }),
          );
        } catch (error: unknown) {
          if (!this.isConditionalCheckFailure(error)) {
            throw error;
          }

          if (options.retryOnConflict) {
            const refetchedOrder = await this.getTransactionRecord(order.paymentId);
            if (refetchedOrder) {
              return this.resolveOrderState(refetchedOrder, {
                ...options,
                retryOnConflict: false,
              });
            }
          }
        }

        if (status === 'PENDING') {
          status = invalidStatus;
        }
      }
    } else if (
      options.expireNonMercadoPago &&
      !this.isMercadoPagoOrder(order) &&
      status === 'PENDING' &&
      order.checkoutExpiresAt &&
      order.checkoutExpiresAt <= Date.now()
    ) {
      status = 'EXPIRED';
    }

    return { order, status };
  }

  private resolveKitProductStatus(
    order: TransactionRecord,
    status: string,
    fallbackToFailed: boolean,
  ): string | undefined {
    if (!order.isMicroSaas || !(order.serviceId ?? order.planId)) {
      return undefined;
    }

    if (status === 'APPROVED_CREDITED') {
      return 'READY';
    }
    if (status === 'PROCESSING') {
      return 'GENERATING';
    }
    if (status === 'DELIVERY_FAILED' || status === 'CREDIT_FAILED') {
      return 'FAILED';
    }

    return fallbackToFailed ? 'FAILED' : undefined;
  }

  async getTransactionStatus(paymentId: string, retryOnConflict = true): Promise<{
    status: string; 
    downloadUrl?: string; 
    docxUrl?: string;
    productStatus?: string;
    paymentUrl?: string;
    analysis?: Record<string, unknown>;
    resumeId?: string;
    previewData?: Record<string, unknown>;
    jobDescription?: string;
    targetLanguage?: 'pt' | 'en' | 'es';
    offerCode?: string;
    offerLabel?: string;
    amount?: number;
    currency?: string;
    includedArtifacts?: string[];
    reportUnlocked?: boolean;
  }> {
    const order = await this.getTransactionRecord(paymentId);

    if (!order) {
      return { status: 'NOT_FOUND' };
    }

    const resolvedState = await this.resolveOrderState(order, {
      retryOnConflict,
      expireNonMercadoPago: false,
    });
    const resolvedOrder = resolvedState.order;
    let status = resolvedState.status;
    let offerCode = resolvedOrder.offerId ?? 'COMPLETE';
    if (offerCode === 'resume_complete') offerCode = 'COMPLETE';
    if (offerCode === 'resume_pdf') offerCode = 'PDF_ONLY';
    if (offerCode === 'career_kit') offerCode = 'PRO_INTERVIEW';

    const deliverables = legacyDeliverables(resolvedOrder.deliverables);

    const response: {
      status: string;
      isMicroSaas: boolean;
      downloadUrl?: string;
      docxUrl?: string;
      productStatus?: string;
      paymentUrl?: string;
      analysis?: Record<string, unknown>;
      resumeId?: string;
      previewData?: Record<string, unknown>;
      jobDescription?: string;
      targetLanguage?: 'pt' | 'en' | 'es';
      offerCode?: string;
      offerLabel?: string;
      amount?: number;
      currency?: string;
      includedArtifacts?: string[];
      reportUnlocked?: boolean;
    } = {
      status,
      isMicroSaas: !!resolvedOrder.isMicroSaas,
      offerCode,
      offerLabel: resolvedOrder.offerTitle ?? (offerCode === 'PDF_ONLY' ? 'Currículo Otimizado (PDF)' : 'Currículo Otimizado (PDF + DOCX + Relatório ATS)'),
      amount: resolvedOrder.amount ?? (offerCode === 'PDF_ONLY' ? 9.90 : 19.00),
      currency: resolvedOrder.currency ?? 'BRL',
      includedArtifacts: deliverables.map((d) => d.toLowerCase()),
      reportUnlocked: deliverables.includes('ATS_REPORT'),
    };

    // Retorna o link de pagamento se o pedido está pendente ou falhou (para nova tentativa)
    const isMercadoPago = this.isMercadoPagoOrder(resolvedOrder);
    if (status === 'PENDING' && isMercadoPago && resolvedOrder.paymentUrl) {
      response.paymentUrl = resolvedOrder.paymentUrl;
    } else if (
      !isMercadoPago &&
      resolvedOrder.status === 'PENDING' &&
      resolvedOrder.paymentUrl &&
      (!resolvedOrder.checkoutExpiresAt || resolvedOrder.checkoutExpiresAt > Date.now())
    ) {
      response.paymentUrl = resolvedOrder.paymentUrl;
    } else if (
      (resolvedOrder.status === 'CREDIT_FAILED' || resolvedOrder.status === 'failure') &&
      resolvedOrder.paymentUrl &&
      (!resolvedOrder.checkoutExpiresAt || resolvedOrder.checkoutExpiresAt > Date.now())
    ) {
      response.paymentUrl = resolvedOrder.paymentUrl;
    }

    if (resolvedOrder.status === 'PENDING' && resolvedOrder.offerId) {
      try {
        resolveOfferSnapshot(resolvedOrder.offerId, resolvedOrder.currency ?? 'BRL');
      } catch {
        await this.markPriceStale(resolvedOrder.paymentId);
        status = 'PRICE_STALE';
        response.status = status;
        delete response.paymentUrl;
      }
    }

    response.productStatus = this.resolveKitProductStatus(resolvedOrder, status, true);
    if (!response.productStatus && resolvedOrder.isMicroSaas && status === 'APPROVED_CREDITED') {
      const deliverables = legacyDeliverables(resolvedOrder.deliverables);
      try {
        if (!deliverables.includes('PDF')) throw new Error('PDF not included');
        const snapshot = await this.candidateService.getResume(resolvedOrder.resumeId!);
        if (!snapshot.pdfKey) throw new Error('PDF is not ready');
        response.downloadUrl = await this.s3Service.getPresignedDownloadUrl(snapshot.pdfKey, 604800);
        response.productStatus = 'READY';

        if (deliverables.includes('DOCX')) try {
          const docxSnapshot = await this.candidateService.getResume(resolvedOrder.resumeId!);
          if (docxSnapshot.docxKey) response.docxUrl = await this.s3Service.getPresignedDownloadUrl(docxSnapshot.docxKey, 604800);
        } catch (_docxError) {
          // Ignore DOCX error if PDF is ready
        }

        // Inclui o relatório ATS completo na resposta (o usuário já pagou, sem paywall)
        if (deliverables.includes('ATS_REPORT')) try {
          response.analysis = { alignmentScore: 0, strengths: [], attentionPoints: [], improvements: [], recommendations: [] };
        } catch (analysisErr) {
          this.logger.warn(
            `Falha ao carregar relatório ATS para a página de pedido (resumeId=${resolvedOrder.resumeId}): ${analysisErr instanceof Error ? analysisErr.message : analysisErr}`,
          );
        }

        if (deliverables.includes('DOCX') && resolvedOrder.resumeId) try {
          const editableResume = await this.candidateService.getResume(resolvedOrder.resumeId);

          response.resumeId = editableResume.id;
          response.previewData = editableResume.data;
          response.jobDescription = editableResume.jobDescription ?? undefined;
          response.targetLanguage = editableResume.targetLanguage;
        } catch (editableResumeErr) {
          this.logger.warn(
            `Falha ao carregar editor completo para a página de pedido (resumeId=${resolvedOrder.resumeId}): ${editableResumeErr instanceof Error ? editableResumeErr.message : editableResumeErr}`,
          );
        }
      } catch (_error) {
        response.productStatus = 'GENERATING';
      }
    }

    return response;
  }

  async getTransactionProgress(
    paymentId: string,
  ): Promise<{
    status: string;
    productStatus?: string;
  }> {
    const order = await this.getTransactionRecord(paymentId);

    if (!order) {
      return { status: 'NOT_FOUND' };
    }

    if (!order.resumeId) {
      throw new ForbiddenException('Order not associated with a resume');
    }

    const resolvedState = await this.resolveOrderState(order, {
      retryOnConflict: true,
      expireNonMercadoPago: true,
    });
    const resolvedOrder = resolvedState.order;
    const status = resolvedState.status;

    let productStatus = this.resolveKitProductStatus(resolvedOrder, status, false);
    if (!productStatus && resolvedOrder.isMicroSaas && status === 'APPROVED_CREDITED') {
      const deliverables = legacyDeliverables(resolvedOrder.deliverables);
      try {
        if (!deliverables.includes('PDF')) {
          productStatus = 'READY'; // If PDF is not even required, it's immediately ready
        } else {
          const snapshot = await this.candidateService.getResume(resolvedOrder.resumeId!);
          if (!snapshot.pdfKey) throw new Error('PDF is not ready');
          productStatus = 'READY';
        }
      } catch (_error) {
        productStatus = 'GENERATING';
      }
    }

    return {
      status,
      productStatus,
    };
  }

  private async capturePostHogEvent(
    event: string,
    distinctId: string,
    properties: Record<string, any>,
  ): Promise<void> {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY || process.env.POSTHOG_API_KEY;
    if (!key) {
      this.logger.warn(`PostHog capture skipped: missing API key.`);
      return;
    }
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';
    try {
      const response = await fetch(`${host}/capture/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: key,
          event,
          properties: {
            distinct_id: distinctId,
            ...properties,
          },
          timestamp: new Date().toISOString(),
        }),
      });
      if (!response.ok) {
        const errText = await response.text();
        this.logger.error(`PostHog Capture API failed: ${response.status} - ${errText}`);
      }
    } catch (err) {
      this.logger.error(`Failed to capture PostHog event server-side`, err);
    }
  }

  private async markTransactionStatus(
    paymentId: string,
    status: 'APPROVED_CREDITED' | 'CREDIT_FAILED',
    metadata?: { requestId?: string; error?: string; newCredits?: number },
  ): Promise<void> {
    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
        UpdateExpression:
          'SET #status = :status, updatedAt = :updatedAt, #error = :error, requestId = :requestId, newCredits = :newCredits',
        ExpressionAttributeNames: {
          '#status': 'status',
          '#error': 'error',
        },
        ExpressionAttributeValues: {
          ':status': status,
          ':updatedAt': Date.now(),
          ':error': metadata?.error ?? null,
          ':requestId': metadata?.requestId ?? null,
          ':newCredits':
            typeof metadata?.newCredits === 'number' ? metadata.newCredits : null,
        },
      }),
    );
  }

  private async sendPaymentConfirmationWithRetry(input: {
    to: string;
    orderId: string;
    amount?: number;
    currency?: string;
    lang?: string;
  }): Promise<void> {
    const orderPageUrl = `${(process.env.FRONTEND_URL ?? 'https://applin.com.br').replace(/\/+$/, '')}/`;
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await this.mailService.sendPaymentConfirmationEmail({
          to: input.to,
          orderId: input.orderId,
          orderPageUrl,
          amount: input.amount,
          currency: input.currency,
          lang: input.lang,
        });
        this.logger.log(JSON.stringify({
          event: 'BILLING_PAYMENT_CONFIRMATION_EMAIL_SENT',
          orderId: input.orderId,
          attempt: attempt + 1,
        }));
        return;
      } catch (error: unknown) {
        lastError = error;
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
    }
    this.logger.error(JSON.stringify({
      event: 'BILLING_PAYMENT_CONFIRMATION_EMAIL_FAILED',
      orderId: input.orderId,
      error: this.serializeUnknownError(lastError),
    }));
  }

  private serializeUnknownError(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (typeof error === 'object' && error !== null) {
      try {
        return JSON.stringify(error);
      } catch {
        return '[unserializable_object_error]';
      }
    }
    return String(error);
  }

  private parseTemplateId(value: unknown): ResumeTemplateId | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }

    const normalized = value.trim().toLowerCase();
    if (!normalized) {
      return undefined;
    }

    if (
      normalized === 'minimalist-free' ||
      (SUPPORTED_RESUME_TEMPLATE_IDS as readonly string[]).includes(normalized)
    ) {
      return resolveResumeTemplateId(normalized, 'harvard');
    }

    return undefined;
  }

  public async resolveDeliveryTemplateId(
    resumeId: string | undefined,
    snapshotTemplateId: unknown,
  ): Promise<ResumeTemplateId> {
    const templateFromSnapshot = this.parseTemplateId(snapshotTemplateId);
    if (templateFromSnapshot) {
      return templateFromSnapshot;
    }

    if (resumeId) {
      const resume = await this.candidateService.getResume(resumeId);
      const templateFromResume = this.parseTemplateId(
        (resume.data as Record<string, unknown> | undefined)?.template_key,
      );
      if (templateFromResume) {
        if (snapshotTemplateId != null) {
          this.logger.warn(
            `Snapshot template invalid for resume ${resumeId}; using persisted template ${templateFromResume}.`,
          );
        }
        return templateFromResume;
      }
    }

    if (resumeId) {
      this.logger.warn(
        `Template missing for resume ${resumeId}; defaulting delivery to harvard.`,
      );
    }
    return 'harvard';
  }

  private trace(event: string, data: Record<string, unknown>): void {
    const payload: Record<string, unknown> = {
      event,
      timestamp: new Date().toISOString(),
    };

    const requestId = this.pickTraceString(data.requestId);
    const userId = this.pickTraceString(data.userId);
    const paymentId = this.pickTraceString(data.paymentId);
    const resumeId = this.pickTraceString(data.resumeId);

    if (requestId) {
      payload.requestId = requestId;
    }
    if (userId) {
      payload.userId = userId;
    }
    if (paymentId) {
      payload.paymentId = paymentId;
    }
    if (resumeId) {
      payload.resumeId = resumeId;
    }

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || key in payload || this.isSensitiveTraceKey(key)) {
        continue;
      }
      payload[key] = value;
    }

    try {
      this.logger.log(JSON.stringify(payload));
      const operationalEvent = this.toOperationalEvent(event, data);
      if (operationalEvent) {
        this.operationalEventsService?.emit(operationalEvent);
      }
    } catch (error: unknown) {
      this.logger.warn(
        JSON.stringify({
          event: 'BILLING_TRACE_SERIALIZE_FAILED',
          timestamp: new Date().toISOString(),
          originalEvent: event,
          reason: this.serializeUnknownError(error),
        }),
      );
    }
  }

  private isSensitiveTraceKey(key: string): boolean {
    return new Set([
      'email', 'paymentUrl', 'couponCode', 'rawBody',
      'signature', 'xSignature',
    ]).has(key);
  }

  private pickTraceString(value: unknown): string | undefined {
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }

  private toOperationalEvent(
    event: string,
    data: Record<string, unknown>,
  ):
    | {
        event: string;
        level: 'info' | 'warn' | 'error';
        message: string;
        requestId?: string;
        userId?: string;
        statusCode?: number;
        critical?: boolean;
      }
    | null {
    const noisyEvents = [
      'BILLING_WEBHOOK_RECEIVED',
      'BILLING_WEBHOOK_IGNORED_NON_PAYMENT',
      'BILLING_WEBHOOK_PAYMENT_FETCH_SUCCESS',
      'BILLING_WEBHOOK_PAYMENT_NOT_APPROVED',
      'BILLING_WEBHOOK_ALREADY_PROCESSED',
      'CHECKOUT_PREFERENCE_START_MICRO_SAAS',
    ];

    if (
      (!event.startsWith('BILLING_WEBHOOK_') && !event.startsWith('CHECKOUT_PREFERENCE_')) ||
      noisyEvents.includes(event)
    ) {
      return null;
    }

    const level = this.resolveOperationalLevel(event);
    const statusCode =
      typeof data.statusCode === 'number' && Number.isInteger(data.statusCode)
        ? data.statusCode
        : undefined;
    const reason =
      typeof data.reason === 'string'
        ? data.reason
        : typeof data.paymentStatus === 'string'
          ? data.paymentStatus
          : null;

    return {
      event,
      level,
      message: reason ? `Billing event ${event}: ${reason}` : `Billing event ${event}`,
      requestId: this.pickTraceString(data.requestId),
      userId: this.pickTraceString(data.userId),
      statusCode,
      critical: level !== 'info',
    };
  }

  private resolveOperationalLevel(event: string): 'info' | 'warn' | 'error' {
    if (
      event.includes('FAILED') ||
      event.includes('ERROR') ||
      event.includes('CREDIT_FAILED')
    ) {
      return 'error';
    }

    if (
      event.includes('INVALID') ||
      event.includes('IGNORED') ||
      event.includes('NOT_FOUND') ||
      event.includes('NOT_APPROVED') ||
      event.includes('MISSING')
    ) {
      return 'warn';
    }

    return 'info';
  }

  // buildTopUpCreditsExpiryDate removed

  @Cron(CronExpression.EVERY_HOUR)
  async sanitizePendingMercadoPagoTransactions(): Promise<number> {
    let exclusiveStartKey: Record<string, unknown> | undefined;
    let sanitizedCount = 0;
    do {
      const result = await this.dynamoClient.send(new ScanCommand({
        TableName: this.transactionsTable,
        FilterExpression: '#status = :pending',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':pending': 'PENDING' },
        ExclusiveStartKey: exclusiveStartKey,
      }));
      for (const order of (result.Items ?? []) as TransactionRecord[]) {
        const currentPriceCents = this.getCurrentOrderPriceCents(order);
        if (!order.isMicroSaas ||
            this.amountToCents(order.amount) === currentPriceCents) continue;
        try {
          await this.dynamoClient.send(new UpdateCommand({
            TableName: this.transactionsTable, Key: { paymentId: order.paymentId },
            ConditionExpression: '#status = :pending',
            UpdateExpression: 'SET #status = :stale, updatedAt = :updatedAt REMOVE paymentUrl',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':pending': 'PENDING', ':stale': 'PRICE_STALE', ':updatedAt': Date.now() },
          }));
          sanitizedCount += 1;
        } catch (error: unknown) {
          if (!this.isConditionalCheckFailure(error)) throw error;
        }
      }
      exclusiveStartKey = result.LastEvaluatedKey;
    } while (exclusiveStartKey);
    if (sanitizedCount > 0) this.logger.warn(JSON.stringify({ event: 'MERCADO_PAGO_PENDING_PRICE_SANITIZED', sanitizedCount }));
    return sanitizedCount;
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    return error instanceof ConditionalCheckFailedException ||
      (typeof error === 'object' && error !== null && 'name' in error &&
        (error as { name: string }).name === 'ConditionalCheckFailedException');
  }
}
