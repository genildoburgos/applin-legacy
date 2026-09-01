import { buildAgentDemoGraph } from './agent-demo.graph';
import type { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';

const initialState = {
  conversationId: 'test-conversation',
  channel: 'app' as const,
  question: 'Como exporto meu currículo?',
};

describe('agent demo graph', () => {
  it('routes smalltalk without calling the AI twice', async () => {
    const ai = {
      generateJsonFromPrompt: jest.fn().mockResolvedValue({
        parsed: { intent: 'smalltalk', confidence: 1 },
        modelUsed: 'test-model',
      }),
    } as unknown as AiGatewayService;

    const result = await buildAgentDemoGraph(ai).invoke({
      ...initialState,
      question: 'Olá',
    });

    expect(result.answer).toContain('Olá!');
    expect(result.shouldHandoff).toBe(false);
    expect(ai.generateJsonFromPrompt).toHaveBeenCalledTimes(1);
  });

  it('returns a handoff response when the FAQ model fails', async () => {
    const ai = {
      generateJsonFromPrompt: jest
        .fn()
        .mockResolvedValueOnce({ parsed: { intent: 'faq', confidence: 0.9 } })
        .mockRejectedValueOnce(new Error('provider unavailable')),
    } as unknown as AiGatewayService;

    const result = await buildAgentDemoGraph(ai).invoke(initialState);

    expect(result.answer).toContain('encaminhar');
    expect(result.shouldHandoff).toBe(true);
  });
});
