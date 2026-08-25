import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ATTRIBUTION_STORAGE_KEY,
  resetAttributionSession,
  type AttributionSnapshot,
} from '@/lib/attribution';
import { useUtmParams } from './useUtmParams';

vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
}));

function setCurrentUrl(path: string): void {
  window.history.pushState({}, '', path);
}

describe('useUtmParams', () => {
  beforeEach(() => {
    localStorage.clear();
    resetAttributionSession();
    setCurrentUrl('/lp/instagram');
  });

  it('resolves all UTM params from the current URL on mount', () => {
    setCurrentUrl('/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test&utm_content=texto&utm_term=cv');

    const { result } = renderHook(() => useUtmParams());

    expect(result.current.isReady).toBe(true);
    expect(result.current.utmParams).toEqual({
      utm_source: 'instagram',
      utm_medium: 'stories',
      utm_campaign: 'seo_test',
      utm_content: 'texto',
      utm_term: 'cv',
    });
    expect(result.current.hasUtms).toBe(true);
    expect(result.current.buildCanvasUrl()).toBe(
      '/servicos?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test&utm_content=texto&utm_term=cv',
    );
  });

  it('resolves without UTMs and keeps canvas URL clean', async () => {
    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({});
    expect(result.current.hasUtms).toBe(false);
    expect(result.current.buildCanvasUrl()).toBe('/servicos');
  });

  it('preserves only present UTM params', async () => {
    setCurrentUrl('/lp/google?utm_source=google');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({ utm_source: 'google' });
    expect(result.current.buildCanvasUrl()).toBe('/servicos?utm_source=google');
  });

  it('does not reuse UTMs from an expired attribution snapshot', async () => {
    const expiredSnapshot: AttributionSnapshot = {
      firstTouch: {
        utm_source: 'facebook',
        landingPage: '/lp/facebook',
        initialUrl: 'https://applin.com.br/lp/facebook?utm_source=facebook',
        capturedAt: '2020-01-01T00:00:00.000Z',
        trafficType: 'utm',
      },
      lastTouch: {
        utm_source: 'facebook',
        landingPage: '/lp/facebook',
        initialUrl: 'https://applin.com.br/lp/facebook?utm_source=facebook',
        capturedAt: '2020-01-01T00:00:00.000Z',
        trafficType: 'utm',
      },
      expiresAt: '2020-01-31T00:00:00.000Z',
    };
    localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(expiredSnapshot));
    setCurrentUrl('/canvas');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({});
    expect(result.current.buildCanvasUrl()).toBe('/servicos');
  });

  it('includes lang parameter in canvas URL when on localized landing page', async () => {
    setCurrentUrl('/en/ai-resume-builder?utm_source=google');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({ utm_source: 'google' });
    expect(result.current.buildCanvasUrl()).toBe('/servicos?utm_source=google&lang=en');
  });

  it('includes lang parameter in canvas URL for Spanish locale as well', async () => {
    setCurrentUrl('/es/creador-curriculum-ia');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.buildCanvasUrl()).toBe('/servicos?lang=es');
  });

  it('detects persona automatically from the current pathname', async () => {
    setCurrentUrl('/curriculo-para-estagio');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.buildCanvasUrl()).toBe('/servicos?para=estagio');
  });

  it('allows overriding or suppressing auto-detected persona', async () => {
    setCurrentUrl('/curriculo-para-estagio');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    // Explicit override
    expect(result.current.buildCanvasUrl({ para: 'programador' })).toBe('/servicos?para=programador');
    // Suppress auto-detection by passing null
    expect(result.current.buildCanvasUrl({ para: null })).toBe('/servicos');
  });
});
