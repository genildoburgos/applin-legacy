import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import {
  ResumeParseException,
  ResumeParserService,
} from '../../../infrastructure/renderer/services/resume-parser.service';
import { CandidateProfilesService } from '../candidate-profiles.service';

interface CandidateProfileRecord {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

describe('CandidateProfilesService', () => {
  let service: CandidateProfilesService;

  const profilesTable = new Map<string, CandidateProfileRecord>();

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof QueryCommand) {
        const userId = command.input.ExpressionAttributeValues?.[':userId'] as string;
        const found = Array.from(profilesTable.values()).find(
          (profile) => profile.userId === userId,
        );
        return { Items: found ? [found] : [] };
      }

      if (command instanceof GetCommand) {
        const id = String(command.input.Key?.id);
        return { Item: profilesTable.get(id) };
      }

      if (command instanceof PutCommand) {
        const item = command.input.Item as CandidateProfileRecord;
        profilesTable.set(item.id, { ...item });
        return {};
      }

      return {};
    }),
  };

  const resumeParserServiceMock = {
    parseFromBuffer: jest.fn(),
  };

  const extractionAgentServiceMock = {
    extractFromDocumentText: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    profilesTable.clear();
    resumeParserServiceMock.parseFromBuffer.mockResolvedValue('parsed document');
    extractionAgentServiceMock.extractFromDocumentText.mockResolvedValue({
      resumeData: { summary: 'Extracted summary', skills: [] },
      warnings: [],
      model: 'test-model',
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CandidateProfilesService,
        {
          provide: 'DYNAMO_CLIENT',
          useValue: dynamoClientMock,
        },
        {
          provide: ResumeParserService,
          useValue: resumeParserServiceMock,
        },
        {
          provide: ExtractionAgentService,
          useValue: extractionAgentServiceMock,
        },
      ],
    }).compile();

    service = module.get<CandidateProfilesService>(CandidateProfilesService);
  });

  it('returns null when profile is not found by userId', async () => {
    const result = await service.getByUserId('user-missing');

    expect(result).toBeNull();
  });

  it('creates profile when upserting a new user', async () => {
    const result = await service.upsertByUserId('user-1', {
      name: 'John Doe',
      email: 'john@example.com',
    });

    expect(result.userId).toBe('user-1');
    expect(result.name).toBe('John Doe');
    expect(result.email).toBe('john@example.com');
    expect(result.id).toBeDefined();
    expect(result.createdAt).toBeGreaterThan(0);
    expect(result.updatedAt).toBeGreaterThan(0);

    const persisted = Array.from(profilesTable.values())[0];
    expect(persisted.userId).toBe('user-1');
  });

  it('preserves createdAt and updates updatedAt when profile already exists', async () => {
    profilesTable.set('candidate-1', {
      id: 'candidate-1',
      userId: 'user-1',
      name: 'Old Name',
      createdAt: 100,
      updatedAt: 100,
      masterData: { summary: 'old' },
    });

    const result = await service.upsertByUserId('user-1', {
      name: 'New Name',
    });

    expect(result.id).toBe('candidate-1');
    expect(result.name).toBe('New Name');
    expect(result.createdAt).toBe(100);
    expect(result.updatedAt).toBeGreaterThan(100);
    expect(result.masterData).toEqual({ summary: 'old' });
  });

  it('throws NotFoundException when updating masterData for missing profile', async () => {
    await expect(
      service.updateMasterDataByUserId('missing-user', { summary: 'x' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('updates masterData for existing profile', async () => {
    profilesTable.set('candidate-2', {
      id: 'candidate-2',
      userId: 'user-2',
      name: 'Ana',
      createdAt: 10,
      updatedAt: 20,
      masterData: { summary: 'old' },
    });

    const result = await service.updateMasterDataByUserId('user-2', {
      summary: 'new',
      skills: ['NestJS'],
    });

    expect(result.id).toBe('candidate-2');
    expect(result.masterData).toEqual(
      expect.objectContaining({
        summary: 'new',
      }),
    );
    expect(result.updatedAt).toBeGreaterThan(20);
  });

  it('creates base profile from pdf when missing and saves extracted masterData', async () => {
    const result = await service.extractBaseProfileFromPdf(
      'user-new',
      Buffer.from('pdf-bytes'),
      'application/pdf',
    );

    expect(resumeParserServiceMock.parseFromBuffer).toHaveBeenCalledWith(
      expect.any(Buffer),
      'application/pdf',
    );
    expect(extractionAgentServiceMock.extractFromDocumentText).toHaveBeenCalledWith(
      expect.objectContaining({
        candidateId: result.id,
        sourcePdfKey: '',
        documentText: 'parsed document',
      }),
    );
    expect(result.userId).toBe('user-new');
    expect(result.masterData).toEqual(
      expect.objectContaining({
        summary: 'Extracted summary',
      }),
    );
  });

  it('blocks extraction when profile base is already configured', async () => {
    profilesTable.set('candidate-configured', {
      id: 'candidate-configured',
      userId: 'user-locked',
      createdAt: 10,
      updatedAt: 20,
      masterData: { summary: 'already configured' },
    });

    await expect(
      service.extractBaseProfileFromPdf(
        'user-locked',
        Buffer.from('pdf-bytes'),
        'application/pdf',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(resumeParserServiceMock.parseFromBuffer).not.toHaveBeenCalled();
    expect(extractionAgentServiceMock.extractFromDocumentText).not.toHaveBeenCalled();
  });

  it('rejects non-pdf uploads for base extraction', async () => {
    await expect(
      service.extractBaseProfileFromPdf(
        'user-non-pdf',
        Buffer.from('doc-bytes'),
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(resumeParserServiceMock.parseFromBuffer).not.toHaveBeenCalled();
    expect(extractionAgentServiceMock.extractFromDocumentText).not.toHaveBeenCalled();
  });

  it('propagates parser bad request (invalid/corrupted pdf)', async () => {
    resumeParserServiceMock.parseFromBuffer.mockRejectedValueOnce(
      new ResumeParseException('pdf_corrupted', 'PDF corrompido ou incompleto.'),
    );

    await expect(
      service.extractBaseProfileFromPdf(
        'user-parser-fail',
        Buffer.from('pdf-bytes'),
        'application/pdf',
      ),
    ).rejects.toThrow('PDF corrompido ou incompleto.');

    expect(extractionAgentServiceMock.extractFromDocumentText).not.toHaveBeenCalled();
  });

  it('throws internal server error when extraction agent fails', async () => {
    extractionAgentServiceMock.extractFromDocumentText.mockRejectedValueOnce(
      new Error('extract failed'),
    );

    await expect(
      service.extractBaseProfileFromPdf(
        'user-extract-fail',
        Buffer.from('pdf-bytes'),
        'application/pdf',
      ),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
