import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { WorkflowExecutionStatus } from '../entities/workflow-execution.entity';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class CreateWorkflowExecutionDto {
  @ApiProperty()
  @IsString()
  candidateId: string;

  @ApiProperty()
  @IsString()
  workflowId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  n8nExecutionId?: string;

  @ApiPropertyOptional({ enum: ['started', 'processing', 'finished', 'error'] })
  @IsOptional()
  @IsIn(['started', 'processing', 'finished', 'error'])
  status?: WorkflowExecutionStatus;
}
