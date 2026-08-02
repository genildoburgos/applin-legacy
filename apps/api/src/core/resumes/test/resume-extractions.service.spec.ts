import { Test, TestingModule } from '@nestjs/testing';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { ResumeExtractionsService } from '../resume-extractions.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';

describe('ResumeExtractionsService', () => {
  const dynamoClient = {
    send: jest.fn(),
  };
  const resumeParserService = {
    parseFromBuffer: jest.fn(),
    parseFromText: jest.fn(),
  };
  const extractionAgent = {
    extractFromDocumentText: jest.fn(),
  };

  let service: ResumeExtractionsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumeExtractionsService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClient },
        { provide: ResumeParserService, useValue: resumeParserService },
        { provide: ExtractionAgentService, useValue: extractionAgent },
      ],
    }).compile();

    service = module.get<ResumeExtractionsService>(ResumeExtractionsService);
  });

  it('returns failed without parsing when the temporary table is missing', async () => {
    dynamoClient.send.mockRejectedValueOnce({
      name: 'ResourceNotFoundException',
      message: 'Requested resource not found',
    });

    const result = await service.start({
      fileBuffer: Buffer.from('pdf'),
      mimeType: 'application/pdf',
      targetLanguage: 'pt',
    });

    expect(result).toEqual({ status: 'failed' });
    expect(dynamoClient.send).toHaveBeenCalledWith(expect.any(PutCommand));
    expect(resumeParserService.parseFromBuffer).not.toHaveBeenCalled();
    expect(extractionAgent.extractFromDocumentText).not.toHaveBeenCalled();
  });
});
