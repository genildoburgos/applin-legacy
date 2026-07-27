import { Injectable, InternalServerErrorException, Logger, BadRequestException, Inject } from '@nestjs/common';
import Stripe from 'stripe';
import * as crypto from 'crypto';
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { BillingService } from './billing.service';
import { ResumesService } from '../resumes/resumes.service';
import { CreatePublicCheckoutDto } from './dto/create-public-checkout.dto';
import { Request } from 'express';
import { MailService } from '../../infrastructure/mail/mail.service';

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

    const frontendBaseUrl =
      process.env.FRONTEND_URL ??
      process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
      'http://localhost:3001';

    const successUrl = new URL(`/pedido/${orderId}`, frontendBaseUrl).toString();
    const cancelUrl = new URL(`/pedido/${orderId}?status=failure`, frontendBaseUrl).toString();

    const rawPrice = parseFloat(process.env.STRIPE_MICRO_SAAS_PRICE_USD ?? '');
    const usdPrice = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 9.90;
    const usdPriceCents = Math.round(usdPrice * 100);

    // Currency used in Stripe checkout.
    // Use 'brl' if your Stripe account is registered in Brazil and you want to
    // accept Brazilian cards. Use 'usd' for international billing.
    const stripeCurrency = (process.env.STRIPE_CURRENCY ?? 'usd').toLowerCase();

    await this.billingService.tryCreateTransactionRecord({
      paymentId: orderId,
      userId: checkoutContext.publicUserId,
      credits: 0,
      packageId: 'micro_saas',
      packageTitle: 'Micro SaaS Resume (Stripe)',
      status: 'PENDING',
      resumeId: dto.resumeId,
      isMicroSaas: true,
      provider: 'stripe',
      email: ownerEmail,
      amount: usdPrice,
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
              currency: stripeCurrency,
              product_data: {
                name: 'Applin ATS Resume (PDF + DOCX + ATS Report)',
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
        },
      });

      if (!session.url) {
        throw new InternalServerErrorException('No session URL returned from Stripe');
      }

      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.transactionsTable,
          Key: { paymentId: orderId },
          UpdateExpression: 'SET paymentUrl = :paymentUrl, updatedAt = :updatedAt',
          ExpressionAttributeValues: {
            ':paymentUrl': session.url,
            ':updatedAt': Date.now(),
          },
        }),
      );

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
    } catch (err) {
      const skipValidation = process.env.SKIP_STRIPE_WEBHOOK_SECRET === '1';
      if (skipValidation) {
        this.logger.warn(`Signature verification failed, but SKIP_STRIPE_WEBHOOK_SECRET is active. Bypassing... Error: ${(err as Error).message}`);
        event = JSON.parse(body.toString()) as Stripe.Event;
      } else {
        this.logger.error(`Webhook signature verification failed: ${(err as Error).message}`);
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
            await this.dynamoClient.send(
              new UpdateCommand({
                TableName: this.transactionsTable,
                Key: { paymentId: orderId },
                ConditionExpression: '#status = :pending',
                UpdateExpression: 'SET #status = :processing, mpPaymentId = :stripeSessionId, updatedAt = :updatedAt',
                ExpressionAttributeNames: { '#status': 'status' },
                ExpressionAttributeValues: {
                  ':pending': 'PENDING',
                  ':processing': 'PROCESSING',
                  ':stripeSessionId': session.id,
                  ':updatedAt': Date.now(),
                },
              }),
            );

            const { Item } = await this.dynamoClient.send(
              new GetCommand({
                TableName: this.transactionsTable,
                Key: { paymentId: orderId },
              }),
            );

            const resolvedTemplateId = await this.billingService.resolveDeliveryTemplateId(resumeId, templateId);
            
            const webhookUsdPrice = parseFloat(process.env.STRIPE_MICRO_SAAS_PRICE_USD ?? '');
            const deliveryAmount = Number.isFinite(webhookUsdPrice) && webhookUsdPrice > 0 ? webhookUsdPrice : 9.90;

            await this.billingService.deliverMicroSaasProduct({
              orderId: orderId,
              mpPaymentId: session.id,
              userId: Item?.userId,
              email: email,
              resumeId: resumeId,
              amount: deliveryAmount,
              requestId: `stripe_webhook_${session.id}`,
              templateId: resolvedTemplateId,
            });
          } catch (err: any) {
            if (err.name === 'ConditionalCheckFailedException') {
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
