import { ASSISTANT_FLOWS } from './assistant.config';
import type { AssistantFlowConfig } from './assistant.types';

export function normalizeIntentText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textIncludesIntentKeyword(text: string, keyword: string): boolean {
  if (keyword.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}([^a-z0-9]|$)`).test(text);
  }
  return text.includes(keyword);
}

export function detectObjectiveFromText(text: string): AssistantFlowConfig | null {
  const normalizedText = normalizeIntentText(text);

  for (const [key, flow] of Object.entries(ASSISTANT_FLOWS)) {
    if (key === 'geral') continue;
    const match = flow.intentKeywords.some((keyword) =>
      textIncludesIntentKeyword(normalizedText, keyword)
    );
    if (match) {
      return flow;
    }
  }

  return null;
}
