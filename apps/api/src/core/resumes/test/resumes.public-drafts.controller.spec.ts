import { ResumesController } from '../resumes.controller';

describe('ResumesController public generation compatibility', () => {
  it('keeps POST /public/generate delegated to the legacy generation method', async () => {
    const generated = { resumeId: 'resume-1' };
    const resumesService = {
      generatePublicResumeFromFileOrText: jest
        .fn()
        .mockResolvedValue(generated),
    };
    const controller = new ResumesController(
      resumesService as never,
      {} as never,
      {} as never,
      {} as never,
    );

    const result = await controller.generatePublic(undefined, {
      email: 'candidate@example.com',
      rawText: 'Currículo',
      jobDescription: 'Vaga',
      targetLanguage: 'pt',
    });

    expect(result).toBe(generated);
    expect(
      resumesService.generatePublicResumeFromFileOrText,
    ).toHaveBeenCalledWith(
      'candidate@example.com',
      undefined,
      undefined,
      'Currículo',
      'Vaga',
      'pt',
      undefined,
      undefined,
      false,
      undefined,
      undefined,
      undefined,
      undefined,
      expect.objectContaining({ sourceType: undefined }),
    );
  });
});
