import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUtmParams } from './useUtmParams';

function setCurrentUrl(path: string): void {
  window.history.pushState({}, '', path);
}

describe('useUtmParams', () => {
  beforeEach(() => {
    localStorage.clear();
    setCurrentUrl('/lp/instagram');
  });

  it('starts unresolved and resolves all UTM params from the current URL', async () => {
    setCurrentUrl('/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test&utm_content=texto&utm_term=cv');

    const { result } = renderHook(() => useUtmParams());

    expect(result.current.isReady).toBe(false);
    expect(result.current.utmParams).toEqual({});
    expect(result.current.buildCanvasUrl()).toBe('/canvas');

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({
      utm_source: 'instagram',
      utm_medium: 'stories',
      utm_campaign: 'seo_test',
      utm_content: 'texto',
      utm_term: 'cv',
    });
    expect(result.current.hasUtms).toBe(true);
    expect(result.current.buildCanvasUrl()).toBe(
      '/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test&utm_content=texto&utm_term=cv',
    );
  });

  it('resolves without UTMs and keeps canvas URL clean', async () => {
    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({});
    expect(result.current.hasUtms).toBe(false);
    expect(result.current.buildCanvasUrl()).toBe('/canvas');
  });

  it('preserves only present UTM params', async () => {
    setCurrentUrl('/lp/google?utm_source=google');

    const { result } = renderHook(() => useUtmParams());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.utmParams).toEqual({ utm_source: 'google' });
    expect(result.current.buildCanvasUrl()).toBe('/canvas?utm_source=google');
  });
});
