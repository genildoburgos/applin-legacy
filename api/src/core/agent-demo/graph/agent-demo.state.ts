export type AgentIntent = 'faq' | 'smalltalk' | 'unknown';

export type AgentDemoState = {
  conversationId: string;
  channel: 'app' | 'whatsapp' | 'api';
  question: string;
  intent?: AgentIntent;
  confidence?: number;
  reasoning?: string;
  context?: string;
  answer?: string;
  modelUsed?: string;
  shouldHandoff?: boolean;
};
