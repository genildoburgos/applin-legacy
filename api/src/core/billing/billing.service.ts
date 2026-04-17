import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  UpdateCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { UsersService } from '../users/users.service';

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

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly transactionsTable =
    process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly mpClient: MercadoPagoConfig;

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly usersService: UsersService,
  ) {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!accessToken) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_ACCESS_TOKEN is not configured',
      );
    }
    this.mpClient = new MercadoPagoConfig({ accessToken });
  }

  async createCheckoutPreference(userId: string, packageId: string): Promise<{
    initPoint: string;
    preferenceId: string;
  }> {
    const pkg = this.resolvePackage(packageId);
    const preference = new Preference(this.mpClient);
    const returnUrls = this.resolveCheckoutReturnUrls();
    const notificationUrl = this.resolveNotificationUrl();

    let created: Awaited<ReturnType<typeof preference.create>>;
    try {
      created = await preference.create({
        body: {
          external_reference: userId,
          auto_return: returnUrls.success.includes('localhost') ? undefined : 'approved',
          back_urls: returnUrls,
          notification_url: notificationUrl,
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
        },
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
      throw new InternalServerErrorException(
        `Mercado Pago error: ${message}`,
      );
    }

    const initPoint = created.init_point;
    const preferenceId = created.id;

    if (!initPoint || !preferenceId) {
      throw new InternalServerErrorException(
        'Failed to create Mercado Pago checkout preference',
      );
    }

    return {
      initPoint,
      preferenceId,
    };
  }

  private resolveCheckoutReturnUrls(): CheckoutReturnUrls {
    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';

    return {
      success: new URL('/planos/sucesso', frontendBaseUrl).toString(),
      failure: new URL('/planos/falha', frontendBaseUrl).toString(),
      pending: new URL('/planos/pendente', frontendBaseUrl).toString(),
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

  async handleWebhookNotification(payload: {
    type: string;
    data: { id: string };
    requestId?: string;
  }): Promise<{ received: true; credited: boolean; duplicate?: boolean }> {
    if (payload.type !== 'payment' || !payload.data?.id) {
      return { received: true, credited: false };
    }

    const paymentClient = new Payment(this.mpClient);
    let paymentDataRaw: PaymentResult;
    try {
      paymentDataRaw = (await paymentClient.get({
        id: payload.data.id,
      })) as PaymentResult;
    } catch (error: unknown) {
      const serializedError = this.serializeUnknownError(error);
      this.logger.warn(
        JSON.stringify({
          event: 'BILLING_WEBHOOK_PAYMENT_FETCH_FAILED',
          requestId: payload.requestId,
          paymentId: payload.data.id,
          error: serializedError,
        }),
      );

      return { received: true, credited: false };
    }

    if (paymentDataRaw.status !== 'approved') {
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
      return { received: true, credited: false };
    }

    const inserted = await this.tryCreateTransactionRecord({
      paymentId,
      userId,
      credits,
      requestId: payload.requestId,
      status: 'PROCESSING',
    });

    if (!inserted) {
      return { received: true, credited: false, duplicate: true };
    }

    try {
      const user = await this.usersService.findOneById(userId);
      const currentPlan = user?.accountPlan ?? 'FREE';
      let newPlan = currentPlan;

      if (packageId === 'pack_elite') {
        newPlan = 'ELITE';
      } else if (packageId === 'pack_popular' && currentPlan === 'FREE') {
        newPlan = 'CLASSIC';
      }

      const conditionExp = user?.accountPlan
        ? 'attribute_exists(id) AND accountPlan = :currentPlan'
        : 'attribute_exists(id) AND attribute_not_exists(accountPlan)';

      const expValues: Record<string, unknown> = {
        ':zero': 0,
        ':credits': credits,
        ':newPlan': newPlan,
      };

      if (user?.accountPlan) {
        expValues[':currentPlan'] = user.accountPlan;
      }

      await this.dynamoClient.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Update: {
                TableName: process.env.TABLE_USERS ?? 'Users',
                Key: { id: userId },
                ConditionExpression: conditionExp,
                UpdateExpression:
                  'SET credits = if_not_exists(credits, :zero) + :credits, accountPlan = :newPlan',
                ExpressionAttributeValues: expValues,
              },
            },
            {
              Update: {
                TableName: this.transactionsTable,
                Key: { paymentId },
                UpdateExpression:
                  'SET #status = :status, updatedAt = :updatedAt, requestId = :requestId',
                ExpressionAttributeNames: {
                  '#status': 'status',
                },
                ExpressionAttributeValues: {
                  ':status': 'APPROVED_CREDITED',
                  ':updatedAt': Date.now(),
                  ':requestId': payload.requestId ?? null,
                },
              },
            },
          ],
        }),
      );

      this.logger.log(
        JSON.stringify({
          event: 'CREDIT_ADDED_TRANSACT',
          userId,
          credits,
          newPlan,
          paymentId,
        }),
      );
    } catch (error: unknown) {
      await this.markTransactionStatus(paymentId, 'CREDIT_FAILED', {
        requestId: payload.requestId,
        error:
          error instanceof Error ? error.message : 'unknown_credit_apply_error',
      });
      await this.dynamoClient.send(
        new DeleteCommand({
          TableName: this.transactionsTable,
          Key: { paymentId },
        }),
      );
      throw error;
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
}
