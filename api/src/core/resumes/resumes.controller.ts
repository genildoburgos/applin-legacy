import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { GenerateResumePdfDto } from './dto/generate-resume-pdf.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumePdfService } from './pdf/resume-pdf.service';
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
    private readonly resumePdfService: ResumePdfService,
  ) {}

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

  @Post(':id/generate-pdf')
  @ApiOperation({ summary: 'Generate resume PDF for an existing resume' })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 201, description: 'PDF generated successfully' })
  async generatePdf(
    @Req() req: Request,
    @Param('id') resumeId: string,
    @Body() dto: GenerateResumePdfDto,
  ) {
    const authUser = req.user as { id: string };
    return this.resumePdfService.generateFromResume(
      resumeId,
      authUser.id,
      dto.expiresInSeconds,
    );
  }

  @Post(':id/render-pdf')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Render resume PDF for an existing resume (legacy alias)',
  })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 200, description: 'PDF rendered successfully' })
  async renderPdf(
    @Req() req: Request,
    @Param('id') resumeId: string,
    @Body() dto: GenerateResumePdfDto,
  ) {
    const authUser = req.user as { id: string };
    return this.resumePdfService.generateFromResume(
      resumeId,
      authUser.id,
      dto.expiresInSeconds,
    );
  }

  private sanitizeResume(
    resume: ResumeEntity,
  ): Omit<ResumeEntity, 'pdfKey' | 'pdfUrl'> {
    const { pdfKey, pdfUrl, ...safeResume } = resume;
    return safeResume;
  }
}
