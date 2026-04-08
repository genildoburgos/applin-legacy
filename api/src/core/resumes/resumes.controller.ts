import {
  Body,
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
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
import { OptimizationAgentService } from '../../ai/optimization-agent.service';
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
    private readonly optimizationAgent: OptimizationAgentService,
    private readonly resumePdfService: ResumePdfService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a resume variant for a candidate' })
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
    summary: 'Generate an ATS-optimized resume using AI',
  })
  @ApiResponse({ status: 201, description: 'Workflow started' })
  async generate(@Req() req: Request, @Body() dto: GenerateResumeDto) {
    const authUser = req.user as { id: string };
    const profile =
      dto.candidateId != null
        ? await this.candidateProfilesService.getById(dto.candidateId)
        : await this.candidateProfilesService.getByUserId(authUser.id);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUser.id) {
      throw new ForbiddenException(
        'Not allowed to generate resume for this candidate',
      );
    }

    const resumeData = dto.resumeData ?? profile.masterData ?? {};

    if (!dto.jobDescription) {
      throw new BadRequestException(
        'PDF generation is no longer supported in runtime (n8n removed).',
      );
    }

    const optimized = await this.optimizationAgent.optimize({
      candidateId: profile.id,
      jobDescription: dto.jobDescription,
      resumeData,
    });

    const resume = await this.resumesService.create({
      candidateId: profile.id,
      data: optimized.resumeData,
      jobDescription: dto.jobDescription,
    });

    return {
      candidateId: profile.id,
      resumeId: resume.id,
      warnings: optimized.warnings,
    };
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

  private sanitizeResume(
    resume: ResumeEntity,
  ): Omit<ResumeEntity, 'pdfKey' | 'pdfUrl'> {
    const { pdfKey, pdfUrl, ...safeResume } = resume;
    return safeResume;
  }
}
