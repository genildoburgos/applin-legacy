import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from '../../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../../../core/candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../../../../core/resumes/resumes.service';
import { UsersService } from '../../../../core/users/users.service';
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
  const usersService = {
    findOneById: jest.fn(),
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
        { provide: UsersService, useValue: usersService },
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
    s3Service.getPresignedDownloadUrl.mockResolvedValue('https://signed-url');
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'ELITE',
    });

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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'ELITE',
    });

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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'ELITE',
    });

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      new ForbiddenException('Você não tem permissão para gerar o PDF deste currículo.'),
    );
  });

  it('generates PDF for AI-optimized resume shape (string skills, alternate keys)', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {
        name: 'Genildo B.',
        summary: 'Summary text',
        email: 'gnldburgos@gmail.com',
        linkedin: 'https://linkedin.com/in/genildo-burgos',
        github: 'https://github.com/genildoburgos',
        phone: '(87)99131-3696',
        skills: [
          'Linguagens de Programação: Python, Java',
          'Frameworks/Bibliotecas Backend: Node.js, NestJS',
        ],
        projects: [
          {
            title: 'Plataforma X',
            technologies: ['NestJS', 'Docker'],
            description: 'Built something useful.',
          },
        ],
        experience: [
          {
            title: 'Analista',
            company: 'Acme',
            start_date: 'Jan 2020',
            end_date: 'Dec 2021',
            description: ['First bullet', 'Second bullet'],
          },
        ],
        education: [
          {
            degree: 'BS CS',
            institution: 'Uni',
            start_date: '2020',
            end_date: '2024',
          },
        ],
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
      key: 'k',
      url: 'https://u',
    });
    s3Service.getPresignedDownloadUrl.mockResolvedValue('https://signed');
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'ELITE',
    });
    await service.generateFromResume('resume-1', 'user-1');

    const rendered = rendererService.render.mock.calls[0][0];
    expect(rendered.skills[0].group).toContain('Linguagens');
    expect(rendered.projects[0].stack).toEqual(['NestJS', 'Docker']);
    expect(rendered.experience[0].role).toBe('Analista');
    expect(rendered.experience[0].bullets.length).toBe(2);
    expect(rendered.education[0].title).toBe('BS CS');
    expect(rendered.linkedin_url).toContain('linkedin.com');
  });

  it('propagates gotenberg failures and marks status as failed', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {
        name: 'John',
        title: 'Engineer',
        email: '',
        phone_e164: '',
        phone_display: '',
        location: '',
        linkedin_url: '',
        github_url: '',
        website_url: '',
        summary: '',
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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'ELITE',
    });
    gotenbergPdfService.generatePdfFromHtml.mockRejectedValue(
      new Error('gotenberg down'),
    );

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      'gotenberg down',
    );
    expect(resumesService.markPdfGenerationFailed).toHaveBeenCalledWith('resume-1');
  });

  it('blocks disallowed templates for FREE accounts', async () => {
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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'FREE',
    });

    await expect(
      service.generateFromResume('resume-1', 'user-1', 'harvard'),
    ).rejects.toThrow(
      new BadRequestException(
        "Plano FREE só pode renderizar os templates: 'minimalist'.",
      ),
    );
  });

  it('uses minimalist by default for FREE accounts when template is omitted', async () => {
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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'FREE',
    });
    rendererService.render.mockReturnValue('<html>resume</html>');
    gotenbergPdfService.generatePdfFromHtml.mockResolvedValue(Buffer.from('pdf'));
    s3Service.uploadBufferWithKey.mockResolvedValue({
      key: 'k',
      url: 'https://u',
    });
    s3Service.getPresignedDownloadUrl.mockResolvedValue('https://signed');
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);

    await service.generateFromResume('resume-1', 'user-1');

    expect(rendererService.render).toHaveBeenCalledWith(
      expect.any(Object),
      'minimalist',
    );
  });

  it('blocks disallowed templates for CLASSIC accounts', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      contentVersion: 1,
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
    });
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'CLASSIC',
    });

    await expect(
      service.generateFromResume('resume-1', 'user-1', 'linkedin'),
    ).rejects.toThrow(
      new BadRequestException(
        "Plano CLASSIC só pode renderizar os templates: 'minimalist', 'harvard', 'professional'.",
      ),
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
    usersService.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'CLASSIC',
    });
    s3Service.getPresignedDownloadUrl.mockResolvedValue('https://signed-ready');

    const result = await service.generateFromResume('resume-1', 'user-1', 'harvard');

    // Render is called to generate hash even when reusing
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
