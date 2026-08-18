import pt from '@/i18n/locales/pt.json';

type TranslationOptions = Record<string, unknown> & { defaultValue?: unknown; returnObjects?: boolean };

function lookup(key: string): unknown {
  return key.split('.').reduce<unknown>((value, part) => {
    if (value && typeof value === 'object' && part in value) return (value as Record<string, unknown>)[part];
    return undefined;
  }, pt);
}

function translate(key: string, options: TranslationOptions & { returnObjects: true }): unknown;
function translate(key: string, defaultValue: string): string;
function translate(key: string, options?: TranslationOptions): string;
function translate(key: string, options?: TranslationOptions | string): string | unknown {
  if (typeof options === 'string') options = { defaultValue: options };
  const value = lookup(key);
  if (options?.returnObjects) return value ?? options?.defaultValue ?? key;
  if (typeof value !== 'string') return String(options?.defaultValue ?? key);
  return value.replace(/{{\s*([^}]+)\s*}}/g, (_, name: string) => String(options?.[name.trim()] ?? ''));
}

export function useSafeTranslation() {
  return { t: translate, i18n: { language: 'pt', getFixedT: (_locale?: string) => translate } };
}
