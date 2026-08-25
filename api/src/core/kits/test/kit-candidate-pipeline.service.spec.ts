import { BadRequestException } from '@nestjs/common';
import { KitCandidatePipelineService } from '../kit-candidate-pipeline.service';

describe('KitCandidatePipelineService', () => {
  const parser = {
    parseFromText: jest.fn().mockReturnValue('parsed resume'),
    parseFromBuffer: jest.fn().mockResolvedValue('parsed file'),
  };
  const extractor = {
    extractFromDocumentText: jest.fn().mockResolvedValue({
      resumeData: { name: 'Ada', experience: [] },
      warnings: [],
      model: 'extract-model',
    }),
  };
  const client = { send: jest.fn().mockResolvedValue({}) };

  beforeEach(() => jest.clearAllMocks());

  it('parses, extracts, normalizes and persists a kit candidate', async () => {
    const service = new KitCandidatePipelineService(
      client as never,
      parser as never,
      extractor as never,
    );

    const result = await service.create({
      candidateId: 'candidate-1',
      rawText: 'Ada Lovelace',
      targetLanguage: 'pt',
      jobDescription: 'Backend engineer',
    });

    expect(parser.parseFromText).toHaveBeenCalledWith('Ada Lovelace');
    expect(extractor.extractFromDocumentText).toHaveBeenCalledWith({
      candidateId: 'candidate-1',
      sourcePdfKey: '',
      documentText: 'parsed resume',
      languageHint: 'pt',
    });
    expect(client.send).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      candidateId: 'candidate-1',
      jobDescription: 'Backend engineer',
      extractionModel: 'extract-model',
    });
    expect(result.resumeId).toEqual(expect.any(String));
  });

  it('rejects requests without a source', async () => {
    const service = new KitCandidatePipelineService(
      client as never,
      parser as never,
      extractor as never,
    );

    await expect(
      service.create({ candidateId: 'candidate-1', targetLanguage: 'pt' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(client.send).not.toHaveBeenCalled();
  });
});
