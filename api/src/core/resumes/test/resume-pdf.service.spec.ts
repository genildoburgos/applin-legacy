import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from '../../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../resumes.service';
import { GotenbergPdfService } from '../pdf/gotenberg-pdf.service';
import { ResumeHtmlRendererService } from '../pdf/resume-html-renderer.service';
import { ResumePdfService } from '../pdf/resume-pdf.service';

describe('ResumePdfService', () => {
  let service: ResumePdfService;

  const resumesService = {
    findOne: jest.fn(),
    attachGeneratedPdf: jest.fn(),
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
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumePdfService,
        { provide: ResumesService, useValue: resumesService },
        { provide: CandidateProfilesService, useValue: candidateProfilesService },
        { provide: ResumeHtmlRendererService, useValue: rendererService },
        { provide: GotenbergPdfService, useValue: gotenbergPdfService },
        { provide: S3Service, useValue: s3Service },
      ],
    }).compile();

    service = module.get<ResumePdfService>(ResumePdfService);
  });

  it('generates, stores and returns PDF metadata', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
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
      key: 'resumes/generated/candidate-1/resume-1.pdf',
      url: 'https://bucket.s3.us-east-1.amazonaws.com/resumes/generated/candidate-1/resume-1.pdf',
    });
    s3Service.getPresignedDownloadUrl.mockResolvedValue('https://signed-url');
    resumesService.attachGeneratedPdf.mockResolvedValue(undefined);

    const result = await service.generateFromResume('resume-1', 'user-1', 1200);

    expect(rendererService.render).toHaveBeenCalledTimes(1);
    expect(gotenbergPdfService.generatePdfFromHtml).toHaveBeenCalledWith(
      '<html>resume</html>',
      'candidate-1',
    );
    expect(s3Service.uploadBufferWithKey).toHaveBeenCalledWith(
      expect.any(Buffer),
      'resumes/generated/candidate-1/resume-1.pdf',
      'application/pdf',
    );
    expect(resumesService.attachGeneratedPdf).toHaveBeenCalledWith(
      'resume-1',
      'resumes/generated/candidate-1/resume-1.pdf',
      'https://bucket.s3.us-east-1.amazonaws.com/resumes/generated/candidate-1/resume-1.pdf',
    );
    expect(result).toEqual({
      resumeId: 'resume-1',
      pdfKey: 'resumes/generated/candidate-1/resume-1.pdf',
      pdfUrl: 'https://bucket.s3.us-east-1.amazonaws.com/resumes/generated/candidate-1/resume-1.pdf',
      downloadUrl: 'https://signed-url',
    });
  });

  it('throws NotFoundException when candidate profile does not exist', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue(null);

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      new NotFoundException('Candidate profile not found'),
    );
  });

  it('throws ForbiddenException when user does not own candidate profile', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      data: {},
    });
    candidateProfilesService.getById.mockResolvedValue({
      id: 'candidate-1',
      userId: 'other-user',
    });

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      new ForbiddenException('Not allowed to generate PDF for this resume'),
    );
  });

  it('generates PDF for AI-optimized resume shape (string skills, alternate keys)', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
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

    await service.generateFromResume('resume-1', 'user-1');

    const rendered = rendererService.render.mock.calls[0][0];
    expect(rendered.skills[0].group).toContain('Linguagens');
    expect(rendered.projects[0].stack).toContain('NestJS');
    expect(rendered.experience[0].role).toBe('Analista');
    expect(rendered.experience[0].bullets.length).toBe(2);
    expect(rendered.education[0].title).toBe('BS CS');
    expect(rendered.linkedin_url).toContain('linkedin.com');
  });

  it('propagates gotenberg failures', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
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
    gotenbergPdfService.generatePdfFromHtml.mockRejectedValue(
      new Error('gotenberg down'),
    );

    await expect(service.generateFromResume('resume-1', 'user-1')).rejects.toThrow(
      'gotenberg down',
    );
  });
});
