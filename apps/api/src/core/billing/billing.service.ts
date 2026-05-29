import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  TransactWriteCommand,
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
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { ResumesService } from '../resumes/resumes.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';
import { AnalysisService } from '../resumes/analysis.service';

interface BillingPackageConfig {
  title: string;
  credits: number;
  price: number;
}

interface BillingPackagesMap {
  [packageId: string]: BillingPackageConfig;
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
}

interface CheckoutReturnUrls {
  success: string;
  failure: string;
  pending: string;
}

interface TransactionRecord {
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
}

export interface BillingHistoryInput {
  limit?: number;
  cursor?: string;
}

export interface BillingHistoryItem {
  paymentId: string;
  provider: string;
  status: string;
  credits: number;
  packageId: string | null;
  packageTitle: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface BillingHistoryResult {
  items: BillingHistoryItem[];
  nextCursor: string | null;
}

@Injectable()
export class BillingService {
  private static readonly TOP_UP_CREDITS_EXPIRY_DAYS = 30;
  private readonly logger = new Logger(BillingService.name);
  private readonly transactionsTable =
    process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly transactionsByUserCreatedAtIndex =
    process.env.TABLE_TRANSACTIONS_USER_CREATED_AT_INDEX ??
    'UserIdCreatedAtIndex';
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
  ) {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!accessToken) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_ACCESS_TOKEN is not configured',
      );
    }
    this.mpClient = new MercadoPagoConfig({ accessToken });
  }

  private getMicroSaasPrice(): number {
    const rawPrice = process.env.BILLING_MICRO_SAAS_PRICE;
    if (rawPrice) {
      const parsed = parseFloat(rawPrice);
      if (!isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
    return 9.90;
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
    });
    const requestedEmail = this.normalizeEmail(email);
    const checkoutContext = await this.resumesService.getPublicResumeCheckoutContext(
      resumeId,
      publicEditToken,
    );
    const ownerEmail = this.normalizeEmail(checkoutContext.email);
    if (!requestedEmail || requestedEmail !== ownerEmail) {
      throw new BadRequestException('Email does not match resume owner');
    }

    const orderId = this.generateOrderId();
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
      payer: {
        email: testPayerEmail || ownerEmail,
      },
      metadata: {
        isMicroSaas: true,
        resumeId,
        email: ownerEmail,
      },
      items: [
        {
          id: 'micro_saas_resume',
          title: 'Currículo Otimizado (PDF + DOCX + Relatório ATS)',
          unit_price: this.getMicroSaasPrice(),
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
      packageTitle: 'Micro SaaS Resume',
      status: 'PENDING',
      resumeId,
      isMicroSaas: true,
      email: ownerEmail,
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

    // Persist the payment URL in the transaction record for the order confirmation email
    try {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.transactionsTable,
          Key: { paymentId: orderId },
          UpdateExpression: 'SET paymentUrl = :paymentUrl, updatedAt = :updatedAt',
          ExpressionAttributeValues: {
            ':paymentUrl': created.init_point,
            ':updatedAt': Date.now(),
          },
        }),
      );
    } catch (error: unknown) {
      this.logger.warn(
        JSON.stringify({
          event: 'ORDER_PAYMENT_URL_PERSIST_FAILED',
          orderId,
          error: this.serializeUnknownError(error),
        }),
      );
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
        paymentUrl: created.init_point,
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

    return {
      initPoint: created.init_point,
      preferenceId: created.id,
      orderId,
    };
  }

  async createCheckoutPreference(
    userId: string,
    packageId: string,
    returnUrl?: string,
  ): Promise<{
    initPoint: string;
    preferenceId: string;
    orderId: string;
  }> {
    this.trace('CHECKOUT_PREFERENCE_START', { userId, packageId, returnUrl: returnUrl ?? null });
    const pkg = this.resolvePackage(packageId);
    
    const orderId = this.generateOrderId();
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
      payer: testPayerEmail
        ? {
            email: testPayerEmail,
          }
        : undefined,
      metadata: {
        packageId,
        credits: pkg.credits,
      },
      items: [
        {
          id: packageId,
          title: pkg.title,
          unit_price: pkg.price,
          quantity: 1,
        },
      ],
    };

    // Pre-create the transaction record as PENDING
    await this.tryCreateTransactionRecord({
      paymentId: orderId,
      userId,
      credits: pkg.credits,
      packageId,
      packageTitle: pkg.title,
      status: 'PENDING',
    });

    this.logger.log(
      JSON.stringify({
        event: 'MERCADO_PAGO_PREFERENCE_BODY_DEBUG',
        preferenceBody,
      }),
    );

    let created: Awaited<ReturnType<typeof preference.create>>;
    try {
      created = await preference.create({
        body: preferenceBody,
      });
      this.logger.log(
        JSON.stringify({
          event: 'MERCADO_PAGO_PREFERENCE_CREATED_DEBUG',
          preferenceId: created.id,
          initPoint: created.init_point,
          sandboxInitPoint: created.sandbox_init_point,
        }),
      );
      this.trace('CHECKOUT_PREFERENCE_CREATED', {
        userId,
        packageId,
        preferenceId: created.id,
      });
    } catch (err: any) {
      const message = err?.message || String(err);
      this.logger.error(
        JSON.stringify({
          event: 'MERCADO_PAGO_PREFERENCE_ERROR',
          message,
          details: this.serializeUnknownError(err),
        }),
      );
      this.trace('CHECKOUT_PREFERENCE_FAILED', {
        userId,
        packageId,
        reason: this.serializeUnknownError(err),
      });
      throw new InternalServerErrorException(
        'Failed to create checkout preference',
      );
    }

    const initPoint = created.init_point;
    const preferenceId = created.id;

    if (!initPoint || !preferenceId) {
      this.trace('CHECKOUT_PREFERENCE_INVALID_PROVIDER_RESPONSE', {
        userId,
        packageId,
        hasInitPoint: Boolean(initPoint),
        hasPreferenceId: Boolean(preferenceId),
      });
      throw new InternalServerErrorException(
        'Failed to create Mercado Pago checkout preference',
      );
    }

    this.trace('CHECKOUT_PREFERENCE_SUCCESS', {
      userId,
      packageId,
      preferenceId,
    });

    return {
      initPoint,
      preferenceId,
      orderId,
    };
  }

  async getHistory(
    userId: string,
    input?: BillingHistoryInput,
  ): Promise<BillingHistoryResult> {
    this.trace('BILLING_HISTORY_START', {
      userId,
      limit: input?.limit ?? null,
      cursor: input?.cursor ?? null,
    });
    const safeLimit = Math.min(Math.max(input?.limit ?? 20, 1), 50);
    const startKey = this.decodeHistoryCursor(input?.cursor);
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.transactionsTable,
        IndexName: this.transactionsByUserCreatedAtIndex,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
        ScanIndexForward: false,
        Limit: safeLimit,
        ExclusiveStartKey: startKey,
      }),
    );
    const items = (result.Items ?? []) as TransactionRecord[];
    return {
      items: items.map((item) => this.toHistoryItem(item)),
      nextCursor: this.encodeHistoryCursor(result.LastEvaluatedKey),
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
    
    const path = `/pedido/${orderId}`;
    const successUrl = new URL(path, frontendBaseUrl);
    const pendingUrl = new URL(path, frontendBaseUrl);
    const failureUrl = new URL(path, frontendBaseUrl);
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

      // Idempotência: Verifica se já foi processado
      if (order.status !== 'PENDING') {
        this.trace('BILLING_WEBHOOK_ALREADY_PROCESSED', {
          requestId: payload.requestId,
          paymentId: mpPaymentId,
          orderId: externalRef,
          status: order.status,
        });
        return { received: true, credited: false, duplicate: true };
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
              email: order.email,
              resumeId: order.resumeId,
            }),
          );
          throw new BadRequestException('Micro SaaS order missing email or resumeId');
        }
      } else {
        const credits = order.credits || 0;
        if (credits <= 0) {
          this.logger.warn(`Order ${externalRef} has 0 credits`);
          await this.markTransactionStatus(externalRef, 'APPROVED_CREDITED', {
              requestId: payload.requestId,
          });
          return { received: true, credited: false };
        }
      }

      // Marca como PROCESSING para evitar concorrência
      try {
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.transactionsTable,
            Key: { paymentId: externalRef },
            ConditionExpression: '#status = :pending',
            UpdateExpression: 'SET #status = :processing, mpPaymentId = :mpPaymentId, updatedAt = :updatedAt',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':pending': 'PENDING',
              ':processing': 'PROCESSING',
              ':mpPaymentId': mpPaymentId,
              ':updatedAt': Date.now(),
            },
          }),
        );
      } catch (error) {
        this.trace('BILLING_WEBHOOK_CONCURRENT_UPDATE', {
          requestId: payload.requestId,
          paymentId: mpPaymentId,
          orderId: externalRef,
        });
        return { received: true, credited: false, duplicate: true };
      }

      if (order.isMicroSaas) {
        return this.deliverMicroSaasProduct({
          orderId: externalRef,
          mpPaymentId,
          userId,
          email: order.email!,
          resumeId: order.resumeId!,
          requestId: payload.requestId,
        });
      } else {
        return this.deliverTopUpCredits({
          orderId: externalRef,
          mpPaymentId,
          userId,
          credits: order.credits || 0,
          requestId: payload.requestId,
        });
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
        const emailRaw = paymentDataRaw.metadata?.email ?? paymentDataRaw.metadata?.owneremail;
        const email = typeof emailRaw === 'string' ? emailRaw : undefined;
        const resumeIdRaw = paymentDataRaw.metadata?.resumeid ?? paymentDataRaw.metadata?.resumeId ?? paymentDataRaw.metadata?.resume_id;
        const resumeId = typeof resumeIdRaw === 'string' ? resumeIdRaw : undefined;

        this.logger.log(
          JSON.stringify({
            event: 'MICRO_SAAS_PAYMENT_APPROVED_LEGACY',
            paymentId,
            email,
            resumeId,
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
          packageTitle: 'Micro SaaS Resume',
          requestId: payload.requestId,
          status: 'PROCESSING',
        });

        if (!inserted) {
          return { received: true, credited: false, duplicate: true };
        }

        return this.deliverMicroSaasProduct({
          orderId: paymentId,
          mpPaymentId,
          userId,
          email,
          resumeId,
          requestId: payload.requestId,
        });
      } else {
        const packageIdRaw =
          paymentDataRaw.metadata?.packageId ??
          paymentDataRaw.metadata?.package_id ??
          paymentDataRaw.additional_info?.items?.[0]?.id;
        const packageId = typeof packageIdRaw === 'string' ? packageIdRaw : undefined;

        const credits = this.resolveCreditsAmount(
          paymentDataRaw.metadata,
          paymentDataRaw.additional_info,
        );

        if (!credits || credits <= 0) {
          this.logger.warn(
            JSON.stringify({
              event: 'BILLING_WEBHOOK_INVALID_CREDITS',
              paymentId,
              requestId: payload.requestId,
            }),
          );
          return { received: true, credited: false };
        }

        const inserted = await this.tryCreateTransactionRecord({
          paymentId,
          userId,
          credits,
          packageId,
          packageTitle: this.resolvePackageTitleSafe(packageId),
          requestId: payload.requestId,
          status: 'PROCESSING',
        });

        if (!inserted) {
          return { received: true, credited: false, duplicate: true };
        }

        return this.deliverTopUpCredits({
          orderId: paymentId,
          mpPaymentId,
          userId,
          credits,
          requestId: payload.requestId,
        });
      }
    }
  }

  private async deliverMicroSaasProduct(input: {
    orderId: string;
    mpPaymentId: string;
    userId: string;
    email: string;
    resumeId: string;
    requestId?: string;
  }): Promise<{ received: true; credited: boolean }> {
    const { orderId, mpPaymentId, userId, email, resumeId, requestId } = input;

    try {
      // Gera o PDF
      await this.pdfRendererService.generateFromResume(resumeId, userId);

      // Gera o DOCX
      let docxDownloadUrl: string | undefined;
      try {
        await this.docxGeneratorService.generateFromResume(resumeId, userId);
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
      const { url: resumeDownloadUrl } = await this.resumesService.getGeneratedPdfDownloadUrl(
        userId,
        resumeId,
        604800,
        'attachment',
      );

      // Busca dados do currículo
      const resume = await this.resumesService.findOne(resumeId);

      // Busca o relatório ATS (se houver)
      let atsReport: any = undefined;
      try {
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
        resumeDownloadUrl,
        docxDownloadUrl,
        jobDescription: resume.jobDescription,
        atsReport,
      });

      await this.markTransactionStatus(orderId, 'APPROVED_CREDITED', {
        requestId,
      });
      
      this.logger.log(
        JSON.stringify({
          event: 'MICRO_SAAS_DELIVERY_SUCCESS',
          paymentId: mpPaymentId,
          orderId,
          email,
          resumeId,
        }),
      );
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'MICRO_SAAS_DELIVERY_ERROR',
          paymentId: mpPaymentId,
          orderId,
          email,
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

  private async deliverTopUpCredits(input: {
    orderId: string;
    mpPaymentId: string;
    userId: string;
    credits: number;
    requestId?: string;
  }): Promise<{ received: true; credited: boolean }> {
    const { orderId, mpPaymentId, userId, credits, requestId } = input;

    const userResult = await this.dynamoClient.send(
      new GetCommand({
        TableName: process.env.TABLE_USERS ?? 'Users',
        Key: { id: userId },
      }),
    );
    const user = userResult.Item;
    if (!user) {
      this.logger.warn(`User ${userId} not found for payment ${mpPaymentId}`);
      await this.markTransactionStatus(orderId, 'CREDIT_FAILED', {
        requestId,
        error: `User ${userId} not found`,
      });
      return { received: true, credited: false };
    }
    const creditsExpiry = this.buildTopUpCreditsExpiryDate(
      user.creditsExpiry as string | undefined,
    ).toISOString();

    try {
      await this.applyCreditsAtomic({
        paymentId: orderId,
        userId,
        credits,
        creditsExpiry,
        requestId,
      });

      this.trace('BILLING_WEBHOOK_CREDIT_APPLIED', {
        requestId,
        paymentId: mpPaymentId,
        orderId,
        userId,
        credits,
      });

      this.logger.log(
        JSON.stringify({
          event: 'CREDIT_ADDED_TRANSACT',
          userId,
          credits,
          paymentId: mpPaymentId,
          orderId,
        }),
      );

      this.operationalEventsService?.emit({
        event: 'PAYMENT_APPROVED_CREDITED',
        level: 'info',
        message: `Successfully applied ${credits} credits to user ${userId} for payment ${mpPaymentId}`,
        userId,
        requestId,
      });
    } catch (error: unknown) {
      this.trace('BILLING_WEBHOOK_CREDIT_FAILED', {
        requestId,
        paymentId: mpPaymentId,
        orderId,
        reason:
          error instanceof Error ? error.message : 'unknown_credit_apply_error',
      });
      await this.markTransactionStatus(orderId, 'CREDIT_FAILED', {
        requestId,
        error:
          error instanceof Error ? error.message : 'unknown_credit_apply_error',
      });
      throw new InternalServerErrorException('Failed to apply billing credits');
    }

    return { received: true, credited: true };
  }

  private resolvePackage(packageId: string): BillingPackageConfig {
    const raw = process.env.BILLING_PACKAGES_JSON;
    if (!raw) {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON is not configured',
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON is not a valid JSON object',
      );
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON must be a JSON object',
      );
    }

    const pkg = (parsed as BillingPackagesMap)[packageId];
    if (!pkg) {
      throw new BadRequestException('packageId inválido');
    }

    if (
      typeof pkg.title !== 'string' ||
      !Number.isFinite(pkg.price) ||
      !Number.isInteger(pkg.credits) ||
      pkg.credits <= 0 ||
      pkg.price <= 0
    ) {
      throw new InternalServerErrorException(
        `Invalid package config for packageId ${packageId}`,
      );
    }

    return pkg;
  }

  private resolveCreditsAmount(
    metadata?: PaymentMetadata,
    additionalInfo?: PaymentAdditionalInfo,
  ): number | undefined {
    if (!metadata) {
      return this.resolveCreditsFromAdditionalInfo(additionalInfo);
    }
    if (
      typeof metadata.credits === 'number' &&
      Number.isInteger(metadata.credits) &&
      metadata.credits > 0
    ) {
      return metadata.credits;
    }
    if (typeof metadata.credits === 'string') {
      const parsedCredits = Number.parseInt(metadata.credits, 10);
      if (Number.isInteger(parsedCredits) && parsedCredits > 0) {
        return parsedCredits;
      }
    }

    const packageId =
      typeof metadata.packageId === 'string'
        ? metadata.packageId
        : typeof metadata.package_id === 'string'
          ? metadata.package_id
          : undefined;
    if (!packageId) {
      return this.resolveCreditsFromAdditionalInfo(additionalInfo);
    }

    return this.resolvePackage(packageId).credits;
  }

  private resolveCreditsFromAdditionalInfo(
    additionalInfo?: PaymentAdditionalInfo,
  ): number | undefined {
    const firstItemId = additionalInfo?.items?.[0]?.id;
    if (typeof firstItemId !== 'string' || firstItemId.length === 0) {
      return undefined;
    }
    return this.resolvePackage(firstItemId).credits;
  }

  private async tryCreateTransactionRecord(input: {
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
  }): Promise<boolean> {
    try {
      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.transactionsTable,
          Item: {
            paymentId: input.paymentId,
            provider: 'mercado_pago',
            userId: input.userId,
            credits: input.credits,
            packageId: input.packageId ?? null,
            packageTitle: input.packageTitle ?? null,
            status: input.status,
            requestId: input.requestId,
            resumeId: input.resumeId ?? null,
            isMicroSaas: input.isMicroSaas ?? false,
            email: input.email ?? null,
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

  private async applyCreditsAtomic(input: {
    paymentId: string;
    userId: string;
    credits: number;
    creditsExpiry: string;
    requestId?: string;
  }): Promise<void> {
    const usersTable = process.env.TABLE_USERS ?? 'Users';

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        await this.dynamoClient.send(
          new TransactWriteCommand({
            TransactItems: [
              {
                Update: {
                  TableName: usersTable,
                  Key: { id: input.userId },
                  ConditionExpression: 'attribute_exists(id)',
                  UpdateExpression:
                    'SET credits = if_not_exists(credits, :zero) + :credits, creditsExpiry = :creditsExpiry',
                  ExpressionAttributeValues: {
                    ':zero': 0,
                    ':credits': input.credits,
                    ':creditsExpiry': input.creditsExpiry,
                  },
                },
              },
              {
                Update: {
                  TableName: this.transactionsTable,
                  Key: { paymentId: input.paymentId },
                  UpdateExpression:
                    'SET #status = :status, updatedAt = :updatedAt, requestId = :requestId',
                  ExpressionAttributeNames: {
                    '#status': 'status',
                  },
                  ExpressionAttributeValues: {
                    ':status': 'APPROVED_CREDITED',
                    ':updatedAt': Date.now(),
                    ':requestId': input.requestId ?? null,
                  },
                },
              },
            ],
          }),
        );
        return;
      } catch (error: unknown) {
        const isRetryableConflict =
          typeof error === 'object' &&
          error !== null &&
          'name' in error &&
          (error as { name: string }).name === 'TransactionCanceledException';
        if (!isRetryableConflict || attempt === 3) {
          throw error;
        }
      }
    }
  }

  async getTransactionStatus(paymentId: string): Promise<{ 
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

    const response: any = {
      status: order.status || 'PENDING',
      isMicroSaas: !!order.isMicroSaas,
    };

    if (order.isMicroSaas && order.status === 'APPROVED_CREDITED') {
      try {
        const { url } = await this.resumesService.getGeneratedPdfDownloadUrl(
          order.userId!,
          order.resumeId!,
          3600,
          'attachment',
        );
        response.downloadUrl = url;
        response.productStatus = 'READY';

        try {
          const docx = await this.resumesService.getGeneratedDocxDownloadUrl(
            order.userId!,
            order.resumeId!,
            3600,
          );
          response.docxUrl = docx.url;
        } catch (docxError) {
          // Ignore DOCX error if PDF is ready
        }
      } catch (error) {
        response.productStatus = 'GENERATING';
      }
    }

    return response;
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

    const response: any = {
      status: order.status || 'PENDING',
      isMicroSaas: !!order.isMicroSaas,
    };

    if (order.isMicroSaas && order.status === 'APPROVED_CREDITED') {
      try {
        const { url } = await this.resumesService.getGeneratedPdfDownloadUrl(
          order.userId!,
          order.resumeId!,
          3600,
          'attachment',
        );
        response.downloadUrl = url;
        response.productStatus = 'READY';

        try {
          const docx = await this.resumesService.getGeneratedDocxDownloadUrl(
            order.userId!,
            order.resumeId!,
            3600,
          );
          response.docxUrl = docx.url;
        } catch (docxError) {
          // Ignore DOCX error if PDF is ready
        }
      } catch (error) {
        response.productStatus = 'GENERATING';
      }
    }

    return response;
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

  private resolvePackageTitleSafe(packageId: string | undefined): string | undefined {
    if (!packageId) {
      return undefined;
    }

    try {
      return this.resolvePackage(packageId).title;
    } catch {
      return undefined;
    }
  }

  private encodeHistoryCursor(
    lastEvaluatedKey: Record<string, unknown> | undefined,
  ): string | null {
    if (!lastEvaluatedKey) {
      return null;
    }
    return Buffer.from(JSON.stringify(lastEvaluatedKey), 'utf8').toString(
      'base64url',
    );
  }

  private decodeHistoryCursor(
    cursor: string | undefined,
  ): Record<string, unknown> | undefined {
    if (!cursor || cursor.trim().length === 0) {
      return undefined;
    }
    try {
      const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
      const parsed = JSON.parse(decoded);
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  private toHistoryItem(record: TransactionRecord): BillingHistoryItem {
    return {
      paymentId: record.paymentId,
      provider: typeof record.provider === 'string' ? record.provider : 'mercado_pago',
      status: typeof record.status === 'string' ? record.status : 'PROCESSING',
      credits: typeof record.credits === 'number' ? record.credits : 0,
      packageId:
        typeof record.packageId === 'string' && record.packageId.length > 0
          ? record.packageId
          : null,
      packageTitle:
        typeof record.packageTitle === 'string' && record.packageTitle.length > 0
          ? record.packageTitle
          : null,
      createdAt: typeof record.createdAt === 'number' ? record.createdAt : 0,
      updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : 0,
    };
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
      if (value === undefined || key in payload) {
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
    if (
      !event.startsWith('BILLING_WEBHOOK_') &&
      !event.startsWith('CHECKOUT_PREFERENCE_')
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

  private buildTopUpCreditsExpiryDate(
    existingExpiry?: string,
    baseDate: Date = new Date(),
  ): Date {
    const parsedExisting =
      typeof existingExpiry === 'string' ? new Date(existingExpiry) : undefined;
    const hasValidExisting =
      parsedExisting instanceof Date &&
      !Number.isNaN(parsedExisting.getTime());
    const startingPoint =
      hasValidExisting && parsedExisting > baseDate ? parsedExisting : baseDate;
    const expiry = new Date(startingPoint);
    expiry.setDate(expiry.getDate() + BillingService.TOP_UP_CREDITS_EXPIRY_DAYS);
    return expiry;
  }
}
