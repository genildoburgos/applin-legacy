import { Test, TestingModule } from '@nestjs/testing';
import { AiGatewayService } from './ai-gateway.service';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ServiceUnavailableException } from '@nestjs/common';
import { MonitoringService } from '../../core/monitoring/monitoring.service';

jest.mock('@google/generative-ai');

describe('AiGatewayService', () => {
  let service: AiGatewayService;
  let mockGoogleAI: jest.Mocked<GoogleGenerativeAI>;
  let monitoringServiceMock: {
    trackAiGeneration: jest.Mock;
    trackAiError: jest.Mock;
    trackAiGenerationByModel: jest.Mock;
    trackAiErrorByModel: jest.Mock;
  };

  beforeEach(async () => {
    monitoringServiceMock = {
      trackAiGeneration: jest.fn(),
      trackAiError: jest.fn(),
      trackAiGenerationByModel: jest.fn(),
      trackAiErrorByModel: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiGatewayService,
        { provide: MonitoringService, useValue: monitoringServiceMock },
      ],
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
    delete process.env.AI_KEY_FORBIDDEN_COOLDOWN_MS;
    delete process.env.AI_RATE_LIMIT_COOLDOWN_MS;
    delete process.env.AI_MAX_ATTEMPTS_TOTAL;
    delete process.env.AI_MAX_KEYS_PER_REQUEST;
    delete process.env.AI_MAX_LATENCY_MS;
  });

  it('should fallback to next key on the same model before rotating model', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_MODEL_MEDIUM = 'medium';

    const primaryModel = {
      generateContent: jest.fn().mockRejectedValue(new Error('Primary failed')),
    };
    const mediumModel = {
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true, model: 'medium' }) },
      }),
    };

    mockGoogleAI.getGenerativeModel.mockImplementation(({ model }) => {
      if (model === 'primary') return primaryModel as any;
      if (model === 'medium') return mediumModel as any;
      return {} as any;
    });

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true, model: 'medium' });
    expect(primaryModel.generateContent).toHaveBeenCalledTimes(2);
    expect(mediumModel.generateContent).toHaveBeenCalledTimes(1);
    expect((GoogleGenerativeAI as unknown as jest.Mock).mock.calls).toEqual(
      expect.arrayContaining([['key1'], ['key2']])
    );
  });

  it('should rotate to next key on 403 forbidden', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2';
    process.env.AI_MODEL_PRIMARY = 'primary';

    const model403ThenOk = {
      generateContent: jest.fn()
        .mockRejectedValueOnce(new Error('403 Forbidden: project denied access'))
        .mockResolvedValueOnce({
          response: { text: () => JSON.stringify({ success: true }) },
        }),
    };
    mockGoogleAI.getGenerativeModel.mockReturnValue(model403ThenOk as any);

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true });
    expect((GoogleGenerativeAI as unknown as jest.Mock).mock.calls).toEqual(
      expect.arrayContaining([['key1'], ['key2']]),
    );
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

  it('should fallback to operation model when tier models fail', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_MODEL_MEDIUM = 'medium';
    process.env.AI_MODEL_LIGHT = 'light';
    process.env.GEMINI_MODEL_OPTIMIZE = 'legacy-optimize';

    const failingModel = {
      generateContent: jest.fn().mockRejectedValue(new Error('tier failed')),
    };
    const legacyModel = {
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true, model: 'legacy-optimize' }) },
      }),
    };

    mockGoogleAI.getGenerativeModel.mockImplementation(({ model }) => {
      if (model === 'legacy-optimize') return legacyModel as any;
      return failingModel as any;
    });

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true, model: 'legacy-optimize' });
    expect(legacyModel.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should not retry the same model when model is not found (404)', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2,key3';
    process.env.AI_MODEL_PRIMARY = 'missing-model';
    process.env.AI_MODEL_MEDIUM = 'medium';

    const missingModel = {
      generateContent: jest.fn().mockRejectedValue(
        new Error('404 Not Found: model is not found for API version'),
      ),
    };
    const mediumModel = {
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true, model: 'medium' }) },
      }),
    };

    mockGoogleAI.getGenerativeModel.mockImplementation(({ model }) => {
      if (model === 'missing-model') return missingModel as any;
      if (model === 'medium') return mediumModel as any;
      return {} as any;
    });

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });

    expect(result.parsed).toEqual({ success: true, model: 'medium' });
    expect(missingModel.generateContent).toHaveBeenCalledTimes(1);
    expect(mediumModel.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should throw if all models and keys fail', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    
    mockGoogleAI.getGenerativeModel.mockReturnValue({
      generateContent: jest.fn().mockRejectedValue(new Error('Fatal')),
    } as any);

    await expect(service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' }))
      .rejects.toThrow(ServiceUnavailableException);
  });

  it('should put forbidden key in cooldown and rotate to next key', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_KEY_FORBIDDEN_COOLDOWN_MS = '600000';

    const mockModel = {
      generateContent: jest
        .fn()
        .mockRejectedValueOnce(new Error('403 Forbidden: project denied access'))
        .mockResolvedValue({
          response: { text: () => JSON.stringify({ success: true }) },
        }),
    };
    mockGoogleAI.getGenerativeModel.mockReturnValue(mockModel as any);

    const firstResult = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });
    expect(firstResult.parsed).toEqual({ success: true });

    const secondResult = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });
    expect(secondResult.parsed).toEqual({ success: true });

    // first attempt used key1 and failed with 403; next attempts should avoid key1 during cooldown.
    expect((GoogleGenerativeAI as unknown as jest.Mock).mock.calls).toEqual(
      expect.arrayContaining([[ 'key1' ], [ 'key2' ]]),
    );
  });

  it('should include failure category in exhausted-attempts message', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    process.env.AI_MODEL_PRIMARY = 'primary';

    mockGoogleAI.getGenerativeModel.mockReturnValue({
      generateContent: jest.fn().mockRejectedValue(new Error('403 Forbidden: denied access')),
    } as any);

    await expect(
      service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' }),
    ).rejects.toThrow(/Categoria final: API_KEY_FORBIDDEN/);
  });

  it('should apply rate-limit cooldown per key+model and continue to another model', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_MODEL_MEDIUM = 'medium';
    process.env.AI_RATE_LIMIT_COOLDOWN_MS = '600000';

    const primaryModel = {
      generateContent: jest.fn().mockRejectedValue(new Error('429 Too Many Requests retry in 55s')),
    };
    const mediumModel = {
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true, model: 'medium' }) },
      }),
    };
    mockGoogleAI.getGenerativeModel.mockImplementation(({ model }) => {
      if (model === 'primary') return primaryModel as any;
      if (model === 'medium') return mediumModel as any;
      return {} as any;
    });

    const result = await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });
    expect(result.parsed).toEqual({ success: true, model: 'medium' });
    expect(primaryModel.generateContent).toHaveBeenCalledTimes(1);
    expect(mediumModel.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should fail fast when max attempts total is reached', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2,key3';
    process.env.AI_MODEL_PRIMARY = 'primary';
    process.env.AI_MODEL_MEDIUM = 'medium';
    process.env.AI_MAX_ATTEMPTS_TOTAL = '1';

    mockGoogleAI.getGenerativeModel.mockReturnValue({
      generateContent: jest.fn().mockRejectedValue(new Error('429 Too Many Requests')),
    } as any);

    await expect(
      service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' }),
    ).rejects.toThrow(/Limite de tentativas atingido/);
  });

  it('should call trackAiGeneration on success', async () => {
    process.env.GEMINI_API_KEYS = 'key1';
    mockGoogleAI.getGenerativeModel.mockReturnValue({
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify({ success: true }) },
      }),
    } as any);

    await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });
    expect(monitoringServiceMock.trackAiGeneration).toHaveBeenCalled();
    expect(monitoringServiceMock.trackAiGenerationByModel).toHaveBeenCalled();
    expect(monitoringServiceMock.trackAiError).not.toHaveBeenCalled();
    expect(monitoringServiceMock.trackAiErrorByModel).not.toHaveBeenCalled();
  });

  it('should call trackAiError and trackAiGeneration when retrying then succeeding', async () => {
    process.env.GEMINI_API_KEYS = 'key1,key2';
    const model = {
      generateContent: jest.fn()
        .mockRejectedValueOnce(new Error('temporary rate limit'))
        .mockResolvedValueOnce({
          response: { text: () => JSON.stringify({ success: true }) },
        }),
    };
    mockGoogleAI.getGenerativeModel.mockReturnValue(model as any);

    await service.generateJsonFromPrompt('sys', 'user', { operation: 'optimize' });
    expect(monitoringServiceMock.trackAiError).toHaveBeenCalledTimes(1);
    expect(monitoringServiceMock.trackAiErrorByModel).toHaveBeenCalledTimes(1);
    expect(monitoringServiceMock.trackAiGeneration).toHaveBeenCalledTimes(1);
    expect(monitoringServiceMock.trackAiGenerationByModel).toHaveBeenCalledTimes(1);
  });
});
