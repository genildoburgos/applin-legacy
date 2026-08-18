'use client';

/**
 * SafeTrans renders the fixed Portuguese translation bundle.
 *
 * Problem: <Trans> reads `i18n.language` from the singleton directly. If the
 * user has a non-'pt' language saved in localStorage, the singleton may already
 * have that language when the client bundle runs, causing the client-rendered
 * text to differ from the server-rendered HTML → hydration mismatch.
 *
 * Solution: Before the component mounts (i.e. during the hydration commit),
 * force the translation to resolve against 'pt' — matching SSR output exactly.
 * After mount, the real language takes effect through a normal re-render.
 */

import { useSafeTranslation } from '@/hooks/useSafeTranslation';

interface SafeTransProps { i18nKey: string; values?: Record<string, unknown>; defaults?: string; defaultValue?: string; components?: React.ReactNode[]; children?: React.ReactNode }

export function SafeTrans({ i18nKey, values, children }: SafeTransProps) {
  const { t } = useSafeTranslation();
  const text = t(i18nKey, values);
  return <>{text === i18nKey ? children ?? text : text}</>;
}
