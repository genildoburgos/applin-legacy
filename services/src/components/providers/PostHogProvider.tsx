'use client';

import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/**
 * Tracks SPA navigations manually. PostHog's built-in `capture_pageview`
 * fires only on SDK init (first load), so we need to capture subsequent
 * route changes ourselves via Next.js navigation hooks.
 *
 * Must be wrapped in <Suspense> because useSearchParams() opts the component
 * out of static rendering and requires a client boundary.
 */
function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!posthog.__loaded) return;
    const url = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
    posthog.capture('$pageview', { $current_url: url });
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';

    if (key && !posthog.__loaded) {
      posthog.init(key, {
        api_host: host,
        person_profiles: 'identified_only',
        // Disabled: we handle pageviews manually via PostHogPageView
        // to avoid double-counting on init and to cover SPA route changes.
        capture_pageview: false,
      });
    }
  }, []);

  return (
    <PHProvider client={posthog}>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </PHProvider>
  );
}
