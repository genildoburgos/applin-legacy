import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  ScanCommand,
  DeleteCommand,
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
import { ResumesService } from '../resumes/resumes.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';
import { AnalysisService } from '../resumes/analysis.service';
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
import { resolvePlanById, type PlanId } from '../kits/catalog/plan.catalog';
import { DeliveryService } from '../kits/delivery.service';
import { KitRepository } from '../kits/kit.repository';
interface AtsReport {
  alignmentScore: number;
  strengths: string[];
  attentionPoints: string[];
  improvements: { title: string; description: string }[];
  recommendations: string[];
}

interface PaymentMetadata {
  credits?: unknown;
  packageId?: unknown;
  package_id?: unknown;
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

interface PaymentItem {
  id?: unknown;
}

interface PaymentAdditionalInfo {
  items?: PaymentItem[];
}

interface PaymentResult {
  id?: string | number;
  status?: string;
  external_reference?: string;
  metadata?: PaymentMetadata;
  additional_info?: PaymentAdditionalInfo;
  transaction_amount?: number;
  currency_id?: string;
}

interface CheckoutReturnUrls {
  success: string;
  failure: string;
  pending: string;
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
  publicEditToken?: string;
  planId?: PlanId;
  kitId?: string;
  paymentConfirmationSentAt?: number;
  upgradeFromPlanId?: PlanId;
}

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly transactionsTable =
    process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly mpClient: MercadoPagoConfig;

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly mailService: MailService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly resumesService: ResumesService,
    private readonly docxGeneratorService: DocxGeneratorService,
    private readonly analysisService: AnalysisService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
    @Optional()
    private readonly monitoringService?: MonitoringService,
    @Optional() private readonly deliveryService?: DeliveryService,
    @Optional() private readonly kitRepository?: KitRepository,
  ) {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!accessToken) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_ACCESS_TOKEN is not configured',
      );
    }
    this.mpClient = new MercadoPagoConfig({ accessToken });
  }

  public getMicroSaasPrice(): number {
    return resolveOfferSnapshot(DEFAULT_OFFER_ID, 'BRL').amount;
  }

  public calculateUpgradePrice(currentPlanId: PlanId, targetPlanId: PlanId): number {
    const difference = resolvePlanById(targetPlanId).priceInCents - resolvePlanById(currentPlanId).priceInCents;
    if (difference <= 0) throw new BadRequestException('Target plan must be higher than current plan');
    return difference;
  }

  private amountToCents(amount: number | null | undefined): number {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      return 0;
    }
    return Math.round(amount * 100);
  }

  private getCurrentOrderPriceCents(order: Pick<TransactionRecord, 'planId' | 'upgradeFromPlanId' | 'offerId'>): number {
    if (order.planId) {
      const targetPlan = resolvePlanById(order.planId);
      if (order.upgradeFromPlanId) {
        return Math.max(
          0,
          targetPlan.priceInCents - resolvePlanById(order.upgradeFromPlanId).priceInCents,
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
    email: string,
    resumeId: string,
    publicEditToken: string,
    returnUrl?: string,
    utmSource?: string,
    utmMedium?: string,
    utmCampaign?: string,
    couponCode?: string,
    uiLanguage?: string,
    attributionInput?: AttributionSnapshot,
    offerId?: string,
    planId?: PlanId,
  ): Promise<{
    initPoint: string;
    preferenceId: string;
    orderId: string;
  }> {
    this.trace('CHECKOUT_PREFERENCE_START_MICRO_SAAS', {
      email,
      resumeId,
      hasPublicEditToken: Boolean(publicEditToken),
      returnUrl: returnUrl ?? null,
      hasCoupon: Boolean(couponCode),
    });
    const requestedEmail = this.normalizeEmail(email);
    const attribution = sanitizeAttributionSnapshot(attributionInput);
    const utmContent = attribution?.lastTouch?.utm_content ?? attribution?.firstTouch?.utm_content;
    const checkoutContext = await this.resumesService.getPublicResumeCheckoutContext(
      resumeId,
      publicEditToken,
    );
    const ownerEmail = this.normalizeEmail(checkoutContext.email);
    if (!requestedEmail || requestedEmail !== ownerEmail) {
      throw new BadRequestException('Email does not match resume owner');
    }
    const templateId = checkoutContext.templateId;
    const plan = planId ? resolvePlanById(planId) : undefined;
    let upgradeFromPlanId: PlanId | undefined;
    let offer = plan ? { amount: plan.priceInCents / 100, currency: 'BRL' as const, offerTitle: plan.name, offerId: DEFAULT_OFFER_ID as OfferId, deliverables: legacyDeliverables(undefined), catalogVersion: plan.catalogVersion } : resolveOfferSnapshot(offerId, 'BRL');
    if (plan && this.kitRepository) {
      const completed = (await this.kitRepository.getKitsByResume(resumeId)).filter((kit) => kit.status === 'COMPLETED');
      if (completed.some((kit) => kit.planId === plan.id)) throw new BadRequestException('Plano já adquirido para este currículo');
      const rank: Record<PlanId, number> = { CURRICULUM_PRO: 1, APPLICATION_KIT: 2, INTERVIEW_KIT: 3 };
      const lower = completed.filter((kit) => rank[kit.planId] < rank[plan.id]).sort((a, b) => rank[b.planId] - rank[a.planId])[0];
      if (lower) { upgradeFromPlanId = lower.planId; offer = { ...offer, amount: this.calculateUpgradePrice(lower.planId, plan.id) / 100 }; }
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
        userId: checkoutContext.publicUserId,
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
        publicEditToken,
        planId,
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
      const resolvedTemplateId = await this.resolveDeliveryTemplateId(resumeId, templateId);
      this.dispatchOfferDelivery({
        orderId,
        mpPaymentId: `coupon_${orderId}`,
        userId: checkoutContext.publicUserId,
        email: ownerEmail!,
        resumeId,
        amount: 0,
        requestId: `coupon_bypass_${orderId}`,
        templateId: resolvedTemplateId,
        offerId: offer.offerId,
        deliverables: offer.deliverables,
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
        initPoint: new URL(`/pedido/${orderId}`, frontendBaseUrl).toString(),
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
        ...(planId ? { planId } : {}),
      },
      items: [
        {
          id: 'micro_saas_resume',
          title: offer.offerTitle,
          currency_id: offer.currency,
          unit_price: expectedAmount,
          quantity: 1,
        },
      ],
    };

    // Pre-create the transaction record as PENDING
    await this.tryCreateTransactionRecord({
      paymentId: orderId,
      userId: checkoutContext.publicUserId,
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
      publicEditToken,
      planId,
      upgradeFromPlanId,
    });

    let created: Awaited<ReturnType<typeof preference.create>>;
    try {
      created = await preference.create({ body: preferenceBody });
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'MERCADO_PAGO_PREFERENCE_ERROR',
          userId: checkoutContext.publicUserId,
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
    const orderPageUrl = new URL(`/pedido/${orderId}`, frontendBaseUrl).toString();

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
    
    // The new services flow returns to a neutral confirmation page. Legacy
    // callers that still send /canvas keep the historical order page until
    // their frontend is migrated.
    const requestedPath = this.sanitizeReturnPath(returnUrl);
    const path = requestedPath === '/pagamento/retorno'
      ? requestedPath
      : `/pedido/${orderId}`;
    const successUrl = new URL(path, frontendBaseUrl);
    const pendingUrl = new URL(path, frontendBaseUrl);
    const failureUrl = new URL(path, frontendBaseUrl);
    if (path === '/pagamento/retorno') {
      successUrl.searchParams.set('orderId', orderId);
      pendingUrl.searchParams.set('orderId', orderId);
      failureUrl.searchParams.set('orderId', orderId);
    }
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

  public processWebhookNotificationInBackground(payload: {
    type: string;
    data: { id: string };
    requestId?: string;
  }): void {
    void this.handleWebhookNotification(payload).catch((error: unknown) => {
      this.logger.error(
        JSON.stringify({
          event: 'BILLING_WEBHOOK_BACKGROUND_PROCESSING_FAILED',
          requestId: payload.requestId,
          paymentId: payload.data?.id,
          error: this.serializeUnknownError(error),
        }),
      );
    });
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
        if (order.planId && this.deliveryService) {
          try {
            if (order.publicEditToken) {
              await this.resumesService.ensurePaidPublicDraftCompleted(
                order.resumeId!,
                order.publicEditToken,
                externalRef,
                order.offerId === 'PDF_ONLY' || order.offerId === 'resume_pdf' ? 'PDF_ONLY' : 'COMPLETE',
              );
            }
            const kit = await this.deliveryService.dispatchKitDelivery({ orderId: externalRef, userId, email: order.email!, resumeId: order.resumeId!, planId: order.planId });
            return { received: true, credited: kit.status === 'COMPLETED' };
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

    } else {
      // ================= FLUXO LEGADO =================
      const paymentId = mpPaymentId;
      const userId = externalRef; // no legado, external_reference era o userId

      const isMicroSaas =
        paymentDataRaw.metadata?.ismicrosaas === true ||
        paymentDataRaw.metadata?.ismicrosaas === 'true' ||
        paymentDataRaw.metadata?.isMicroSaas === true ||
        paymentDataRaw.metadata?.isMicroSaas === 'true' ||
        paymentDataRaw.metadata?.is_micro_saas === true ||
        paymentDataRaw.metadata?.is_micro_saas === 'true' ||
        paymentDataRaw.additional_info?.items?.[0]?.id === 'micro_saas_resume';

      if (isMicroSaas) {
        const legacyOffer = resolveOfferSnapshot(DEFAULT_OFFER_ID, 'BRL');
        const paidCents = this.amountToCents(paymentDataRaw.transaction_amount);
        const expectedCents = this.amountToCents(legacyOffer.amount);
        const paidCurrency = paymentDataRaw.currency_id?.toUpperCase();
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
        const emailRaw = paymentDataRaw.metadata?.email ?? paymentDataRaw.metadata?.owneremail;
        const email = typeof emailRaw === 'string' ? emailRaw : undefined;
        const resumeIdRaw = paymentDataRaw.metadata?.resumeid ?? paymentDataRaw.metadata?.resumeId ?? paymentDataRaw.metadata?.resume_id;
        const resumeId = typeof resumeIdRaw === 'string' ? resumeIdRaw : undefined;
        const templateId = await this.resolveDeliveryTemplateId(
          resumeId,
          paymentDataRaw.metadata?.templateid ??
            paymentDataRaw.metadata?.templateId ??
            paymentDataRaw.metadata?.template_id,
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

        const inserted = await this.tryCreateTransactionRecord({
          paymentId,
          userId,
          credits: 0,
          packageId: 'micro_saas',
          packageTitle: legacyOffer.offerTitle,
          requestId: payload.requestId,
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

        return this.dispatchOfferDelivery({
          orderId: paymentId,
          mpPaymentId,
          userId,
          email,
          resumeId,
          amount: legacyOffer.amount,
          requestId: payload.requestId,
          templateId,
          offerId: legacyOffer.offerId,
          deliverables: legacyOffer.deliverables,
        });
      } else {
        this.logger.warn(`Legacy payment ${paymentId} is not a Micro-SaaS payment, ignoring`);
        return { received: true, credited: false };
      }
    }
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
    const publicEditToken =
      typeof order?.publicEditToken === 'string' ? order.publicEditToken : undefined;
    const isPdfOnly = offerId === 'resume_pdf' || offerId === 'PDF_ONLY';
    const isComplete = offerId === 'resume_complete' || offerId === 'COMPLETE';

    try {
      // Esta etapa precisa estar dentro do try. Antes, uma falha na geração
      // do draft escapava antes do catch e deixava a ordem eternamente em
      // PROCESSING, impedindo o polling e novas tentativas.
      if (publicEditToken && (isPdfOnly || isComplete)) {
        await this.capturePostHogEvent('generation_started_after_payment', userId, {
          orderId,
          resumeId,
          offerCode: isPdfOnly ? 'PDF_ONLY' : 'COMPLETE',
        });
        await this.resumesService.ensurePaidPublicDraftCompleted(
          resumeId,
          publicEditToken,
          orderId,
          isPdfOnly ? 'PDF_ONLY' : 'COMPLETE',
        );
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
        const docxSigned = await this.resumesService.getGeneratedDocxDownloadUrl(
          userId,
          resumeId,
          604800,
        );
        docxDownloadUrl = docxSigned.url;
      } catch (docxErr) {
        this.logger.error(`Falha ao gerar ou assinar download do DOCX (resumeId=${resumeId}): ${docxErr instanceof Error ? docxErr.message : docxErr}`);
      }
      
      // Pega URL de download assinada (7 dias)
      const resumeDownloadUrl = shouldGeneratePdf ? (await this.resumesService.getGeneratedPdfDownloadUrl(
        userId,
        resumeId,
        604800,
        'attachment',
      )).url : undefined;

      // Busca dados do currículo
      const resume = await this.resumesService.findOne(resumeId);

      const lang = order?.uiLanguage;

      // Busca o relatório ATS (se houver)
      let atsReport: AtsReport | undefined;
      if (shouldGenerateAts) try {
        const analysis = await this.analysisService.getByResumeId(resumeId);
        if (analysis) {
          atsReport = {
            alignmentScore: analysis.alignmentScore,
            strengths: analysis.strengths || [],
            attentionPoints: analysis.attentionPoints || [],
            improvements: analysis.improvements || [],
            recommendations: analysis.recommendations || [],
          };
        }
      } catch (analysisErr) {
        this.logger.error(`Falha ao carregar relatorio ATS para o e-mail (resumeId=${resumeId}): ${analysisErr instanceof Error ? analysisErr.message : analysisErr}`);
      }

      // Envia E-mail
      await this.mailService.sendMicroSaasDeliveryEmail({
        to: email,
        resumeDownloadUrl: resumeDownloadUrl!,
        docxDownloadUrl,
        jobDescription: resume.jobDescription,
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
      this.monitoringService?.trackPaymentConfirmed(orderId, userId, order?.planId, amount ?? undefined);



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
    publicEditToken?: string;
    planId?: PlanId;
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
            publicEditToken: input.publicEditToken ?? null,
            ...(input.planId ? { planId: input.planId } : {}),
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
    publicEditToken?: string;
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

  async getTransactionStatus(paymentId: string, retryOnConflict = true): Promise<{
    status: string; 
    downloadUrl?: string; 
    docxUrl?: string;
    productStatus?: string;
    paymentUrl?: string;
    analysis?: Record<string, unknown>;
    resumeId?: string;
    previewData?: Record<string, unknown>;
    publicEditToken?: string;
    jobDescription?: string;
    targetLanguage?: 'pt' | 'en' | 'es';
    offerCode?: string;
    offerLabel?: string;
    amount?: number;
    currency?: string;
    includedArtifacts?: string[];
    reportUnlocked?: boolean;
  }> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
      }),
    );

    const order = result.Item as TransactionRecord | undefined;

    if (!order) {
      return { status: 'NOT_FOUND' };
    }

    let offerCode = order.offerId ?? 'COMPLETE';
    if (offerCode === 'resume_complete') offerCode = 'COMPLETE';
    if (offerCode === 'resume_pdf') offerCode = 'PDF_ONLY';
    if (offerCode === 'career_kit') offerCode = 'PRO_INTERVIEW';

    const deliverables = legacyDeliverables(order.deliverables);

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
      publicEditToken?: string;
      jobDescription?: string;
      targetLanguage?: 'pt' | 'en' | 'es';
      offerCode?: string;
      offerLabel?: string;
      amount?: number;
      currency?: string;
      includedArtifacts?: string[];
      reportUnlocked?: boolean;
    } = {
      status: order.status || 'PENDING',
      isMicroSaas: !!order.isMicroSaas,
      offerCode,
      offerLabel: order.offerTitle ?? (offerCode === 'PDF_ONLY' ? 'Currículo Otimizado (PDF)' : 'Currículo Otimizado (PDF + DOCX + Relatório ATS)'),
      amount: order.amount ?? (offerCode === 'PDF_ONLY' ? 9.90 : 19.00),
      currency: order.currency ?? 'BRL',
      includedArtifacts: deliverables.map((d) => d.toLowerCase()),
      reportUnlocked: deliverables.includes('ATS_REPORT'),
    };

    // Retorna o link de pagamento se o pedido está pendente ou falhou (para nova tentativa)
    const isMercadoPago = !order.provider || order.provider.toLowerCase().includes('mercado');
    if (isMercadoPago && order.status === 'PENDING') {
      const now = Date.now();
      const isExpired = typeof order.checkoutExpiresAt !== 'number' || order.checkoutExpiresAt <= now;
      let hasCurrentPrice = false;
      try {
        hasCurrentPrice = this.amountToCents(order.amount) === this.getCurrentOrderPriceCents(order);
      } catch {
        hasCurrentPrice = false;
      }
      if (isExpired || !hasCurrentPrice) {
        const invalidStatus = isExpired ? 'EXPIRED' : 'PRICE_STALE';
        try {
          await this.dynamoClient.send(new UpdateCommand({
            TableName: this.transactionsTable, Key: { paymentId },
            ConditionExpression: '#status = :pending',
            UpdateExpression: 'SET #status = :invalidStatus, updatedAt = :updatedAt REMOVE paymentUrl',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':pending': 'PENDING', ':invalidStatus': invalidStatus, ':updatedAt': now },
          }));
        } catch (error: unknown) {
          if (retryOnConflict && this.isConditionalCheckFailure(error)) {
            return this.getTransactionStatus(paymentId, false);
          }
          if (!this.isConditionalCheckFailure(error)) throw error;
        }
        response.status = invalidStatus;
      } else if (order.paymentUrl) response.paymentUrl = order.paymentUrl;
    } else if (
      !isMercadoPago &&
      order.status === 'PENDING' &&
      order.paymentUrl &&
      (!order.checkoutExpiresAt || order.checkoutExpiresAt > Date.now())
    ) {
      response.paymentUrl = order.paymentUrl;
    } else if (
      (order.status === 'CREDIT_FAILED' || order.status === 'failure') &&
      order.paymentUrl &&
      (!order.checkoutExpiresAt || order.checkoutExpiresAt > Date.now())
    ) {
      response.paymentUrl = order.paymentUrl;
    }

    if (order.status === 'PENDING' && order.offerId) {
      try {
        resolveOfferSnapshot(order.offerId, order.currency ?? 'BRL');
      } catch {
        await this.markPriceStale(order.paymentId);
        response.status = 'PRICE_STALE';
        delete response.paymentUrl;
      }
    }

    if (order.isMicroSaas && order.planId) {
      response.productStatus = order.status === 'APPROVED_CREDITED'
        ? 'READY'
        : order.status === 'PROCESSING'
          ? 'GENERATING'
          : 'FAILED';
    } else if (order.isMicroSaas && order.status === 'APPROVED_CREDITED') {
      const deliverables = legacyDeliverables(order.deliverables);
      try {
        if (!deliverables.includes('PDF')) throw new Error('PDF not included');
        const { url } = await this.resumesService.getGeneratedPdfDownloadUrl(
          order.userId!,
          order.resumeId!,
          604800,
          'attachment',
        );
        response.downloadUrl = url;
        response.productStatus = 'READY';

        if (deliverables.includes('DOCX')) try {
          const docx = await this.resumesService.getGeneratedDocxDownloadUrl(
            order.userId!,
            order.resumeId!,
            604800,
          );
          response.docxUrl = docx.url;
        } catch (_docxError) {
          // Ignore DOCX error if PDF is ready
        }

        // Inclui o relatório ATS completo na resposta (o usuário já pagou, sem paywall)
        if (deliverables.includes('ATS_REPORT')) try {
          const analysis = await this.analysisService.getByResumeId(order.resumeId!);
          if (analysis) {
            response.analysis = {
              alignmentScore: analysis.alignmentScore,
              strengths: analysis.strengths || [],
              attentionPoints: analysis.attentionPoints || [],
              improvements: analysis.improvements || [],
              recommendations: analysis.recommendations || [],
            };
          }
        } catch (analysisErr) {
          this.logger.warn(
            `Falha ao carregar relatório ATS para a página de pedido (resumeId=${order.resumeId}): ${analysisErr instanceof Error ? analysisErr.message : analysisErr}`,
          );
        }

        if (deliverables.includes('DOCX') && order.resumeId) try {
          const publicEditToken = order.publicEditToken
            ?? await this.resumesService.issuePublicEditTokenForPaidOrder(order.resumeId);

          if (!order.publicEditToken) {
            await this.dynamoClient.send(new UpdateCommand({
              TableName: this.transactionsTable,
              Key: { paymentId },
              UpdateExpression: 'SET publicEditToken = :publicEditToken, updatedAt = :updatedAt',
              ExpressionAttributeValues: {
                ':publicEditToken': publicEditToken,
                ':updatedAt': Date.now(),
              },
            }));
          }

          const editableResume = await this.resumesService.getPublicResume(order.resumeId, publicEditToken);
          response.resumeId = editableResume.resumeId;
          response.previewData = editableResume.previewData;
          response.publicEditToken = publicEditToken;
          response.jobDescription = editableResume.jobDescription;
          response.targetLanguage = editableResume.targetLanguage;
        } catch (editableResumeErr) {
          this.logger.warn(
            `Falha ao carregar editor completo para a página de pedido (resumeId=${order.resumeId}): ${editableResumeErr instanceof Error ? editableResumeErr.message : editableResumeErr}`,
          );
        }
      } catch (_error) {
        response.productStatus = 'GENERATING';
      }
    }

    return response;
  }

  async getTransactionProgressWithTokenValidation(
    paymentId: string,
    publicEditToken?: string,
  ): Promise<{
    status: string;
    productStatus?: string;
  }> {
    if (!publicEditToken) {
      throw new ForbiddenException('x-resume-edit-token header is required');
    }

    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
      }),
    );

    const order = result.Item as TransactionRecord | undefined;

    if (!order) {
      return { status: 'NOT_FOUND' };
    }

    // Validate possession: if the order has a resumeId, require a valid edit token
    if (order.resumeId) {
      await this.resumesService.assertPublicResumeAccess(
        order.resumeId,
        publicEditToken,
      );
    } else {
      throw new ForbiddenException('Order not associated with a resume');
    }

    let status = order.status || 'PENDING';
    const now = Date.now();
    
    // Server expiration check (like in getTransactionStatus)
    const isMercadoPago = !order.provider || order.provider.toLowerCase().includes('mercado');
    if (isMercadoPago && status === 'PENDING') {
      const isExpired = typeof order.checkoutExpiresAt !== 'number' || order.checkoutExpiresAt <= now;
      let hasCurrentPrice = false;
      try {
        hasCurrentPrice = this.amountToCents(order.amount) === this.getCurrentOrderPriceCents(order);
      } catch {
        hasCurrentPrice = false;
      }
      if (isExpired || !hasCurrentPrice) {
        const invalidStatus = isExpired ? 'EXPIRED' : 'PRICE_STALE';
        try {
          await this.dynamoClient.send(new UpdateCommand({
            TableName: this.transactionsTable, Key: { paymentId },
            ConditionExpression: '#status = :pending',
            UpdateExpression: 'SET #status = :invalidStatus, updatedAt = :updatedAt REMOVE paymentUrl',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':pending': 'PENDING', ':invalidStatus': invalidStatus, ':updatedAt': now },
          }));
        } catch (error: unknown) {
          if (this.isConditionalCheckFailure(error)) {
            // Re-fetch and check
            const refetched = await this.dynamoClient.send(new GetCommand({
              TableName: this.transactionsTable, Key: { paymentId },
            }));
            const refetchedOrder = refetched.Item as TransactionRecord | undefined;
            status = refetchedOrder?.status || invalidStatus;
          } else {
            throw error;
          }
        }
        if (status === 'PENDING') status = invalidStatus;
      }
    } else if (
      !isMercadoPago &&
      status === 'PENDING' &&
      order.checkoutExpiresAt &&
      order.checkoutExpiresAt <= now
    ) {
      status = 'EXPIRED';
    }

    let productStatus: string | undefined = undefined;
    if (order.isMicroSaas && order.planId) {
      // Pedidos de kit não possuem PDF/DOCX legacy para validar. O status da
      // transação é atualizado pelo DeliveryService quando o kit termina.
      if (status === 'APPROVED_CREDITED') productStatus = 'READY';
      else if (status === 'PROCESSING') productStatus = 'GENERATING';
      else if (status === 'DELIVERY_FAILED' || status === 'CREDIT_FAILED') productStatus = 'FAILED';
    } else if (order.isMicroSaas && status === 'APPROVED_CREDITED') {
      const deliverables = legacyDeliverables(order.deliverables);
      try {
        if (!deliverables.includes('PDF')) {
          productStatus = 'READY'; // If PDF is not even required, it's immediately ready
        } else {
          await this.resumesService.getGeneratedPdfDownloadUrl(
            order.userId!,
            order.resumeId!,
            3600,
            'attachment',
          );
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

  async getTransactionStatusWithTokenValidation(
    paymentId: string,
    publicEditToken?: string,
  ): Promise<{
    status: string;
    downloadUrl?: string;
    docxUrl?: string;
    productStatus?: string;
  }> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
      }),
    );

    const order = result.Item as TransactionRecord | undefined;

    if (!order) {
      return { status: 'NOT_FOUND' };
    }

    // Validate possession: if the order has a resumeId, require a valid edit token
    if (order.resumeId) {
      await this.resumesService.assertPublicResumeAccess(
        order.resumeId,
        publicEditToken,
      );
    } else if (!publicEditToken) {
      throw new ForbiddenException(
        'x-resume-edit-token header is required',
      );
    }

    const response: {
      status: string;
      isMicroSaas: boolean;
      downloadUrl?: string;
      docxUrl?: string;
      productStatus?: string;
    } = {
      status: order.status || 'PENDING',
      isMicroSaas: !!order.isMicroSaas,
    };

    if (order.isMicroSaas && order.status === 'APPROVED_CREDITED') {
      const deliverables = legacyDeliverables(order.deliverables);
      try {
        if (!deliverables.includes('PDF')) {
          return response;
        }
        const { url } = await this.resumesService.getGeneratedPdfDownloadUrl(
          order.userId!,
          order.resumeId!,
          3600,
          'attachment',
        );
        response.downloadUrl = url;
        response.productStatus = 'READY';

        if (deliverables.includes('DOCX')) try {
          const docx = await this.resumesService.getGeneratedDocxDownloadUrl(
            order.userId!,
            order.resumeId!,
            3600,
          );
          response.docxUrl = docx.url;
        } catch (_docxError) {
          // Ignore DOCX error if PDF is ready
        }
      } catch (_error) {
        response.productStatus = 'GENERATING';
      }
    }

    return response;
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
    const orderPageUrl = `${(process.env.FRONTEND_URL ?? 'https://applin.com.br').replace(/\/+$/, '')}/pedido/${encodeURIComponent(input.orderId)}`;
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

  private resolvePackageTitleSafe(_packageId: string | undefined): string | undefined {
    return undefined;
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
      const resume = await this.resumesService.findOne(resumeId);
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
      'email', 'publicEditToken', 'paymentUrl', 'couponCode', 'rawBody',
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

  async listTransactionsPaginated(
    limit: number,
    cursor?: string,
  ): Promise<{ items: TransactionRecord[]; lastEvaluatedKey?: Record<string, any> }> {
    let exclusiveStartKey: Record<string, any> | undefined = undefined;
    if (cursor) {
      try {
        exclusiveStartKey = JSON.parse(
          Buffer.from(cursor, 'base64').toString('utf8'),
        );
      } catch (e) {
        this.logger.warn(`Failed to parse transactions pagination cursor: ${cursor}`, e);
      }
    }

    const result = await this.dynamoClient.send(
      new ScanCommand({
        TableName: this.transactionsTable,
        Limit: limit,
        ExclusiveStartKey: exclusiveStartKey,
      }),
    );

    return {
      items: (result.Items as TransactionRecord[]) || [],
      lastEvaluatedKey: result.LastEvaluatedKey,
    };
  }

  async deleteTransaction(paymentId: string): Promise<void> {
    await this.dynamoClient.send(
      new DeleteCommand({
        TableName: this.transactionsTable,
        Key: { paymentId },
      }),
    );
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    return error instanceof ConditionalCheckFailedException ||
      (typeof error === 'object' && error !== null && 'name' in error &&
        (error as { name: string }).name === 'ConditionalCheckFailedException');
  }
}
