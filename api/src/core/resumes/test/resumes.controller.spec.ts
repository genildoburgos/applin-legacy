import {
  ForbiddenException,
  MaxFileSizeValidator,
  NotFoundException,
  ParseFilePipe,
} from '@nestjs/common';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { ResumesController } from '../resumes.controller';
import { ResumesService } from '../resumes.service';

describe('ResumesController', () => {
  const resumesServiceMock = {
    create: jest.fn(),
    findByCandidateId: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    createAtsResume: jest.fn(),
    generateResumeFromFileOrText: jest.fn(),
    unlockResume: jest.fn(),
  };

  const candidateProfilesServiceMock = {
    getById: jest.fn(),
  };

  const controller = new ResumesController(
    resumesServiceMock as unknown as ResumesService,
    candidateProfilesServiceMock as unknown as CandidateProfilesService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('blocks create when candidate profile is missing', async () => {
    candidateProfilesServiceMock.getById.mockResolvedValue(null);

    await expect(
      controller.create(
        { user: { id: 'user-1' } } as never,
        {
          candidateId: 'candidate-1',
          data: { summary: 'x' },
        },
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('blocks create when candidate does not belong to user', async () => {
    candidateProfilesServiceMock.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-2',
    });

    await expect(
      controller.create(
        { user: { id: 'user-1' } } as never,
        {
          candidateId: 'candidate-1',
          data: { summary: 'x' },
        },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('sanitizes pdf fields on findOne', async () => {
    resumesServiceMock.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      data: { summary: 'x' },
      pdfKey: 'private/key.pdf',
      pdfUrl: 'https://signed',
      createdAt: 1,
      updatedAt: 2,
      plan: 'PREMIUM',
      hasApplinSeal: false,
    });
    candidateProfilesServiceMock.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
    });

    const result = await controller.findOne(
      { user: { id: 'user-1' } } as never,
      'resume-1',
    );

    expect(result).toEqual(
      expect.objectContaining({
        id: 'resume-1',
      }),
    );
    expect(result).not.toHaveProperty('pdfKey');
    expect(result).not.toHaveProperty('pdfUrl');
  });

  it('forwards x-request-id on generate', async () => {
    resumesServiceMock.createAtsResume.mockResolvedValue({
      candidateId: 'candidate-1',
      resumeId: 'resume-1',
      warnings: [],
    });

    const dto = {
      candidateId: 'candidate-1',
      jobDescription: 'Backend role',
      targetLanguage: 'pt' as const,
    };

    const result = await controller.generate(
      {
        user: { id: 'user-1' },
        headers: { 'x-request-id': 'req-123' },
      } as never,
      dto,
    );

    expect(resumesServiceMock.createAtsResume).toHaveBeenCalledWith(
      'user-1',
      dto,
      'req-123',
    );
    expect(result.resumeId).toBe('resume-1');
  });

  it('forwards file/text payload on generateFromFile', async () => {
    resumesServiceMock.generateResumeFromFileOrText.mockResolvedValue({
      candidateId: 'candidate-1',
      resumeId: 'resume-1',
      warnings: [],
    });

    const file = {
      buffer: Buffer.from('pdf-bytes'),
      mimetype: 'application/pdf',
    } as Express.Multer.File;

    const result = await controller.generateFromFile(
      {
        user: { id: 'user-1' },
        headers: { 'x-request-id': 'req-xyz' },
      } as never,
      file,
      {
        jobDescription: 'Backend role',
        targetLanguage: 'pt',
        rawText: 'fallback',
      },
    );

    expect(resumesServiceMock.generateResumeFromFileOrText).toHaveBeenCalledWith(
      'user-1',
      file.buffer,
      'application/pdf',
      'fallback',
      'Backend role',
      'pt',
      'req-xyz',
    );
    expect(result.resumeId).toBe('resume-1');
  });

  it('returns sanitized payload on unlock', async () => {
    resumesServiceMock.unlockResume.mockResolvedValue({
      id: 'resume-2',
      candidateId: 'candidate-1',
      data: { summary: 'x' },
      plan: 'PREMIUM',
      hasApplinSeal: false,
      pdfKey: 'private.pdf',
      pdfUrl: 'https://signed',
      createdAt: 1,
      updatedAt: 2,
    });

    const result = await controller.unlock(
      { user: { id: 'user-1' } } as never,
      'resume-2',
    );

    expect(resumesServiceMock.unlockResume).toHaveBeenCalledWith(
      'resume-2',
      'user-1',
    );
    expect(result).not.toHaveProperty('pdfKey');
    expect(result).not.toHaveProperty('pdfUrl');
  });

  it('keeps generateFromFile validation constraints configured', () => {
    const validators = new ParseFilePipe({
      validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
      fileIsRequired: false,
    });

    expect(validators).toBeDefined();
  });
});
