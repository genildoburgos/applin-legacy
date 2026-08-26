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

  it('runs the no-payment candidature test flow for a legacy plan alias', async () => {
    const pipeline = {
      create: jest.fn().mockResolvedValue({ resumeId: 'resume-test-1' }),
    };
    const delivery = {
      enqueueKitDelivery: jest.fn().mockResolvedValue({
        kitId: 'kit-test-1',
        status: 'PENDING',
        materials: {},
      }),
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
      status: 'PENDING',
      emailSent: false,
      materials: [],
    });

    expect(pipeline.create).toHaveBeenCalledWith(expect.objectContaining({
      email: ' Candidate@Example.com ',
      rawText: 'resume text',
      plan: 'PREMIUM',
    }));
    expect(delivery.enqueueKitDelivery).toHaveBeenCalledWith({
      orderId: 'test_resume-test-1',
      userId: 'resume-test-1',
      email: 'candidate@example.com',
      resumeId: 'resume-test-1',
      planId: 'APPLICATION_KIT',
      targetLanguage: 'pt',
      jobDescription: 'Backend engineer',
    });
  });

  it('accepts an atomic catalog product and queues its email delivery', async () => {
    const pipeline = { create: jest.fn().mockResolvedValue({ resumeId: 'resume-letter' }) };
    const delivery = { enqueueKitDelivery: jest.fn().mockResolvedValue({ kitId: 'kit-letter', status: 'PENDING', materials: {} }) };
    const controller = new KitsPublicController(pipeline as never, delivery as never);

    await expect(controller.testCandidature(undefined, {
      email: 'candidate@example.com',
      rawText: 'Candidate resume',
      jobDescription: 'Vaga de analista financeiro',
      targetLanguage: 'pt',
      productId: 'COVER_LETTER',
    } as never)).resolves.toMatchObject({ productId: 'COVER_LETTER', kitId: 'kit-letter' });

    expect(delivery.enqueueKitDelivery).toHaveBeenCalledWith(expect.objectContaining({
      planId: 'COVER_LETTER',
      jobDescription: 'Vaga de analista financeiro',
    }));
  });

  it('rejects products that need a job description when it is missing', async () => {
    const controller = new KitsPublicController({ create: jest.fn() } as never, {} as never);

    await expect(controller.testCandidature(undefined, {
      email: 'candidate@example.com', rawText: 'Candidate resume', targetLanguage: 'pt', productId: 'COVER_LETTER',
    } as never)).rejects.toThrow('jobDescription');
  });
});
