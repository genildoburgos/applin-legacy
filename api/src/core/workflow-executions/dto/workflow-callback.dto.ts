import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { WorkflowExecutionStatus } from '../entities/workflow-execution.entity';

export class WorkflowCallbackDto {
  @ApiProperty()
  workflowId: string;

  @ApiProperty()
  candidateId: string;

  @ApiProperty()
  n8nExecutionId: string;

  @ApiProperty({ enum: ['started', 'processing', 'finished', 'error'] })
  status: WorkflowExecutionStatus;

  @ApiPropertyOptional()
  errorMessage?: string;

  @ApiPropertyOptional({ type: Object })
  result?: Record<string, unknown>;
}
