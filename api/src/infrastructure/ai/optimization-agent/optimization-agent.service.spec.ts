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

  it('should strip atsScore and improvementTips in MVP mode', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { name: 'Test', atsScore: 85, improvementTips: ['tip1'] },
      rawText: '',
    });

    const result = await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
      gerar_ats_score: true,
      gerar_melhoria: true,
    });

    expect(result.resumeData.atsScore).toBeUndefined();
    expect(result.resumeData.improvementTips).toBeUndefined();
    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).not.toContain('"atsScore":');
    expect(systemPrompt).not.toContain('"improvementTips":');
  });

  it('should enforce lightweight MVP prompt rules', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { name: 'Test' },
      rawText: '',
    });

    await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
    });

    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('Não adicione campos extras.');
    expect(systemPrompt).toContain('Máximo de 3 frases.');
    expect(systemPrompt).toContain('Máximo de 550 caracteres.');
  });
});
