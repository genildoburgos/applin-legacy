import { createHash } from 'crypto';
import { Test, TestingModule } from '@nestjs/testing';
import { normalizeAtsResumeData } from '../../../../common/shared/resume-data-normalize';
import { ResumesService } from '../../../../core/resumes/resumes.service';
import { S3Service } from '../../../aws/s3/s3.service';
import { DocxGeneratorService } from '../docx-generator.service';

describe('DocxGeneratorService', () => {
  let service: DocxGeneratorService;

  const resumesService = {
    findOne: jest.fn(),
    attachGeneratedDocx: jest.fn(),
    markDocxGenerationFailed: jest.fn(),
  };
  const s3Service = {
    uploadBufferWithKey: jest.fn(),
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocxGeneratorService,
        { provide: ResumesService, useValue: resumesService },
        { provide: S3Service, useValue: s3Service },
      ],
    }).compile();

    service = module.get<DocxGeneratorService>(DocxGeneratorService);
  });

  it('generates versioned DOCX using the requested template', async () => {
    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      targetLanguage: 'pt',
      contentVersion: 4,
      data: {
        template_key: 'harvard',
        name: 'Jane Doe',
        title: 'Product Designer',
        email: 'jane@example.com',
        summary: 'Resumo objetivo',
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        languages: [],
      },
    });
    s3Service.uploadBufferWithKey.mockResolvedValue({
      key: 'resumes/generated/candidate-1/resume-1/linkedin/v4.docx',
    });

    const result = await service.generateFromResume(
      'resume-1',
      'user-1',
      'linkedin',
    );

    expect(result).toBe('resumes/generated/candidate-1/resume-1/linkedin/v4.docx');
    expect(s3Service.uploadBufferWithKey).toHaveBeenCalledWith(
      expect.any(Buffer),
      'resumes/generated/candidate-1/resume-1/linkedin/v4.docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    expect(resumesService.attachGeneratedDocx).toHaveBeenCalledWith(
      'resume-1',
      expect.objectContaining({
        docxKey: 'resumes/generated/candidate-1/resume-1/linkedin/v4.docx',
        templateId: 'linkedin',
        version: '4',
        docxHash: expect.any(String),
      }),
    );
  });

  it('reuses an existing DOCX when template, version, and hash match', async () => {
    const snapshot = normalizeAtsResumeData({
      template_key: 'modern',
      name: 'Jane Doe',
      title: 'Product Designer',
      email: 'jane@example.com',
      summary: 'Resumo objetivo',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      languages: [],
    });
    const docxHash = createHash('sha256')
      .update(
        JSON.stringify({
          templateId: 'modern',
          targetLanguage: 'pt',
          snapshot,
        }),
      )
      .digest('hex');

    resumesService.findOne.mockResolvedValue({
      id: 'resume-1',
      candidateId: 'candidate-1',
      targetLanguage: 'pt',
      contentVersion: 2,
      docxKey: 'resumes/generated/candidate-1/resume-1/modern/v2.docx',
      docxStatus: 'ready',
      docxTemplate: 'modern',
      docxVersion: '2',
      docxHash,
      data: snapshot,
    });

    const result = await service.generateFromResume('resume-1', 'user-1');

    expect(result).toBe('resumes/generated/candidate-1/resume-1/modern/v2.docx');
    expect(s3Service.uploadBufferWithKey).not.toHaveBeenCalled();
    expect(resumesService.attachGeneratedDocx).not.toHaveBeenCalled();
  });
});
