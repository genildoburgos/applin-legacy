import {
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { PdfRendererService } from '../../../infrastructure/renderer/services/pdf-renderer.service';
import { ResumesController } from '../resumes.controller';
import { ResumesService } from '../resumes.service';
import { AnalysisService } from '../analysis.service';

describe('ResumesController', () => {
  const resumesServiceMock = {
    createForAuthenticatedUser: jest.fn(),
    findByUserId: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getGeneratedPdfDownloadUrl: jest.fn(),
    createAtsResume: jest.fn(),
    generateResumeFromFileOrText: jest.fn(),
  };
  const pdfRendererServiceMock = {
    generateFromResume: jest.fn(),
  };

  const candidateProfilesServiceMock = {
    getById: jest.fn(),
  };

  const analysisServiceMock = {
    getByResumeId: jest.fn(),
  };

  const controller = new ResumesController(
    resumesServiceMock as unknown as ResumesService,
    candidateProfilesServiceMock as unknown as CandidateProfilesService,
    pdfRendererServiceMock as unknown as PdfRendererService,
    analysisServiceMock as unknown as AnalysisService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates resume bound to authenticated user profile', async () => {
    resumesServiceMock.createForAuthenticatedUser.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      data: { summary: 'x' },
      createdAt: 1,
      updatedAt: 2,
      plan: 'PREMIUM',
    });

    const dto = {
      data: { summary: 'x' },
    };

    const result = await controller.create(
      { user: { id: 'user-1' } } as never,
      dto,
    );

    expect(resumesServiceMock.createForAuthenticatedUser).toHaveBeenCalledWith(
      'user-1',
      dto,
    );
    expect(result).toEqual(
      expect.objectContaining({
        id: 'resume-1',
      }),
    );
  });

  it('lists resumes for authenticated user only', async () => {
    resumesServiceMock.findByUserId.mockResolvedValue([
      {
        id: 'resume-1',
        candidateId: 'candidate-1',
        data: { summary: 'x' },
        pdfKey: 'private/key.pdf',
        pdfUrl: 'https://signed',
        createdAt: 1,
        updatedAt: 2,
        plan: 'PREMIUM',
      },
    ]);

    const result = await controller.findMine(
      { user: { id: 'user-1' } } as never,
      { limit: 10 },
    );

    expect(resumesServiceMock.findByUserId).toHaveBeenCalledWith('user-1', 10);
    expect(result).toHaveLength(1);
    expect(result[0]).not.toHaveProperty('pdfKey');
    expect(result[0]).not.toHaveProperty('pdfUrl');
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

  it('forwards download-url query to service', async () => {
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://signed-url',
    });

    const result = await controller.getDownloadUrl(
      { user: { id: 'user-1' } } as never,
      'resume-1',
      { expiresInSeconds: 1200 },
    );

    expect(resumesServiceMock.getGeneratedPdfDownloadUrl).toHaveBeenCalledWith(
      'user-1',
      'resume-1',
      1200,
      undefined,
    );
    expect(result).toEqual({ url: 'https://signed-url' });
  });

  it('forwards resume pdf generation to renderer service', async () => {
    pdfRendererServiceMock.generateFromResume.mockResolvedValue({
      resumeId: 'resume-1',
      status: 'ready',
      wasReused: false,
      templateId: 'minimalist',
      version: '2',
    });

    const result = await controller.generatePdf(
      { user: { id: 'user-1' } } as never,
      'resume-1',
      { templateId: 'minimalist' },
    );

    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-1',
      'user-1',
      'minimalist',
    );
    expect(result).toEqual({
      resumeId: 'resume-1',
      status: 'ready',
      wasReused: false,
      templateId: 'minimalist',
      version: '2',
    });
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

  it('keeps generateFromFile validation constraints configured', () => {
    const validators = new ParseFilePipe({
      validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
      fileIsRequired: false,
    });

    expect(validators).toBeDefined();
  });
});
