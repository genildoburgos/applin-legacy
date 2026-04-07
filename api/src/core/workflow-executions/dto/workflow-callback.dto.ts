import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { WorkflowExecutionStatus } from '../entities/workflow-execution.entity';
import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class WorkflowCallbackDto {
  @ApiPropertyOptional({ description: 'Workflow id in kebab-case' })
  @IsOptional()
  @IsString()
  workflowId?: string;

  @ApiPropertyOptional({ description: 'Workflow id alias from n8n payload' })
  @IsOptional()
  @IsString()
  workflow_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  candidateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  candidate_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  n8nExecutionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  n8n_execution_id?: string;

  @ApiProperty({ enum: ['started', 'processing', 'finished', 'error'] })
  @IsIn(['started', 'processing', 'finished', 'error'])
  status: WorkflowExecutionStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  result?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pdf_url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resumeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resume_id?: string;
}
