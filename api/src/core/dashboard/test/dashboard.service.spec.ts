import { DashboardService } from '../dashboard.service';

describe('DashboardService', () => {
  it('aggregates profile, resumes and workflow executions', async () => {
    const service = new DashboardService(
      {
        getByUserId: jest.fn().mockResolvedValue({ id: 'candidate-1', userId: 'user-1' }),
      } as never,
      {
        findByCandidateId: jest.fn().mockResolvedValue([{ id: 'resume-1' }]),
      } as never,
      {
        findByCandidateId: jest.fn().mockResolvedValue([{ id: 'exec-1' }]),
      } as never,
    );

    const result = await service.getUserDashboard('user-1');

    expect(result).toEqual({
      candidateProfile: { id: 'candidate-1', userId: 'user-1' },
      resumes: [{ id: 'resume-1' }],
      workflowExecutions: [{ id: 'exec-1' }],
    });
  });
});
