import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationAgentService } from './optimization-agent.service';
import { AiGatewayService } from '../ai-gateway.service';

describe('OptimizationAgentService', () => {
  let service: OptimizationAgentService;
  let aiGatewayMock: jest.Mocked<AiGatewayService>;

  beforeEach(async () => {
    aiGatewayMock = {
      generateJsonFromPrompt: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OptimizationAgentService,
        { provide: AiGatewayService, useValue: aiGatewayMock },
      ],
    }).compile();

    service = module.get<OptimizationAgentService>(OptimizationAgentService);
  });

  it('should include atsScore if gerar_ats_score is true', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { name: 'Test', atsScore: 85 },
      rawText: '',
    });

    const result = await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
      gerar_ats_score: true,
    });

    expect(result.resumeData.atsScore).toBe(85);
    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('"atsScore":');
  });

  it('should remove atsScore if gerar_ats_score is false even if AI returns it', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { name: 'Test', atsScore: 85 },
      rawText: '',
    });

    const result = await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
      gerar_ats_score: false,
    });

    expect(result.resumeData.atsScore).toBeUndefined();
    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).not.toContain('"atsScore":');
  });

  it('should include improvementTips if gerar_melhoria is true', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { name: 'Test', improvementTips: ['tip1'] },
      rawText: '',
    });

    const result = await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
      gerar_melhoria: true,
    });

    expect(result.resumeData.improvementTips).toEqual(['tip1']);
    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('"improvementTips":');
  });
});
