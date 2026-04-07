export type WorkflowExecutionStatus =
  | 'started'
  | 'processing'
  | 'finished'
  | 'error';

export interface WorkflowExecutionEntity {
  id: string;
  candidateId: string;
  workflowId: string;
  n8nExecutionId?: string;
  status: WorkflowExecutionStatus;
  errorMessage?: string;
  startedAt: number;
  finishedAt?: number;
  expiresAt?: number;
  result?: Record<string, unknown>;
}
