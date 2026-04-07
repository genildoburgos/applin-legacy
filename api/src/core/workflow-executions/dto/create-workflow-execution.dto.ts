import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { WorkflowExecutionStatus } from '../entities/workflow-execution.entity';

export class CreateWorkflowExecutionDto {
  @ApiProperty()
  candidateId: string;

  @ApiProperty()
  workflowId: string;

  @ApiPropertyOptional()
  n8nExecutionId?: string;

  @ApiPropertyOptional({ enum: ['started', 'processing', 'finished', 'error'] })
  status?: WorkflowExecutionStatus;
}
