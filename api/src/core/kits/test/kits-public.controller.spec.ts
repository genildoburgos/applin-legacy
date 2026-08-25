import { KitsPublicController } from '../kits-public.controller';

describe('KitsPublicController', () => {
  it('creates an anonymous candidate through the kit pipeline', async () => {
    const pipeline = {
      create: jest.fn().mockResolvedValue({
        resumeId: 'resume-1',
        candidateId: 'anon-hash',
        data: { name: 'Ada' },
        warnings: [],
      }),
    };
    const controller = new KitsPublicController(pipeline as never);

    await expect(controller.createCandidate(
      undefined,
      { email: ' Ada@Example.com ', targetLanguage: 'en', rawText: 'Ada' } as never,
    )).resolves.toEqual({
      resumeId: 'resume-1',
      candidateId: 'anon-hash',
      kitId: null,
      status: 'READY',
      data: { name: 'Ada' },
      analysis: null,
      warnings: [],
    });
    expect(pipeline.create).toHaveBeenCalledWith(expect.objectContaining({
      candidateId: expect.stringMatching(/^anon_/),
      rawText: 'Ada',
      targetLanguage: 'en',
    }));
  });
});
