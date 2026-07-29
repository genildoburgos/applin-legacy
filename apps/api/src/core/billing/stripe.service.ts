import { Injectable, InternalServerErrorException, Logger, BadRequestException, Inject, Optional } from '@nestjs/common';
import Stripe from 'stripe';
import * as crypto from 'crypto';
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { BillingService, type TransactionRecord } from './billing.service';
import { ResumesService } from '../resumes/resumes.service';
import { CreatePublicCheckoutDto } from './dto/create-public-checkout.dto';
import { MailService } from '../../infrastructure/mail/mail.service';
import { DEFAULT_OFFER_ID, resolveOfferSnapshot, legacyDeliverables } from './catalog/offers.catalog';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe;
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly billingService: BillingService,
    private readonly resumesService: ResumesService,
    private readonly mailService: MailService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
  ) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      this.logger.warn('STRIPE_SECRET_KEY is not configured');
    }
    this.stripe = new Stripe(secretKey ?? 'dummy_key');
  }

  private generateOrderId(): string {
    return `ord_${crypto.randomBytes(8).toString('hex')}`;
  }

  async createStripeCheckoutSession(dto: CreatePublicCheckoutDto): Promise<{ initPoint: string; orderId: string; preferenceId: string }> {
    const checkoutContext = await this.resumesService.getPublicResumeCheckoutContext(
      dto.resumeId,
      dto.publicEditToken,
    );
    const ownerEmail = checkoutContext.email;
    const orderId = this.generateOrderId();
    const offer = resolveOfferSnapshot(dto.offerId, 'USD');

    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';

    const successUrl = new URL(`/pedido/${orderId}`, frontendBaseUrl).toString();
    const cancelUrl = new URL(`/pedido/${orderId}?status=failure`, frontendBaseUrl).toString();

    const usdPriceCents = Math.round(offer.amount * 100);
    const checkoutExpiresAt = Math.floor(Date.now() / 1000) + 30 * 60;

    await this.billingService.tryCreateTransactionRecord({
      paymentId: orderId,
      userId: checkoutContext.publicUserId,
      credits: 0,
      packageId: 'micro_saas',
      packageTitle: offer.offerTitle,
      status: 'PENDING',
      resumeId: dto.resumeId,
      isMicroSaas: true,
      provider: 'stripe',
      email: ownerEmail,
      amount: offer.amount,
      currency: offer.currency,
      offerId: offer.offerId,
      offerTitle: offer.offerTitle,
      deliverables: offer.deliverables,
      catalogVersion: offer.catalogVersion,
      checkoutExpiresAt: checkoutExpiresAt * 1000,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      utmContent: dto.utmContent ?? dto.lastTouch?.utm_content ?? dto.firstTouch?.utm_content,
      firstTouch: dto.firstTouch,
      lastTouch: dto.lastTouch,
      landingPage: dto.landingPage,
      referrer: dto.referrer,
      attribution: dto.attribution,
      templateId: checkoutContext.templateId,
      uiLanguage: dto.uiLanguage,
    });

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: offer.offerTitle,
              },
              unit_amount: usdPriceCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer_email: ownerEmail,
        client_reference_id: orderId,
        metadata: {
          isMicroSaas: 'true',
          resumeId: dto.resumeId,
          email: ownerEmail,
          templateId: checkoutContext.templateId ?? '',
          offerId: offer.offerId,
          catalogVersion: String(offer.catalogVersion),
        },
        expires_at: checkoutExpiresAt,
      });

      if (!session.url) {
        throw new InternalServerErrorException('No session URL returned from Stripe');
      }

      await this.billingService.persistCheckoutDetailsWithRetry(orderId, {
        paymentUrl: session.url,
        preferenceId: session.id,
        checkoutExpiresAt: checkoutExpiresAt * 1000,
      });

      this.mailService
        .sendOrderCreatedEmail({
          to: ownerEmail!,
          orderId,
          orderPageUrl: successUrl,
          paymentUrl: session.url,
          lang: dto.uiLanguage,
        })
        .catch((err: unknown) => {
          this.logger.error(
            JSON.stringify({
              event: 'STRIPE_ORDER_CREATED_EMAIL_FAILED',
              orderId,
              error: err instanceof Error ? err.message : 'unknown',
            }),
          );
        });

      return {
        initPoint: session.url,
        orderId,
        preferenceId: session.id,
      };
    } catch (err) {
      this.logger.error('Failed to create stripe session', err);
      throw new InternalServerErrorException('Failed to create payment session via Stripe');
    }
  }

  async handleStripeWebhook(signature: string, body: Buffer): Promise<{ received: true }> {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(body, signature, webhookSecret!);
      if (!event) {
        throw new Error('Webhook event construction failed or returned undefined');
      }
    } catch (err) {
      const skipValidation = process.env.SKIP_STRIPE_WEBHOOK_SECRET === '1';
      if (skipValidation) {
        this.logger.warn(`Signature verification failed, but SKIP_STRIPE_WEBHOOK_SECRET is active. Bypassing... Error: ${err instanceof Error ? err.message : 'unknown'}`);
        event = JSON.parse(body.toString()) as Stripe.Event;
      } else {
        this.logger.error(`Webhook signature verification failed: ${err instanceof Error ? err.message : 'unknown'}`);
        throw new BadRequestException('Invalid Stripe webhook signature');
      }
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.client_reference_id;
      const metadata = session.metadata;

      if (orderId && metadata?.isMicroSaas === 'true') {
        const email = metadata.email;
        const resumeId = metadata.resumeId;
        const templateId = metadata.templateId;

        if (email && resumeId) {
          try {
            const { Item: rawItem } = await this.dynamoClient.send(
              new GetCommand({
                TableName: this.transactionsTable,
                Key: { paymentId: orderId },
              }),
            );
            const Item = rawItem as TransactionRecord | undefined;
            if (!Item) {
              throw new BadRequestException('Stripe order not found');
            }

            const statusesEligibleForApprovedPayment = ['PENDING', 'PRICE_STALE', 'EXPIRED'];
            if (!statusesEligibleForApprovedPayment.includes(Item.status ?? '')) {
              this.logger.warn(`Stripe webhook: Transaction ${orderId} is in status ${Item.status}, skipping delivery.`);
              return { received: true };
            }

            const paidAmount = typeof session.amount_total === 'number' ? session.amount_total / 100 : undefined;
            const paidCurrency = session.currency;

            // Enforce validation: check expected amount, currency, and provider match
            const matches = Item.userId &&
              this.billingService.paymentMatchesOrder(Item, paidAmount, paidCurrency, 'stripe');

            const hasStalePrice = Item.amount !== undefined &&
              Item.amount !== resolveOfferSnapshot(Item.offerId, 'USD').amount;
            const hasExpiredCheckout = typeof Item.checkoutExpiresAt === 'number' &&
              Item.checkoutExpiresAt <= Date.now();
            const requiresReview = hasStalePrice || hasExpiredCheckout ||
              Item.status === 'PRICE_STALE' || Item.status === 'EXPIRED';

            if (!matches || requiresReview) {
              const invalidStatus = requiresReview ? 'PAYMENT_REQUIRES_REVIEW' : 'PAYMENT_AMOUNT_MISMATCH';
              await this.dynamoClient.send(
                new UpdateCommand({
                  TableName: this.transactionsTable,
                  Key: { paymentId: orderId },
                  ConditionExpression: '#status IN (:pending, :priceStale, :expired)',
                  UpdateExpression: 'SET #status = :mismatch, mpPaymentId = :stripeSessionId, updatedAt = :updatedAt REMOVE paymentUrl',
                  ExpressionAttributeNames: { '#status': 'status' },
                  ExpressionAttributeValues: {
                    ':pending': Item.status,
                    ':priceStale': 'PRICE_STALE',
                    ':expired': 'EXPIRED',
                    ':mismatch': invalidStatus,
                    ':stripeSessionId': session.id,
                    ':updatedAt': Date.now(),
                  },
                }),
              );

              this.logger.error(
                JSON.stringify({
                  event: 'STRIPE_WEBHOOK_PAYMENT_MISMATCH',
                  paymentId: session.id,
                  orderId,
                  expectedAmount: Item.amount,
                  paidAmount,
                  paidCurrency,
                  status: Item.status,
                  invalidStatus,
                }),
              );

              this.operationalEventsService?.emit({
                event: 'STRIPE_WEBHOOK_PAYMENT_MISMATCH',
                level: 'error',
                message: `Stripe payment ${session.id} does not match order ${orderId}`,
                userId: Item.userId,
                critical: true,
              });

              return { received: true };
            }

            // Normal flow: transition to PROCESSING and dispatch delivery
            await this.dynamoClient.send(
              new UpdateCommand({
                TableName: this.transactionsTable,
                Key: { paymentId: orderId },
                ConditionExpression: '#status IN (:pending, :priceStale, :expired)',
                UpdateExpression: 'SET #status = :processing, mpPaymentId = :stripeSessionId, updatedAt = :updatedAt',
                ExpressionAttributeNames: { '#status': 'status' },
                ExpressionAttributeValues: {
                  ':pending': Item.status,
                  ':priceStale': 'PRICE_STALE',
                  ':expired': 'EXPIRED',
                  ':processing': 'PROCESSING',
                  ':stripeSessionId': session.id,
                  ':updatedAt': Date.now(),
                },
              }),
            );

            const resolvedTemplateId = await this.billingService.resolveDeliveryTemplateId(resumeId, templateId);

            await this.billingService.dispatchOfferDelivery({
              orderId: orderId,
              mpPaymentId: session.id,
              userId: Item.userId!,
              email: email,
              resumeId: resumeId,
              amount: Item.amount!,
              requestId: `stripe_webhook_${session.id}`,
              templateId: resolvedTemplateId,
              offerId: Item.offerId ?? DEFAULT_OFFER_ID,
              deliverables: legacyDeliverables(Item.deliverables),
            });
          } catch (err: unknown) {
            if (
              typeof err === 'object' &&
              err !== null &&
              'name' in err &&
              err.name === 'ConditionalCheckFailedException'
            ) {
              this.logger.warn(`Stripe webhook: Transaction ${orderId} is already processing or processed.`);
            } else {
              this.logger.error('Stripe webhook processing error', err);
              throw err;
            }
          }
        }
      }
    }
    return { received: true };
  }
}
