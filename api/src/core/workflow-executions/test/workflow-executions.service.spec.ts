import { WorkflowExecutionsService } from '../workflow-executions.service';

describe('WorkflowExecutionsService', () => {
  it('updates resume pdf data when finished callback includes pdf_url', async () => {
    const sendMock = jest
      .fn()
      .mockResolvedValueOnce({
        Items: [
          {
            id: 'exec-1',
            workflowId: 'generate-pdf',
            candidateId: 'candidate-1',
            n8nExecutionId: 'n8n-1',
            status: 'processing',
            startedAt: 1,
          },
        ],
      })
      .mockResolvedValueOnce({});

    const resumesServiceMock = {
      attachGeneratedPdf: jest.fn().mockResolvedValue({}),
      attachGeneratedPdfByCandidateId: jest.fn().mockResolvedValue({}),
    };

    const service = new WorkflowExecutionsService(
      { send: sendMock } as never,
      resumesServiceMock as never,
    );

    await service.upsertFromCallback({
      workflow_id: 'generate-pdf',
      candidate_id: 'candidate-1',
      n8n_execution_id: 'n8n-1',
      status: 'finished',
      pdf_url: 'https://bucket.s3.us-east-2.amazonaws.com/generated/candidate-1/final.pdf',
    });

    expect(resumesServiceMock.attachGeneratedPdfByCandidateId).toHaveBeenCalledWith(
      'candidate-1',
      'generated/candidate-1/final.pdf',
      'https://bucket.s3.us-east-2.amazonaws.com/generated/candidate-1/final.pdf',
    );
  });
});
