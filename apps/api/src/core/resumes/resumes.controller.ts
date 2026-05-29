import { Public } from '../auth/public.decorator';
import {
  Body,
  Controller,
  Delete,
  Headers,
  ForbiddenException,
  Get,
  HttpCode,
  ExecutionContext,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  MaxFileSizeValidator,
  ParseFilePipe,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiUnauthorizedResponse,
  ApiQuery,
  ApiResponse,
  ApiTooManyRequestsResponse,
  ApiTags,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { GenerateResumeFromFileDto } from './dto/generate-resume-from-file.dto';
import { GeneratePublicResumeDto } from './dto/generate-public-resume.dto';
import { GetResumeDownloadUrlQueryDto } from './dto/get-resume-download-url-query.dto';
import { ListResumesQueryDto } from './dto/list-resumes-query.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumesService } from './resumes.service';
import { AnalysisService } from './analysis.service';
import { ResumeEntity } from './entities/resume.entity';
import { RenderResumePdfDto } from './dto/render-resume-pdf.dto';
import { RenderResumePdfResponseDto } from './dto/render-resume-pdf-response.dto';
import { ErrorResponseDto } from '../../common/dto/error-response.dto';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { PreviewResumeHtmlDto } from './dto/preview-resume-html.dto';

@ApiTags('resumes')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly analysisService: AnalysisService,
  ) { }

  @Post()
  @ApiOperation({
    summary: 'Criar variante de currículo manualmente (sem IA)',
    description:
      'Persiste um snapshot JSON já definido pelo cliente. Otimização via Gemini: POST /resumes/generate.',
  })
  @ApiResponse({ status: 201, description: 'Resume created' })
  async create(@Req() req: Request, @Body() dto: CreateResumeDto) {
    const authUser = req.user as { id: string };
    return this.resumesService.createForAuthenticatedUser(authUser.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List resumes by authenticated user' })
  @ApiResponse({ status: 400, description: 'Invalid limit query parameter' })
  @ApiResponse({ status: 200, description: 'Resumes list loaded' })
  async findMine(@Req() req: Request, @Query() query: ListResumesQueryDto) {
    const authUser = req.user as { id: string };
    const resumes = await this.resumesService.findByUserId(authUser.id, query.limit);
    return resumes.map((resume) => this.sanitizeResume(resume));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resume by id' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Resume loaded' })
  async findOne(@Req() req: Request, @Param('id') id: string) {
    const authUser = req.user as { id: string };
    const resume = await this.resumesService.findOne(id);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException('Not allowed to access this resume');
    }

    return this.sanitizeResume(resume);
  }

  @Get(':id/analysis')
  @ApiOperation({
    summary: 'Get analysis for a resume',
    description: 'Returns the alignment analysis generated during resume creation.',
  })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 200, description: 'Analysis loaded' })
  @ApiNotFoundResponse({ description: 'Resume or analysis not found' })
  @ApiForbiddenResponse({ description: 'Not allowed to access this analysis' })
  async getAnalysis(@Req() req: Request, @Param('id') id: string) {
    const authUser = req.user as { id: string };

    // Ownership validation
    const resume = await this.resumesService.findOne(id);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException('Not allowed to access this analysis');
    }

    // Fetch analysis
    const analysis = await this.analysisService.getByResumeId(id);
    if (!analysis) {
      throw new NotFoundException('Analysis not found for this resume');
    }

    return analysis;
  }

  @Post(':id/pdf')
  @ApiOperation({
    summary: 'Gerar PDF do currículo',
    description:
      'Renderiza (ou reaproveita, se já estiver atualizado) o PDF do currículo e persiste no S3. O download deve ser feito via /resumes/:id/download-url.',
  })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiCreatedResponse({
    description: 'PDF gerado com sucesso.',
    type: RenderResumePdfResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Corpo da requisição inválido.',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Não autenticado.',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Sem permissão para gerar o PDF deste currículo.',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Perfil de candidato não encontrado.',
    type: ErrorResponseDto,
  })
  @ApiTooManyRequestsResponse({
    description: 'Limite de requisições excedido.',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Falha interna ao gerar o PDF.',
    type: ErrorResponseDto,
  })
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async generatePdf(
    @Req() req: Request,
    @Param('id') resumeId: string,
    @Body() dto: RenderResumePdfDto,
  ): Promise<RenderResumePdfResponseDto> {
    const authUser = req.user as { id: string };
    return this.pdfRendererService.generateFromResume(
      resumeId,
      authUser.id,
      dto.templateId,
    );
  }

  @Post(':id/preview-html')
  @ApiOperation({
    summary: 'Gerar HTML de preview fiel ao renderer de PDF',
    description:
      'Renderiza o template com as mesmas strategies do PDF. Pode receber override de resumeData sem persistência.',
  })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 201, description: 'HTML de preview gerado.' })
  async previewHtml(
    @Req() req: Request,
    @Param('id') resumeId: string,
    @Body() dto: PreviewResumeHtmlDto,
  ) {
    const authUser = req.user as { id: string };
    return this.pdfRendererService.previewHtmlFromResume(
      resumeId,
      authUser.id,
      dto.templateId,
      dto.resumeData,
    );
  }

  @Get(':id/download-url')
  @ApiOperation({ summary: 'Get private generated resume download URL' })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiQuery({
    name: 'expiresInSeconds',
    required: false,
    description: 'Tempo de expiração da URL assinada (60..3600).',
  })
  @ApiQuery({
    name: 'disposition',
    required: false,
    enum: ['inline', 'attachment'],
    description: 'inline abre no navegador; attachment força download.',
  })
  @ApiResponse({ status: 200, description: 'Presigned URL generated' })
  async getDownloadUrl(
    @Req() req: Request,
    @Param('id') id: string,
    @Query() query: GetResumeDownloadUrlQueryDto,
  ) {
    const authUser = req.user as { id: string };
    return this.resumesService.getGeneratedPdfDownloadUrl(
      authUser.id,
      id,
      query.expiresInSeconds,
      query.disposition,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update resume data' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Resume updated' })
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateResumeDto,
  ) {
    const authUser = req.user as { id: string };
    const resume = await this.resumesService.findOne(id);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException('Not allowed to update this resume');
    }

    const updatedResume = await this.resumesService.update(id, dto);
    return this.sanitizeResume(updatedResume);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete resume by id',
    description:
      'Remove um currículo do dashboard após validar ownership do perfil do usuário autenticado.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 204, description: 'Resume deleted' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Resume or candidate profile not found' })
  async remove(@Req() req: Request, @Param('id') id: string): Promise<void> {
    const authUser = req.user as { id: string };
    const resume = await this.resumesService.findOne(id);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException('Not allowed to delete this resume');
    }

    await this.resumesService.remove(id);
  }

  @Post('generate')
  @Throttle({
    default: {
      limit: 5,
      ttl: 60000,
      getTracker: (req: Request) => {
        const authUser = req.user as { id?: string } | undefined;
        return authUser?.id ?? req.ip ?? 'unknown';
      },
      generateKey: (_context: ExecutionContext, tracker: string, throttlerName: string) =>
        `${throttlerName}:${tracker}`,
    },
  })
  @ApiOperation({
    summary: 'Gerar variante otimizada para ATS (Gemini)',
    description:
      'Usa masterData persistido em candidate_profiles como fonte de verdade. O campo resumeData no body é legado (override). Exige jobDescription e targetLanguage (pt | en | es). Consome 1 crédito; vaga e currículo podem estar em idiomas diferentes do targetLanguage.',
  })
  @ApiResponse({ status: 201, description: 'Resume variant created' })
  @ApiTooManyRequestsResponse({
    description: 'Limite rigoroso de 3 requisições por minuto por usuário/IP.',
  })
  async generate(@Req() req: Request, @Body() dto: GenerateResumeDto) {
    const authUser = req.user as { id: string };
    const headerValue = req.headers['x-request-id'];
    const requestId =
      typeof headerValue === 'string'
        ? headerValue
        : Array.isArray(headerValue)
          ? headerValue[0]
          : undefined;
    return this.resumesService.createAtsResume(authUser.id, dto, requestId);
  }

  @Post('generate-from-file')
  @Throttle({
    default: {
      limit: 5,
      ttl: 60000,
      getTracker: (req: Request) => {
        const authUser = req.user as { id?: string } | undefined;
        return authUser?.id ?? req.ip ?? 'unknown';
      },
      generateKey: (_context: ExecutionContext, tracker: string, throttlerName: string) =>
        `${throttlerName}:${tracker}`,
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Gerar resumo completo (arquivo/texto → extração → geração)',
    description:
      'Fluxo único: upload PDF/DOCX ou texto copiado, descrição de vaga, idioma. Extrai via IA automaticamente, atualiza perfil e gera resumo pronto em um só clique. Consome 1 crédito.',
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
      },
      required: ['jobDescription', 'targetLanguage'],
    },
  })
  @ApiResponse({ status: 201, description: 'Resume generated from file' })
  async generateFromFile(
    @Req() req: Request,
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
    body: GenerateResumeFromFileDto,
  ) {
    const authUser = req.user as { id: string };
    const headerValue = req.headers['x-request-id'];
    const requestId =
      typeof headerValue === 'string'
        ? headerValue
        : Array.isArray(headerValue)
          ? headerValue[0]
          : undefined;

    const { jobDescription, targetLanguage, rawText } = body;

    return this.resumesService.generateResumeFromFileOrText(
      authUser.id,
      file?.buffer,
      file?.mimetype,
      rawText,
      jobDescription,
      targetLanguage,
      requestId,
    );
  }

  @Public()
  @Post('public/generate')
  @Throttle({
    default: {
      limit: 3,
      ttl: 3600000, // 3 por hora por IP para o micro-saas
      getTracker: (req: Request) => req.ip ?? 'unknown',
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Gerar resumo completo sem autenticação (micro-saas)',
  })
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
    const { jobDescription, targetLanguage, rawText, email, selectedTemplate } = body;

    return this.resumesService.generatePublicResumeFromFileOrText(
      email,
      file?.buffer,
      file?.mimetype,
      rawText,
      jobDescription,
      targetLanguage,
      selectedTemplate,
    );
  }

  @Public()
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

  @Public()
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
