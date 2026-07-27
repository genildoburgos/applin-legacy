'use client';

/**
 * SafeTrans — a hydration-safe wrapper around react-i18next's <Trans>.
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

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Trans, type TransProps } from 'react-i18next';
import i18n from '@/i18n';
import { getRouteUiLanguage } from '@/lib/seo/route-locale';

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

type SafeTransProps = TransProps<string>;

export function SafeTrans(props: SafeTransProps) {
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pathname = usePathname();
  const routeLanguage = getRouteUiLanguage(pathname);

  if (routeLanguage !== 'pt') {
    return (
      <Trans
        {...props}
        i18n={i18n}
        tOptions={{ ...(props.tOptions ?? {}), lng: routeLanguage }}
      />
    );
  }

  // Before mount: force 'pt' so the client output matches the SSR HTML.
  if (!mounted && i18n.language !== 'pt') {
    return (
      <Trans
        {...props}
        i18n={i18n}
        // Override the i18n instance language by providing a fixed-language instance
        tOptions={{ ...(props.tOptions ?? {}), lng: 'pt' }}
      />
    );
  }

  return <Trans {...props} />;
}
