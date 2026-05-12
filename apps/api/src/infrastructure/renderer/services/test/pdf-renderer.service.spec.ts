import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from '../../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../../../core/candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../../../../core/resumes/resumes.service';
import { GotenbergPdfService } from '../gotenberg-pdf.service';
import { TemplateRendererService } from '../template-renderer.service';
import { PdfRendererService } from '../pdf-renderer.service';

describe('PdfRendererService', () => {
  let service: PdfRendererService;

  const resumesService = {
    findOne: jest.fn(),
    attachGeneratedPdf: jest.fn(),
    markPdfGenerationFailed: jest.fn(),
  };
  const candidateProfilesService = {
    getById: jest.fn(),
  };
  const rendererService = {
    render: jest.fn(),
  };
  const gotenbergPdfService = {
    generatePdfFromHtml: jest.fn(),
  };
  const s3Service = {
    uploadBufferWithKey: jest.fn(),
    getPresignedDownloadUrl: jest.fn(),
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PdfRendererService,
        { provide: ResumesService, useValue: resumesService },
        { provide: CandidateProfilesService, useValue: candidateProfilesService },
        { provide: TemplateRendererService, useValue: rendererService },
        { provide: GotenbergPdfService, useValue: gotenbergPdfService },
        { provide: S3Service, useValue: s3Service },
      ],
    }).compile();

    service = module.get<PdfRendererService>(PdfRendererService);
  });

  it('generates and returns render status metadata (without download URL)', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {
        name: 'John',
        title: 'Engineer',
        email: 'john@example.com',
        phone_e164: '+15551234567',
        phone_display: '(555) 123-4567',
        location: 'Remote',
        linkedin_url: 'https://linkedin.com/in/john',
        github_url: 'https://github.com/john',
        website_url: 'https://john.dev',
        summary: 'summary',
        skills: [],
        projects: [],
        experience: [],
        education: [],
        languages: [],
      },
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
    });
    rendererService.render.mockReturnValue('<html>resume</html>');
    gotenbergPdfService.generatePdfFromHtml.mockResolvedValue(Buffer.from('pdf'));
    s3Service.uploadBufferWithKey.mockResolvedValue({
      key: 'resumes/generated/candidate-1/resume-1/harvard/v1.pdf',
      url: 'https://bucket.s3.us-east-1.amazonaws.com/resumes/generated/candidate-1/resume-1/harvard/v1.pdf',
    });
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);

    const result = await service.generateFromResume('resume-1', 'user-1', 'harvard');

    expect(rendererService.render).toHaveBeenCalledTimes(1);
    expect(gotenbergPdfService.generatePdfFromHtml).toHaveBeenCalledWith(
      '<html>resume</html>',
      'candidate-1',
    );
    expect(s3Service.uploadBufferWithKey).toHaveBeenCalledWith(
      expect.any(Buffer),
      'resumes/generated/candidate-1/resume-1/harvard/v1.pdf',
      'application/pdf',
    );
    expect(resumesService.attachGeneratedPdf).toHaveBeenCalledWith('resume-1', {
      pdfKey: 'resumes/generated/candidate-1/resume-1/harvard/v1.pdf',
      templateId: 'harvard',
      version: '1',
      pdfHash: expect.any(String),
    });
    expect(result).toEqual({
      resumeId: 'resume-1',
      status: 'ready',
      wasReused: false,
      templateId: 'harvard',
      version: '1',
    });
  });

  it('throws NotFoundException when candidate profile does not exist', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue(null);

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      new NotFoundException('Perfil de candidato não encontrado.'),
    );
  });

  it('throws ForbiddenException when user does not own candidate profile', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'other-user',
    });

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      new ForbiddenException('Você não tem permissão para gerar o PDF deste currículo.'),
    );
  });

  it('uses minimalist by default when template is omitted', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'FREE',
      contentVersion: 1,
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
    });
    rendererService.render.mockReturnValue('<html>resume</html>');
    gotenbergPdfService.generatePdfFromHtml.mockResolvedValue(Buffer.from('pdf'));
    s3Service.uploadBufferWithKey.mockResolvedValue({
      key: 'k',
      url: 'https://u',
    });
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);

    await service.generateFromResume('resume-1', 'user-1');

    expect(rendererService.render).toHaveBeenCalledWith(
      expect.any(Object),
      'minimalist',
    );
  });

  it('reuses existing ready PDF when template and version match (lazy)', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 3,
      pdfStatus: 'ready',
      pdfTemplate: 'harvard',
      pdfVersion: '3',
      pdfKey: 'resumes/generated/candidate-1/resume-1/harvard/v3.pdf',
      data: { name: 'John' },
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
    });

    const result = await service.generateFromResume('resume-1', 'user-1', 'harvard');

    expect(rendererService.render).toHaveBeenCalled();
    expect(gotenbergPdfService.generatePdfFromHtml).not.toHaveBeenCalled();
    expect(s3Service.uploadBufferWithKey).not.toHaveBeenCalled();
    expect(resumesService.attachGeneratedPdf).not.toHaveBeenCalled();
    expect(result).toEqual({
      resumeId: 'resume-1',
      status: 'ready',
      wasReused: true,
      templateId: 'harvard',
      version: '3',
    });
  });
});
