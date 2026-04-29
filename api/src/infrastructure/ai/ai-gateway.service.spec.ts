import { Test, TestingModule } from '@nestjs/testing';
import { AiGatewayService } from './ai-gateway.service';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ServiceUnavailableException } from '@nestjs/common';

jest.mock('@google/generative-ai');

describe('AiGatewayService', () => {
  let service: AiGatewayService;
  let mockGoogleAI: jest.Mocked<GoogleGenerativeAI>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AiGatewayService],
    }).compile();

    service = module.get<AiGatewayService>(AiGatewayService);
    mockGoogleAI = new GoogleGenerativeAI('test-key') as jest.Mocked<GoogleGenerativeAI>;
    (GoogleGenerativeAI as unknown as jest.Mock).mockImplementation(() => mockGoogleAI);
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.GEMINI_API_KEYS;
    delete process.env.GEMINI_API_KEY;
    delete process.env.AI_MODEL_PRIMARY;
    delete process.env.AI_MODEL_MEDIUM;
    delete process.env.AI_MODEL_LIGHT;
  });

  it('should rotate through API keys on failure', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2';
    process.env.AI_MODEL_PRIMARY = 'primary';

    const mockModel = {
      generateContent: jest.fn()
        .mockRejectedValueOnce(new Error('Key 1 failed'))
        .mockResolvedValueOnce({
          response: { text: () => JSON.stringify({ success: true }) },
        }),
    };
    mockGoogleAI.getGenerativeModel.mockReturnValue(mockModel as any);

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true });
    expect(GoogleGenerativeAI).toHaveBeenCalledTimes(3);
    expect(GoogleGenerativeAI).toHaveBeenNthCalledWith(2, 'key1');
    expect(GoogleGenerativeAI).toHaveBeenNthCalledWith(3, 'key2');
  });

  it('should fallback to next model if all keys fail for primary', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_MODEL_MEDIUM = 'medium';

    const mockModelPrimary = {
      generateContent: jest.fn().mockRejectedValue(new Error('Primary failed')),
    };
    const mockModelMedium = {
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true, model: 'medium' }) },
      }),
    };

    mockGoogleAI.getGenerativeModel.mockImplementation(({ model }) => {
      if (model === 'primary') return mockModelPrimary as any;
      if (model === 'medium') return mockModelMedium as any;
      return {} as any;
    });

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true, model: 'medium' });
    expect(mockModelPrimary.generateContent).toHaveBeenCalledTimes(1);
    expect(mockModelMedium.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should throw if all models and keys fail', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    
    mockGoogleAI.getGenerativeModel.mockReturnValue({
      generateContent: jest.fn().mockRejectedValue(new Error('Fatal')),
    } as any);

    await expect(service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' }))
      .rejects.toThrow(ServiceUnavailableException);
  });
});
