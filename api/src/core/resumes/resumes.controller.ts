import {
  Body,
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
import { v4 as uuidv4 } from 'uuid';
import { AuthGuard } from '../auth/guard/auth.guard';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { N8nOrchestrationService } from '../orchestration/n8n-orchestration.service';
import { WorkflowExecutionsService } from '../workflow-executions/workflow-executions.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumesService } from './resumes.service';

@ApiTags('resumes')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly workflowExecutionsService: WorkflowExecutionsService,
    private readonly n8nOrchestrationService: N8nOrchestrationService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a resume variant for a candidate' })
  @ApiResponse({ status: 201, description: 'Resume created' })
  create(@Body() dto: CreateResumeDto) {
    return this.resumesService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resume by id' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Resume loaded' })
  findOne(@Param('id') id: string) {
    return this.resumesService.findOne(id);
  }

  @Get('candidate/:candidateId')
  @ApiOperation({ summary: 'List resumes by candidate id' })
  @ApiParam({ name: 'candidateId' })
  @ApiResponse({ status: 200, description: 'Resumes list loaded' })
  findByCandidateId(@Param('candidateId') candidateId: string) {
    return this.resumesService.findByCandidateId(candidateId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update resume data' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Resume updated' })
  update(@Param('id') id: string, @Body() dto: UpdateResumeDto) {
    return this.resumesService.update(id, dto);
  }

  @Post('generate')
  @ApiOperation({
    summary: 'Start asynchronous ATS optimization or PDF generation workflow',
  })
  @ApiResponse({ status: 201, description: 'Workflow started' })
  async generate(@Req() req: Request, @Body() dto: GenerateResumeDto) {
    const profile =
      dto.candidateId != null
        ? await this.candidateProfilesService.getById(dto.candidateId)
        : await this.candidateProfilesService.getByUserId(req.user!.id);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== req.user!.id) {
      throw new ForbiddenException(
        'Not allowed to generate resume for this candidate',
      );
    }

    const resumeData = dto.resumeData ?? profile.masterData ?? {};
    const n8nExecutionId = uuidv4();
    const workflowId = dto.jobDescription ? 'optimize-ats' : 'generate-pdf';

    const execution = await this.workflowExecutionsService.create({
      candidateId: profile.id,
      workflowId,
      n8nExecutionId,
      status: 'started',
    });

    if (dto.jobDescription) {
      await this.n8nOrchestrationService.triggerOptimize({
        candidate_id: profile.id,
        execution_id: execution.id,
        job_description: dto.jobDescription,
        resume_data: resumeData,
      });
    } else {
      await this.n8nOrchestrationService.triggerGeneratePdf({
        candidate_id: profile.id,
        execution_id: execution.id,
        resume_data: resumeData,
      });
    }

    return {
      message: 'Workflow started',
      workflowId,
      executionId: execution.id,
      n8nExecutionId,
      candidateId: profile.id,
    };
  }
}
