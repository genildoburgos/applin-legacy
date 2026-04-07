import {
  Body,
  BadRequestException,
  Controller,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { S3Service } from '../../aws/s3/s3.service';
import { AuthGuard } from '../auth/guard/auth.guard';
import { N8nOrchestrationService } from '../orchestration/n8n-orchestration.service';
import { WorkflowExecutionsService } from '../workflow-executions/workflow-executions.service';
import { UpsertCandidateProfileDto } from './dto/upsert-candidate-profile.dto';
import { CandidateProfilesService } from './candidate-profiles.service';

@ApiTags('candidate-profile')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('candidate-profile')
export class CandidateProfilesController {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly s3Service: S3Service,
    private readonly workflowExecutionsService: WorkflowExecutionsService,
    private readonly n8nOrchestrationService: N8nOrchestrationService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated user base profile' })
  @ApiResponse({ status: 200, description: 'Candidate profile loaded' })
  async getOwnProfile(@Req() req: Request) {
    return this.candidateProfilesService.getByUserId(req.user!.id);
  }

  @Put()
  @ApiOperation({ summary: 'Create or update authenticated user base profile' })
  @ApiResponse({ status: 200, description: 'Candidate profile saved' })
  async upsertOwnProfile(
    @Req() req: Request,
    @Body() dto: UpsertCandidateProfileDto,
  ) {
    return this.candidateProfilesService.upsertByUserId(req.user!.id, dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload original CV PDF and start extraction workflow' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Upload accepted and extraction triggered' })
  async uploadOriginalCv(
    @Req() req: Request,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
      }),
    )
    file: Express.Multer.File,
  ) {
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files are allowed');
    }

    const userId = req.user!.id;
    const upload = await this.s3Service.uploadFile(file, `candidate-profiles/${userId}`);
    const profile = await this.candidateProfilesService.attachOriginalFile(
      userId,
      upload.key,
      upload.url,
    );

    const n8nExecutionId = uuidv4();
    const execution = await this.workflowExecutionsService.create({
      candidateId: profile.id,
      workflowId: 'extract-cv',
      n8nExecutionId,
      status: 'started',
    });

    const fileUrl = await this.s3Service.getPresignedDownloadUrl(upload.key, 3600);

    await this.n8nOrchestrationService.triggerExtract({
      candidate_id: profile.id,
      execution_id: execution.id,
      file_url: fileUrl,
    });

    return {
      message: 'CV uploaded and extraction workflow started',
      candidateId: profile.id,
      executionId: execution.id,
      n8nExecutionId,
    };
  }
}
