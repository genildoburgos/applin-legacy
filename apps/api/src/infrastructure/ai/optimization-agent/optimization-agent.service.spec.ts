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

  it('should return optimized resume and analysis', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: {
        optimizedResume: { name: 'Test' },
        analysis: {
          alignmentScore: 85,
          improvements: [{ title: 'Add skill', description: 'Added skill' }],
          strengths: ['Good experience'],
          attentionPoints: ['Missing certs'],
          recommendations: ['Get certified']
        }
      },
      rawText: '',
    });

    const result = await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
    });

    expect(result.resumeData.name).toBe('Test');
    expect(result.analysis.alignmentScore).toBe(85);
    expect(result.analysis.improvements).toHaveLength(1);
    expect(result.analysis.strengths).toContain('Good experience');
    
    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('Você otimiza currículos e realiza análise ATS simultaneamente');
  });

  it('should enforce merged prompt rules', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { optimizedResume: { name: 'Test' } },
      rawText: '',
    });

    await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
    });

    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('Retorne APENAS um JSON válido');
    expect(systemPrompt).toContain('"optimizedResume":');
    expect(systemPrompt).toContain('"analysis":');
    expect(systemPrompt).toContain('REGRAS DA ANÁLISE ATS');
  });

  it('should serialize resume data without pretty-print whitespace', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { optimizedResume: { name: 'Test' } },
      rawText: '',
    });

    await service.optimize({
      candidateId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test', skills: ['TypeScript'] },
      targetLanguage: 'pt',
    });

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain('{"name":"Test","skills":["TypeScript"]}');
    expect(userPrompt).not.toContain('  "name"');
  });
});
