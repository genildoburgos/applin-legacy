import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { EmailCampaignsService } from './email-campaigns.service';
import { EmailCampaignStatsDto } from './dto/email-campaign-stats.dto';
import { EmailCampaignRecord, EmailCampaignType } from './entities/email-campaign-record.entity';
import { RecoveryEmailEnricher } from './recovery-email-enricher/recovery-email-enricher.service';
import { MailService } from '../../infrastructure/mail/mail.service';

interface TestRecoveryBody {
  resumeId: string;
  email: string;
}

interface TestAllEmailsBody {
  email: string;
  resumeId?: string;
}

interface TestRecoveryResult {
  type: string;
  success: boolean;
  error?: string;
}

@ApiTags('admin-email-campaigns')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/email-campaigns')
export class AdminEmailCampaignsController {
  constructor(
    private readonly emailCampaignsService: EmailCampaignsService,
    private readonly recoveryEmailEnricher: RecoveryEmailEnricher,
    private readonly mailService: MailService,
  ) {}

  @Get('stats')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Obter estatísticas agregadas das campanhas de e-mail de recuperação' })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas recuperadas com sucesso.',
    type: EmailCampaignStatsDto,
  })
  async getStats(): Promise<EmailCampaignStatsDto> {
    return this.emailCampaignsService.getStats();
  }

  @Get('list')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Listar registros de campanhas de e-mail com paginação cursor-based' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Máximo de registros por página (padrão: 50, máx: 100)' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor opaco de paginação (base64 do LastEvaluatedKey)' })
  @ApiResponse({
    status: 200,
    description: 'Lista de registros retornada com sucesso.',
  })
  async listRecent(
    @Query('limit') limitParam?: string,
    @Query('cursor') cursor?: string,
  ): Promise<{ items: Partial<EmailCampaignRecord>[]; cursor: string | null }> {
    const limit = Math.min(Math.max(parseInt(limitParam ?? '50', 10) || 50, 1), 100);
    return this.emailCampaignsService.listRecent(limit, cursor);
  }

  @Post('test-recovery')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Enviar todos os 5 e-mails de recovery personalizados para um e-mail de teste',
  })
  @ApiResponse({ status: 200, description: 'Resultado de cada envio.' })
  async testRecoveryEmails(
    @Body() body: TestRecoveryBody,
  ): Promise<{ personalizedData: unknown; results: TestRecoveryResult[] }> {
    const { resumeId, email } = body;

    // Enrich personalized data
    const personalizedData =
      await this.recoveryEmailEnricher.enrichRecoveryEmailData(resumeId);

    const types: EmailCampaignType[] = [
      'paywall_recovery_1',
      'paywall_recovery_2',
      'paywall_recovery_3',
      'paywall_recovery_4',
      'paywall_recovery_5',
      'paid_customer_usage_check',
      'paid_customer_feedback',
      'paid_customer_testimonial_request',
      'paid_customer_repurchase_soft',
      'paid_customer_reactivation',
    ];

    const results: TestRecoveryResult[] = [];

    for (const type of types) {
      try {
        await this.mailService.sendPaywallRecoveryEmail({
          id: `test_${type}_${Date.now()}`,
          to: email,
          resumeId,
          candidateName: 'Teste Admin',
          generatedAt: new Date(),
          type,
          personalizedData,
        });
        results.push({ type, success: true });
      } catch (err) {
        results.push({
          type,
          success: false,
          error: err instanceof Error ? err.message : 'unknown',
        });
      }

      // Small delay between sends to respect rate limits
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    return { personalizedData, results };
  }

  @Post('test-all-emails')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({
    summary: 'Enviar todos os tipos de e-mail (transacionais e de marketing/lead) para um e-mail de teste (delivery, pedido, lead capture)',
  })
  @ApiResponse({ status: 200, description: 'Resultado de cada envio.' })
  async testAllEmails(
    @Body() body: TestAllEmailsBody,
  ): Promise<{ results: TestRecoveryResult[] }> {
    const { email, resumeId } = body;
    const results: TestRecoveryResult[] = [];

    // 1. E-mail de Entrega (Micro SaaS Delivery)
    try {
      await this.mailService.sendMicroSaasDeliveryEmail({
        to: email,
        resumeDownloadUrl: 'https://example.com/test-resume.pdf',
        docxDownloadUrl: 'https://example.com/test-resume.docx',
        jobDescription: 'Desenvolvedor Backend Sênior — Node.js, NestJS, AWS, Docker, PostgreSQL. Experiência com microsserviços e CI/CD.',
        atsReport: {
          alignmentScore: 78,
          strengths: [
            'Forte experiência com Node.js e NestJS',
            'Conhecimento sólido em arquitetura de microsserviços',
          ],
          attentionPoints: [
            'Certificações AWS não mencionadas',
            'Experiência com Docker poderia ter mais destaque',
          ],
          improvements: [
            { title: 'Adicionar certificações', description: 'Inclua certificações AWS relevantes para aumentar a compatibilidade.' },
            { title: 'Quantificar resultados', description: 'Adicione métricas concretas às experiências profissionais.' },
          ],
          recommendations: [
            'Destacar projetos com microsserviços na seção de experiência',
            'Incluir palavras-chave de CI/CD no resumo profissional',
          ],
        },
      });
      results.push({ type: 'micro_saas_delivery', success: true });
    } catch (err) {
      results.push({ type: 'micro_saas_delivery', success: false, error: err instanceof Error ? err.message : 'unknown' });
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));

    // 2. E-mail de Pedido Criado (Order Created)
    try {
      await this.mailService.sendOrderCreatedEmail({
        to: email,
        orderId: `test_order_${Date.now()}`,
        orderPageUrl: 'https://applin.com.br/pedido/test-order-123',
        paymentUrl: 'https://www.mercadopago.com.br/checkout/test',
      });
      results.push({ type: 'order_created', success: true });
    } catch (err) {
      results.push({ type: 'order_created', success: false, error: err instanceof Error ? err.message : 'unknown' });
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));

    // 3. E-mail de Marketing: Captura de Lead (Modelo Grátis)
    try {
      await this.mailService.sendLeadCaptureEmail({
        to: email,
        downloadUrl: 'https://example.com/template-ats-friendly.docx',
        canvasUrl: 'https://applin.com.br/canvas',
      });
      results.push({ type: 'marketing_lead_capture', success: true });
    } catch (err) {
      results.push({ type: 'marketing_lead_capture', success: false, error: err instanceof Error ? err.message : 'unknown' });
    }

    return { results };
  }
}
