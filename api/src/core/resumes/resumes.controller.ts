import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { GenerateResumeFromFileDto } from './dto/generate-resume-from-file.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumesService } from './resumes.service';
import { ResumeEntity } from './entities/resume.entity';

@ApiTags('resumes')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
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
    // Validate ownership: verify candidateId belongs to authenticated user
    const profile = await this.candidateProfilesService.getById(dto.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException('Not allowed to create resume for this candidate');
    }

    return this.resumesService.create(dto);
  }

  @Get('candidate/:candidateId')
  @ApiOperation({ summary: 'List resumes by candidate id' })
  @ApiParam({ name: 'candidateId' })
  @ApiResponse({ status: 200, description: 'Resumes list loaded' })
  async findByCandidateId(
    @Req() req: Request,
    @Param('candidateId') candidateId: string,
  ) {
    const authUser = req.user as { id: string };
    const profile = await this.candidateProfilesService.getById(candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException(
        'Not allowed to access resumes for this candidate',
      );
    }

    const resumes = await this.resumesService.findByCandidateId(candidateId);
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
  @ApiOperation({
    summary: 'Gerar variante otimizada para ATS (Gemini)',
    description:
      'Usa masterData persistido em candidate_profiles como fonte de verdade. O campo resumeData no body é legado (override). Exige jobDescription e targetLanguage (pt | en | es). Consome 1 crédito; vaga e currículo podem estar em idiomas diferentes do targetLanguage.',
  })
  @ApiResponse({ status: 201, description: 'Resume variant created' })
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
        jobDescription: { type: 'string', description: 'Descrição da vaga' },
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
    @Body() body: any,
  ) {
    const authUser = req.user as { id: string };
    const headerValue = req.headers['x-request-id'];
    const requestId =
      typeof headerValue === 'string'
        ? headerValue
        : Array.isArray(headerValue)
          ? headerValue[0]
          : undefined;

    const jobDescription = body.jobDescription as string;
    const targetLanguage = body.targetLanguage as 'pt' | 'en' | 'es';
    const rawText = body.rawText as string | undefined;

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

  @Patch(':resumeId/unlock')
  @HttpCode(200)
  @ApiOperation({
    summary:
      'Desbloqueia currículo FREE para PREMIUM consumindo 1 Applin Coin',
  })
  @ApiParam({ name: 'resumeId' })
  @ApiResponse({ status: 200, description: 'Resume unlocked' })
  async unlock(@Req() req: Request, @Param('resumeId') resumeId: string) {
    const authUser = req.user as { id: string };
    const updatedResume = await this.resumesService.unlockResume(
      resumeId,
      authUser.id,
    );
    return this.sanitizeResume(updatedResume);
  }

  private sanitizeResume(
    resume: ResumeEntity,
  ): Omit<ResumeEntity, 'pdfKey' | 'pdfUrl'> {
    const { pdfKey, pdfUrl, ...safeResume } = resume;
    return safeResume;
  }
}
