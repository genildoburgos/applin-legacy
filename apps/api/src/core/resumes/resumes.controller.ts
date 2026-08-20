import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  UploadedFile,
  MaxFileSizeValidator,
  ParseFilePipe,
  ValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { GeneratePublicResumeDto } from './dto/generate-public-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumesService } from './resumes.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { AnalysisService } from './analysis.service';
import { ResumeEntity } from './entities/resume.entity';
import { PreviewResumeHtmlDto } from './dto/preview-resume-html.dto';
import { StartResumeExtractionDto } from './dto/start-resume-extraction.dto';
import { ResumeExtractionsService } from './resume-extractions.service';
import { CreatePublicDraftDto } from './dto/create-public-draft.dto';
import { FinalizePublicDraftDto } from './dto/finalize-public-draft.dto';

@ApiTags('resumes')
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly analysisService: AnalysisService,
    private readonly resumeExtractionsService: ResumeExtractionsService,
  ) {}

  @Post('public/extractions')
  @Throttle({
    default: {
      limit: 3,
      ttl: 3600000,
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Iniciar pre-extracao publica de curriculo',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'PDF, DOC ou DOCX (ate 5MB) - opcional se rawText for fornecido',
        },
        rawText: {
          type: 'string',
          description: 'Texto do curriculo - opcional se file for fornecido',
        },
        targetLanguage: {
          type: 'string',
          enum: ['pt', 'en', 'es'],
        },
        sourceLanguage: {
          type: 'string',
          enum: ['pt', 'en', 'es'],
        },
        sourceType: {
          type: 'string',
          enum: ['png', 'jpg', 'jpeg'],
          description: 'Tipo original quando rawText veio de OCR de imagem.',
        },
      },
      required: ['targetLanguage'],
    },
  })
  @ApiResponse({ status: 201, description: 'Pre-extracao iniciada' })
  async startPublicExtraction(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
        fileIsRequired: false,
      }),
    )
    file: Express.Multer.File | undefined,
    @Body(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    )
    body: StartResumeExtractionDto,
  ) {
    return this.resumeExtractionsService.start({
      fileBuffer: file?.buffer,
      mimeType: file?.mimetype,
      rawText: body.rawText,
      targetLanguage: body.targetLanguage,
      sourceLanguage: body.sourceLanguage,
      sourceType: body.sourceType,
    });
  }

  @Get('public/extractions/:id/status')
  @ApiOperation({ summary: 'Consultar status da pre-extracao publica' })
  @ApiResponse({ status: 200, description: 'Status retornado' })
  async getPublicExtractionStatus(
    @Param('id') id: string,
    @Headers('x-resume-extraction-token') extractionToken?: string,
  ) {
    return this.resumeExtractionsService.getPublicStatus(id, extractionToken);
  }

  @Get('public/extractions/:id')
  @ApiOperation({ summary: 'Obter resultado da pre-extracao publica' })
  @ApiResponse({ status: 200, description: 'Resultado da pre-extracao retornado' })
  async getPublicExtractionResult(
    @Param('id') id: string,
    @Headers('x-resume-extraction-token') extractionToken?: string,
  ) {
    return this.resumeExtractionsService.getPublicResult(id, extractionToken);
  }

  @Post('public/generate')
  @Throttle({
    default: {
      limit: 3,
      ttl: 3600000, // 3 requests per hour
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Gerar resumo completo sem autenticação (micro-saas)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: 'PDF, DOCX, PNG ou JPG (até 5MB) - opcional se rawText for fornecido' },
        rawText: { type: 'string', description: 'Texto copiado do currículo - opcional se file for fornecido' },
        jobDescription: { type: 'string', maxLength: 8000, description: 'Descrição da vaga' },
        targetLanguage: { type: 'string', enum: ['pt', 'en', 'es'], description: 'Idioma alvo' },
        email: { type: 'string', description: 'Email do usuário' },
        selectedTemplate: { type: 'string', description: 'Template selecionado' },
        extractionId: { type: 'string', description: 'ID opcional da pre-extracao' },
        extractionToken: { type: 'string', description: 'Token opcional da pre-extracao' },
        sourceType: { type: 'string', enum: ['upload', 'old_resume', 'from_scratch'] },
        structuredResumeData: { type: 'string', description: 'Dados estruturados do currículo criado do zero em JSON' },
        profession: { type: 'string' },
        situation: { type: 'string' },
        experienceType: { type: 'string' },
        resumeStatus: { type: 'string' },
        hasJob: { type: 'boolean' },
      },
      required: ['jobDescription', 'targetLanguage', 'email'],
    },
  })
  @ApiResponse({ status: 201, description: 'Resume generated' })
  async generatePublic(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
        fileIsRequired: false,
      }),
    )
    file: Express.Multer.File | undefined,
    @Body(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    )
    body: GeneratePublicResumeDto,
  ) {
    const {
      jobDescription,
      targetLanguage,
      rawText,
      email,
      selectedTemplate,
      consentGiven,
      attribution,
      extractionId,
      extractionToken,
      sourceType,
      structuredResumeData,
      profession,
      situation,
      experienceType,
      resumeStatus,
      hasJob,
    } = body;

    return this.resumesService.generatePublicResumeFromFileOrText(
      email,
      file?.buffer,
      file?.mimetype,
      rawText,
      jobDescription,
      targetLanguage,
      selectedTemplate,
      undefined, // requestId
      consentGiven ?? false,
      attribution,
      extractionId,
      extractionToken,
      structuredResumeData,
      { sourceType, profession, situation, experienceType, resumeStatus, hasJob },
    );
  }

  @Post('public/drafts')
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @ApiOperation({ summary: 'Criar draft público idempotente de currículo' })
  @ApiResponse({ status: 201, description: 'Draft persistido' })
  async createPublicDraft(@Body() dto: CreatePublicDraftDto) {
    return this.resumesService.createPublicDraft(dto);
  }

  @Post('public/:id/finalize')
  @ApiOperation({ summary: 'Enfileirar geração idempotente de draft público' })
  @ApiParam({ name: 'id', description: 'ID do draft público' })
  async finalizePublicDraft(
    @Param('id') id: string,
    @Body() dto: FinalizePublicDraftDto,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    return this.resumesService.finalizePublicDraft(id, dto, publicEditToken);
  }

  @Get('public/:id/status')
  @ApiOperation({ summary: 'Consultar status de geração de draft público' })
  @ApiParam({ name: 'id', description: 'ID do draft público' })
  async getPublicDraftStatus(
    @Param('id') id: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    return this.resumesService.getPublicDraftStatus(id, publicEditToken);
  }

  @Get('public/:id/recovery')
  @ApiOperation({ summary: 'Recuperar sessão persistida de draft público' })
  @ApiParam({ name: 'id', description: 'ID estável do draft público' })
  async recoverPublicDraft(
    @Param('id') id: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    return this.resumesService.recoverPublicDraft(id, publicEditToken);
  }

  @Get('public/:id')
  @ApiOperation({ summary: 'Obter dados de currículo público para retomar checkout' })
  @ApiParam({ name: 'id', description: 'ID do currículo público' })
  @ApiResponse({ status: 200, description: 'Dados do currículo público retornados.' })
  async getPublic(
    @Param('id') id: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    return this.resumesService.getPublicResume(id, publicEditToken);
  }

  @Get('public/:id/access')
  @ApiOperation({ summary: 'Obter permissões públicas do currículo' })
  @ApiParam({ name: 'id', description: 'ID do currículo público' })
  async getPublicAccess(
    @Param('id') id: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    return this.resumesService.getPublicResumeAccess(id, publicEditToken);
  }

  @Post('public/:id/preview-html')

  @ApiOperation({
    summary: 'Gerar HTML de preview para currículos públicos',
  })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 201, description: 'HTML de preview gerado.' })
  @ApiResponse({ status: 403, description: 'Token inválido ou ausente' })
  async previewPublicHtml(
    @Param('id') resumeId: string,
    @Body() dto: PreviewResumeHtmlDto,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    await this.resumesService.assertPublicResumeAccess(resumeId, publicEditToken);
    return this.pdfRendererService.previewPublicHtmlFromResume(
      resumeId,
      dto.templateId,
      dto.resumeData,
    );
  }

  @Patch('public/:id')
  @ApiOperation({ summary: 'Update public resume data' })
  @ApiParam({ name: 'id' })
  async updatePublic(
    @Param('id') id: string,
    @Body() dto: UpdateResumeDto,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    const updatedResume = await this.resumesService.updatePublicWithToken(
      id,
      dto,
      publicEditToken,
    );
    return this.sanitizeResume(updatedResume);
  }

  private sanitizeResume(
    resume: ResumeEntity,
  ): Omit<
    ResumeEntity,
    'pdfKey' | 'pdfUrl' | 'publicEditTokenHash' | 'publicEditTokenIssuedAt'
  > {
    const {
      pdfKey: _pdfKey,
      pdfUrl: _pdfUrl,
      publicEditTokenHash: _publicEditTokenHash,
      publicEditTokenIssuedAt: _publicEditTokenIssuedAt,
      ...safeResume
    } = resume;
    return safeResume;
  }
}
