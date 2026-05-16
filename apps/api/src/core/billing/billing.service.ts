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

  async createCheckoutPreference(
    userId: string,
    packageId: string,
    returnUrl?: string,
  ): Promise<{
    initPoint: string;
    preferenceId: string;
  }> {
    this.trace('CHECKOUT_PREFERENCE_START', { userId, packageId, returnUrl: returnUrl ?? null });
    const pkg = this.resolvePackage(packageId);
    const preference = new Preference(this.mpClient);
    const returnUrls = this.resolveCheckoutReturnUrls(returnUrl);
    const autoReturn = this.resolveAutoReturn(returnUrls.success);
    const notificationUrl = this.resolveNotificationUrl();
    const testPayerEmail = process.env.MERCADO_PAGO_TEST_PAYER_EMAIL?.trim();
    const preferenceBody = {
      external_reference: userId,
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
    if (mode === 'approved' || mode === 'force') {
      return 'approved';
    }

    try {
      const parsed = new URL(successUrl);
      const host = parsed.hostname.toLowerCase();
      const isLocalhost =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '::1';

      return isLocalhost ? undefined : 'approved';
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

  private resolveCheckoutReturnUrls(returnUrl?: string): CheckoutReturnUrls {
    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';
    const safeReturnPath = this.sanitizeReturnPath(returnUrl) ?? '/app';

    const appendStatus = (status: string) => {
      const url = new URL(safeReturnPath, frontendBaseUrl);
      url.searchParams.set('payment_status', status);
      return url.toString();
    };

    return {
      success: appendStatus('success'),
      failure: appendStatus('failure'),
      pending: appendStatus('pending'),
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

    const paymentId = String(paymentDataRaw.id ?? payload.data.id);
    const userId = paymentDataRaw.external_reference;
    if (!userId) {
      this.logger.warn(
        JSON.stringify({
          event: 'BILLING_WEBHOOK_MISSING_USER',
          paymentId,
          requestId: payload.requestId,
        }),
      );
      this.trace('BILLING_WEBHOOK_MISSING_USER', {
        requestId: payload.requestId,
        paymentId,
      });
      return { received: true, credited: false };
    }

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
      this.trace('BILLING_WEBHOOK_INVALID_CREDITS', {
        requestId: payload.requestId,
        paymentId,
        packageId: packageId ?? null,
      });
      return { received: true, credited: false };
    }

    this.trace('BILLING_WEBHOOK_PROCESSING_CREDIT_START', {
      requestId: payload.requestId,
      paymentId,
      userId,
      credits,
      packageId: packageId ?? null,
    });

    const userResult = await this.dynamoClient.send(
      new GetCommand({
        TableName: process.env.TABLE_USERS ?? 'Users',
        Key: { id: userId },
      }),
    );
    const user = userResult.Item;
    if (!user) {
      this.logger.warn(`User ${userId} not found for payment ${paymentId}`);
      return { received: true, credited: false };
    }
    const creditsExpiry = this.buildTopUpCreditsExpiryDate(
      user.creditsExpiry as string | undefined,
    ).toISOString();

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
      this.trace('BILLING_WEBHOOK_DUPLICATE', {
        requestId: payload.requestId,
        paymentId,
      });
      return { received: true, credited: false, duplicate: true };
    }

    try {
      await this.applyCreditsAtomic({
        paymentId,
        userId,
        credits,
        creditsExpiry,
        requestId: payload.requestId,
      });

      this.trace('BILLING_WEBHOOK_CREDIT_APPLIED', {
        requestId: payload.requestId,
        paymentId,
        userId,
        credits,
      });

      this.logger.log(
        JSON.stringify({
          event: 'CREDIT_ADDED_TRANSACT',
          userId,
          credits,
          paymentId,
        }),
      );
    } catch (error: unknown) {
      this.trace('BILLING_WEBHOOK_CREDIT_FAILED', {
        requestId: payload.requestId,
        paymentId,
        reason:
          error instanceof Error ? error.message : 'unknown_credit_apply_error',
      });
      await this.markTransactionStatus(paymentId, 'CREDIT_FAILED', {
        requestId: payload.requestId,
        error:
          error instanceof Error ? error.message : 'unknown_credit_apply_error',
      });
      throw new InternalServerErrorException('Failed to apply billing credits');
    }

    this.trace('BILLING_WEBHOOK_COMPLETED', {
      requestId: payload.requestId,
      paymentId,
      credited: true,
    });
    this.operationalEventsService?.emit({
      event: 'PAYMENT_APPROVED_CREDITED',
      level: 'info',
      message: 'Payment approved and credits applied',
      requestId: payload.requestId,
      userId,
    });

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
    status: 'PROCESSING';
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
