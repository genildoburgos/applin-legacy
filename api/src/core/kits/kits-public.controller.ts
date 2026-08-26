import {
  Body,
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Param,
  UploadedFile,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { KitCandidatePipelineService } from './kit-candidate-pipeline.service';
import { CreateKitPublicCandidateDto } from './dto/create-kit-public-candidate.dto';
import { TestKitCandidateDto } from './dto/test-kit-candidate.dto';
import { DeliveryService } from './delivery.service';
import { resolveServiceProductSnapshot } from '../billing/catalog/product.catalog';

@ApiTags('kits', 'services')
@Controller('kits/public')
export class KitsPublicController {
  constructor(
    private readonly pipeline: KitCandidatePipelineService,
    private readonly delivery: DeliveryService,
  ) {}

  @Post('resumes')
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @UseInterceptors(FileInterceptor('file'))
  async createCandidate(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
        fileIsRequired: false,
      }),
    )
    file: Express.Multer.File | undefined,
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    body: CreateKitPublicCandidateDto,
  ) {
    const result = await this.pipeline.create({
      email: body.email,
      rawText: body.rawText,
      fileBuffer: file?.buffer,
      mimeType: file?.mimetype,
      jobDescription: body.jobDescription?.trim() || undefined,
      targetLanguage: body.targetLanguage,
    });

    return {
      resumeId: result.resumeId,
      kitId: null,
      status: 'READY',
      data: result.data,
      analysis: null,
      warnings: result.warnings,
    };
  }

  @Post('test-candidature')
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @ApiOperation({
    summary: 'Testar geração e envio de qualquer serviço ou kit',
    description:
      'Endpoint manual para testar o fluxo final sem checkout ou pagamento. ' +
      'Cria o snapshot do currículo, executa os agentes conforme o plano, gera os arquivos, ' +
      'anexa os arquivos PDF/DOCX e envia o e-mail para o endereço informado. Não há link S3 na entrega. ' +
      'Envie rawText ou file. Para produtos de candidatura e entrevista, informe também jobDescription.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Dados do candidato e currículo base. O campo file é opcional quando rawText for informado.',
    schema: {
      type: 'object',
      required: ['email', 'targetLanguage', 'productId'],
      properties: {
        email: { type: 'string', format: 'email', example: 'candidato@exemplo.com' },
        file: { type: 'string', format: 'binary', description: 'Arquivo PDF, DOCX ou TXT do currículo base.' },
        rawText: { type: 'string', example: 'Nome do candidato\nExperiência profissional...' },
        jobDescription: { type: 'string', example: 'Vaga de desenvolvedor backend com Node.js e AWS.' },
        targetLanguage: { type: 'string', enum: ['pt', 'en', 'es'], default: 'pt' },
        productId: { type: 'string', enum: ['RESUME_OPTIMIZATION', 'RESUME_PDF', 'RESUME_ADAPTATION', 'COVER_LETTER', 'APPLICATION_MATERIALS', 'INTERVIEW_PREPARATION', 'APPLICATION_KIT', 'INTERVIEW_KIT'], default: 'APPLICATION_KIT', description: 'Produto individual ou kit que será executado.' },
        planId: { type: 'string', enum: ['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'], description: 'Campo legado. Use productId em novos testes.' },
      },
    },
  })
  @ApiResponse({ status: 202, description: 'Kit aceito para processamento assíncrono.' })
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file'))
  async testCandidature(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    body: TestKitCandidateDto,
  ) {
    const productId = body.productId ?? body.planId ?? 'APPLICATION_KIT';
    const product = resolveServiceProductSnapshot(productId);
    const jobDescription = body.jobDescription?.trim() || undefined;
    if (product.requiresJobDescription && !jobDescription) {
      throw new BadRequestException(`jobDescription é obrigatório para o produto ${product.productId}`);
    }
    const snapshot = await this.pipeline.create({
      email: body.email,
      rawText: body.rawText,
      fileBuffer: file?.buffer,
      mimeType: file?.mimetype,
      jobDescription,
      targetLanguage: body.targetLanguage,
      plan: productId === 'CURRICULUM_PRO' ? 'FREE' : 'PREMIUM',
    });
    const orderId = `test_${snapshot.resumeId}`;
    const kit = await this.delivery.enqueueKitDelivery({
      orderId,
      userId: snapshot.resumeId,
      email: body.email.trim().toLowerCase(),
      resumeId: snapshot.resumeId,
      planId: productId,
      targetLanguage: body.targetLanguage,
      jobDescription,
    });

    return {
      test: true,
      paid: false,
      orderId,
      resumeId: snapshot.resumeId,
      kitId: kit.kitId,
      planId: productId,
      productId,
      status: kit.status,
      emailSent: false,
      progressUrl: `/kits/public/${kit.kitId}`,
      materials: [],
    };
  }

  @Get(':kitId')
  @ApiOperation({
    summary: 'Consultar geração e entrega do serviço',
    description: 'Use o kitId retornado pelo endpoint de teste. Quando status for COMPLETED, os materiais foram gerados e o e-mail de entrega foi processado; FAILED indica que a entrega não foi concluída.',
  })
  @ApiResponse({ status: 200, description: 'Progresso, materiais gerados e artefatos de entrega.' })
  async getProgress(@Param('kitId') kitId: string) {
    const kit = await this.delivery.getKitProgress(kitId);
    const entries = Object.entries(kit.materials);
    const completed = entries.filter(([, material]) => material.status === 'COMPLETED').length;
    const failed = entries.filter(([, material]) => material.status === 'FAILED').length;
    return { kitId: kit.kitId, status: kit.status, progress: { total: entries.length, completed, failed, percentage: entries.length ? Math.round((completed / entries.length) * 100) : 0 }, materials: kit.materials, artifacts: kit.artifacts ?? {} };
  }
}
