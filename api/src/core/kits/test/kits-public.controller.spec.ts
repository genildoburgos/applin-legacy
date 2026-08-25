import { KitsPublicController } from '../kits-public.controller';

describe('KitsPublicController', () => {
  it('creates an anonymous candidate through the kit pipeline', async () => {
    const pipeline = {
      create: jest.fn().mockResolvedValue({
        resumeId: 'resume-1',
        data: { name: 'Ada' },
        warnings: [],
      }),
    };
    const controller = new KitsPublicController(pipeline as never, {} as never);

    await expect(controller.createCandidate(
      undefined,
      { email: ' Ada@Example.com ', targetLanguage: 'en', rawText: 'Ada' } as never,
    )).resolves.toEqual({
      resumeId: 'resume-1',
      kitId: null,
      status: 'READY',
      data: { name: 'Ada' },
      analysis: null,
      warnings: [],
    });
    expect(pipeline.create).toHaveBeenCalledWith(expect.objectContaining({
      email: ' Ada@Example.com ',
      rawText: 'Ada',
      targetLanguage: 'en',
    }));
  });

  it('runs the no-payment candidature test flow and returns generated S3 links', async () => {
    const pipeline = {
      create: jest.fn().mockResolvedValue({ resumeId: 'resume-test-1' }),
    };
    const delivery = {
      dispatchKitDelivery: jest.fn().mockResolvedValue({
        kitId: 'kit-test-1',
        status: 'COMPLETED',
        materials: {},
      }),
      getMaterialLinks: jest.fn().mockReturnValue([
        { materialType: 'PDF', url: 'https://s3.example.com/resume.pdf' },
      ]),
    };
    const controller = new KitsPublicController(pipeline as never, delivery as never);

    await expect(controller.testCandidature(
      { buffer: Buffer.from('resume'), mimetype: 'text/plain' } as never,
      {
        email: ' Candidate@Example.com ',
        rawText: 'resume text',
        jobDescription: 'Backend engineer',
        targetLanguage: 'pt',
        planId: 'APPLICATION_KIT',
      } as never,
    )).resolves.toMatchObject({
      paid: false,
      resumeId: 'resume-test-1',
      kitId: 'kit-test-1',
      status: 'COMPLETED',
      emailSent: true,
      materials: [{ materialType: 'PDF' }],
    });

    expect(pipeline.create).toHaveBeenCalledWith(expect.objectContaining({
      email: ' Candidate@Example.com ',
      rawText: 'resume text',
      plan: 'PREMIUM',
    }));
    expect(delivery.dispatchKitDelivery).toHaveBeenCalledWith({
      orderId: 'test_resume-test-1',
      userId: 'resume-test-1',
      email: 'candidate@example.com',
      resumeId: 'resume-test-1',
      planId: 'APPLICATION_KIT',
    });
  });
});
