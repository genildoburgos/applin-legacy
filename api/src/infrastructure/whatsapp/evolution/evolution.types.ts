export interface EvolutionWebhookPayload {
  event?: string;
  instance?: string;
  data?: Record<string, unknown> | Record<string, unknown>[];
  [key: string]: unknown;
}

export interface EvolutionSendTextInput {
  instance: string;
  number: string;
  text: string;
  delay?: number;
}
