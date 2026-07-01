import { Test, TestingModule } from '@nestjs/testing';
import { AnalysisAgentService } from './analysis-agent.service';
import { AiGatewayService } from '../ai-gateway.service';

describe('AnalysisAgentService', () => {
  let service: AnalysisAgentService;
  let aiGatewayMock: jest.Mocked<AiGatewayService>;

  const validInput = {
    candidateId: 'candidate-123',
    jobDescription: 'Vaga de desenvolvedor full-stack com React e Node.js',
    resumeData: { name: 'João', title: 'Desenvolvedor', experience: [] },
    targetLanguage: 'pt' as const,
  };

  const validAiResponse = {
    alignmentScore: 72,
    strengths: [
      'Experiência com React',
      'Conhecimento em Node.js',
      'Projetos relevantes',
    ],
    attentionPoints: [
      'Falta experiência com AWS',
      'Sem certificações relevantes',
    ],
    recommendations: [
      'Adicionar projetos com AWS',
      'Buscar certificação em cloud',
    ],
  };

  beforeEach(async () => {
    aiGatewayMock = {
      generateJsonFromPrompt: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalysisAgentService,
        { provide: AiGatewayService, useValue: aiGatewayMock },
      ],
    }).compile();

    service = module.get<AnalysisAgentService>(AnalysisAgentService);
  });

  it('should return a valid analysis for a well-formed AI response', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: JSON.stringify(validAiResponse),
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.alignmentScore).toBe(72);
    expect(result.strengths).toEqual(validAiResponse.strengths);
    expect(result.attentionPoints).toEqual(validAiResponse.attentionPoints);
    expect(result.recommendations).toEqual(validAiResponse.recommendations);
  });

  it('should use operation "analysis" when calling AiGatewayService', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: JSON.stringify(validAiResponse),
    });

    await service.analyzeAlignment(validInput);

    expect(aiGatewayMock.generateJsonFromPrompt).toHaveBeenCalledTimes(1);
    const options = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][2];
    expect(options.operation).toBe('analysis');
    expect(options.candidateId).toBe('candidate-123');
  });

  it('should clamp alignmentScore above 100 to 100', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, alignmentScore: 150 },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.alignmentScore).toBe(100);
  });

  it('should clamp alignmentScore below 0 to 0', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, alignmentScore: -20 },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.alignmentScore).toBe(0);
  });

  it('should round fractional alignmentScore', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, alignmentScore: 72.7 },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.alignmentScore).toBe(73);
  });

  it('should keep strengths array length when valid items are provided', async () => {
    const sixStrengths = [
      'Ponto 1',
      'Ponto 2',
      'Ponto 3',
      'Ponto 4',
      'Ponto 5',
      'Ponto 6',
    ];
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, strengths: sixStrengths },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.strengths).toHaveLength(6);
    expect(result.strengths).toEqual(sixStrengths);
  });

  it('should keep attentionPoints array length when valid items are provided', async () => {
    const fiveItems = ['A', 'B', 'C', 'D', 'E'];
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, attentionPoints: fiveItems },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.attentionPoints).toHaveLength(5);
    expect(result.attentionPoints).toEqual(fiveItems);
  });

  it('should keep recommendations array length when valid items are provided', async () => {
    const fiveItems = ['R1', 'R2', 'R3', 'R4', 'R5'];
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, recommendations: fiveItems },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.recommendations).toHaveLength(5);
    expect(result.recommendations).toEqual(fiveItems);
  });

  it('should throw when AI returns null', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: null,
      rawText: '',
    });

    await expect(service.analyzeAlignment(validInput)).rejects.toThrow(
      'resposta inválida',
    );
  });

  it('should throw when AI returns an array instead of object', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: [1, 2, 3],
      rawText: '',
    });

    await expect(service.analyzeAlignment(validInput)).rejects.toThrow(
      'resposta inválida',
    );
  });

  it('should throw when alignmentScore is missing', async () => {
    const { alignmentScore: _alignmentScore, ...noScore } = validAiResponse;
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: noScore,
      rawText: '',
    });

    await expect(service.analyzeAlignment(validInput)).rejects.toThrow(
      'alignmentScore',
    );
  });

  it('should throw when alignmentScore is a string', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, alignmentScore: 'high' },
      rawText: '',
    });

    await expect(service.analyzeAlignment(validInput)).rejects.toThrow(
      'alignmentScore',
    );
  });

  it('should fallback when strengths is not an array', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, strengths: 'not an array' },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.strengths).toHaveLength(1);
    expect(result.strengths[0]).toContain('Curr');
  });

  it('should fallback when strengths is an empty array', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { ...validAiResponse, strengths: [] },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.strengths).toHaveLength(1);
    expect(result.strengths[0]).toContain('Curr');
  });

  it('should filter out non-string and empty items from arrays', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: {
        ...validAiResponse,
        strengths: ['Valid', '', '  ', null, 123, 'Also valid'],
      },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.strengths).toEqual(['Valid', 'Also valid']);
  });

  it('should fallback when all items in an array are invalid', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: {
        ...validAiResponse,
        recommendations: ['', '  ', null],
      },
      rawText: '',
    });

    const result = await service.analyzeAlignment(validInput);

    expect(result.recommendations).toEqual(['Revise o alinhamento com a vaga']);
  });

  it('should include the system prompt with analysis rules', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: '',
    });

    await service.analyzeAlignment(validInput);

    const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    expect(systemPrompt).toContain('alignmentScore');
    expect(systemPrompt).toContain('strengths');
    expect(systemPrompt).toContain('attentionPoints');
    expect(systemPrompt).toContain('recommendations');
    expect(systemPrompt).toContain('Não invente requisitos');
  });

  it('should include job description and resume data in user prompt', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: '',
    });

    await service.analyzeAlignment(validInput);

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain(validInput.jobDescription);
    expect(userPrompt).toContain('"name"');
    expect(userPrompt).toContain('João');
    expect(userPrompt).toContain('português');
  });

  it('should always request Brazilian Portuguese analysis for en language', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: '',
    });

    await service.analyzeAlignment({ ...validInput, targetLanguage: 'en' });

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain('português brasileiro');
    expect(userPrompt).not.toContain('inglês');
  });

  it('should always request Brazilian Portuguese analysis for es language', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: validAiResponse,
      rawText: '',
    });

    await service.analyzeAlignment({ ...validInput, targetLanguage: 'es' });

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain('português brasileiro');
    expect(userPrompt).not.toContain('espanhol');
  });
});
