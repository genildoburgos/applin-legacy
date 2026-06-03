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
import type { Request } from 'express';
import { GeneratePublicResumeDto } from './dto/generate-public-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumesService } from './resumes.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { AnalysisService } from './analysis.service';
import { ResumeEntity } from './entities/resume.entity';
import { PreviewResumeHtmlDto } from './dto/preview-resume-html.dto';

@ApiTags('resumes')
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly analysisService: AnalysisService,
  ) {}

  @Post('public/generate')
  @Throttle({
    default: {
      limit: 3,
      ttl: 3600000, // 3 per hour per IP for micro-saas
      getTracker: (req: Request) => req.ip ?? 'unknown',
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
        file: { type: 'string', format: 'binary', description: 'PDF ou DOCX (até 5MB) - opcional se rawText for fornecido' },
        rawText: { type: 'string', description: 'Texto copiado do currículo - opcional se file for fornecido' },
        jobDescription: { type: 'string', maxLength: 8000, description: 'Descrição da vaga' },
        targetLanguage: { type: 'string', enum: ['pt', 'en', 'es'], description: 'Idioma alvo' },
        email: { type: 'string', description: 'Email do usuário' },
        selectedTemplate: { type: 'string', description: 'Template selecionado' },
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
    const { jobDescription, targetLanguage, rawText, email, selectedTemplate, consentGiven } = body;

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
    );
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
