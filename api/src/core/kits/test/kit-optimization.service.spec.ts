import { KitOptimizationService } from '../kit-optimization.service';

describe('KitOptimizationService', () => {
  it('optimizes and persists both the resume snapshot and analysis', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const candidates = {
      getContext: jest.fn().mockResolvedValue({
        candidateId: 'candidate-1',
        candidateData: { name: 'Ada' },
        jobDescription: 'Backend engineer',
        targetLanguage: 'pt',
        contentVersion: 2,
      }),
    };
    const optimizer = {
      optimize: jest.fn().mockResolvedValue({
        resumeData: { name: 'Ada', template_key: 'harvard' },
        analysis: {
          alignmentScore: 82,
          improvements: [],
          strengths: ['Experiência relevante'],
          attentionPoints: [],
          recommendations: [],
        },
        warnings: [],
        model: 'optimize-model',
      }),
    };
    const service = new KitOptimizationService(client as never, candidates as never, optimizer as never);

    await expect(service.optimize('resume-1')).resolves.toMatchObject({
      resumeId: 'resume-1',
      model: 'optimize-model',
      analysis: { alignmentScore: 82 },
    });
    expect(client.send).toHaveBeenCalledTimes(2);
    expect(optimizer.optimize).toHaveBeenCalledWith(expect.objectContaining({
      candidateId: 'candidate-1',
      jobDescription: 'Backend engineer',
    }));
  });
});
