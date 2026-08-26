import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationAgentService } from './optimization-agent.service';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';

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
          recommendations: ['Get certified'],
        },
      },
      rawText: '',
    });

    const result = await service.optimize({
      resumeId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test' },
      targetLanguage: 'pt',
    });

    expect(result.resumeData.name).toBe('Test');
    expect(result.analysis.alignmentScore).toBe(85);
    expect(result.analysis.improvements).toHaveLength(1);
    expect(result.analysis.strengths).toContain('Good experience');
  });

  describe('system prompt contract', () => {
    let systemPrompt: string;

    beforeEach(async () => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { optimizedResume: { name: 'Test' } },
        rawText: '',
      });

      await service.optimize({
        resumeId: '1',
        jobDescription: 'jd',
        resumeData: { name: 'Test' },
        targetLanguage: 'pt',
      });

      systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    });

    it('requires JSON without markdown', () => {
      expect(systemPrompt).toContain('sem markdown');
      expect(systemPrompt).toContain('JSON válido');
    });

    it('declares optimizedResume key in output schema', () => {
      expect(systemPrompt).toContain('"optimizedResume"');
    });

    it('declares analysis key in output schema', () => {
      expect(systemPrompt).toContain('"analysis"');
    });

    it('lists all required optimizedResume properties', () => {
      const required = [
        'template_key',
        'lang',
        'name',
        'title',
        'email',
        'phone_e164',
        'phone_display',
        'location',
        'linkedin_url',
        'github_url',
        'extra_links',
        'summary',
        'skills',
        'experience',
        'education',
        'certifications',
        'projects',
        'languages',
      ];
      for (const prop of required) {
        expect(systemPrompt).toContain(`"${prop}"`);
      }
    });

    it('prohibits inventing experiences and metrics', () => {
      expect(systemPrompt).toMatch(/[Nn]unca invente/);
      expect(systemPrompt).toMatch(/métricas/);
    });

    it('prohibits altering personal data, companies and dates', () => {
      expect(systemPrompt).toMatch(/[Nn]ão altere/);
    });

    it('prohibits removing existing items', () => {
      expect(systemPrompt).toMatch(/[Nn]ão remova/);
    });

    it('enforces summary length limit', () => {
      expect(systemPrompt).toMatch(/550/);
      expect(systemPrompt).toMatch(/3 frases/);
    });

    it('enforces ATS analysis item limits', () => {
      expect(systemPrompt).toMatch(/strengths.*máx 3/);
      expect(systemPrompt).toMatch(/attentionPoints.*máx 2/);
      expect(systemPrompt).toMatch(/recommendations.*máx 2/);
      expect(systemPrompt).toMatch(/improvements.*2.{1,4}3/);
    });

    it('does not contain the old invalid pseudo-schema', () => {
      // The old format listed property names without values, e.g.:
      // "template_key","lang","name"
      expect(systemPrompt).not.toMatch(/"template_key","lang"/);
    });
  });

  describe('language directive', () => {
    it.each([
      ['pt', 'português'],
      ['en', 'English'],
      ['es', 'español'],
    ] as const)('includes correct directive for lang=%s', async (lang, keyword) => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { optimizedResume: { name: 'Test' } },
        rawText: '',
      });

      await service.optimize({
        resumeId: '1',
        jobDescription: 'jd',
        resumeData: { name: 'Test' },
        targetLanguage: lang,
      });

      const systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
      expect(systemPrompt).toContain(keyword);
    });
  });

  it('should serialize resume data without pretty-print whitespace', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { optimizedResume: { name: 'Test' } },
      rawText: '',
    });

    await service.optimize({
      resumeId: '1',
      jobDescription: 'jd',
      resumeData: { name: 'Test', skills: ['TypeScript'] },
      targetLanguage: 'pt',
    });

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain('{"name":"Test","skills":["TypeScript"]}');
    expect(userPrompt).not.toContain('  "name"');
  });

  it('user prompt contains job description and resume data, no duplicate rules', async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: { optimizedResume: { name: 'Ana' } },
      rawText: '',
    });

    await service.optimize({
      resumeId: '1',
      jobDescription: 'Engenheiro de Software Senior',
      resumeData: { name: 'Ana', title: 'Dev' },
      targetLanguage: 'pt',
    });

    const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
    expect(userPrompt).toContain('Engenheiro de Software Senior');
    expect(userPrompt).toContain('"name":"Ana"');
    // Rules must not be duplicated in user prompt
    expect(userPrompt).not.toContain('INTEGRIDADE FACTUAL');
    expect(userPrompt).not.toContain('OTIMIZAÇÃO');
  });
});
