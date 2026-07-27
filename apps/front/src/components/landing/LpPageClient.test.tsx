import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LpPageClient from './LpPageClient';

const { trackEventMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
}));

function setCurrentUrl(path: string): void {
  window.history.pushState({}, '', path);
}

vi.mock('@/hooks/useSafeTranslation', () => ({
  useSafeTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: trackEventMock,
}));

vi.mock('@/config/landingPages', () => {
  const registry: Record<string, unknown> = {
    google: {
      sections: [],
      isLeadCapture: false,
    },
    instagram: {
      sections: [],
      isLeadCapture: false,
    },
  };

  return {
    landingPagesRegistry: registry,
    getLandingPageConfig: (variant: string) => {
      if (!registry[variant]) {
        throw new Error(`Variante de landing page inválida: "${variant}"`);
      }
      return registry[variant];
    },
    isValidLpVariant: (variant: string) => Boolean(registry[variant]),
  };
});

vi.mock('@/components/layout/Footer', () => ({
  default: () => <footer>footer</footer>,
}));

vi.mock('@/components/layout/RootHeader', () => ({
  default: () => <header>header</header>,
}));

vi.mock('@/components/landing/LpHeroSection', () => ({
  default: ({ canvasUrl }: { canvasUrl: string }) => (
    <a data-testid="hero-cta" href={canvasUrl}>
      hero cta
    </a>
  ),
}));

vi.mock('@/components/landing/LpSectionsRenderer', () => ({
  default: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="sections-renderer">{children}</div>
  ),
}));

describe('LpPageClient UTM tracking & validation', () => {
  beforeEach(() => {
    localStorage.clear();
    trackEventMock.mockClear();
    setCurrentUrl('/lp/instagram');
  });

  it('throws an explicit error when rendered with an invalid variant', () => {
    expect(() => render(<LpPageClient variant="invalid_variant" />)).toThrowError(
      /Variante de landing page inválida: "invalid_variant"/
    );
  });

  it('waits for resolved UTMs, tracks once, and propagates all UTMs to CTAs', async () => {
    setCurrentUrl('/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test');

    const { rerender } = render(<LpPageClient variant="instagram" />);

    await waitFor(() => {
      expect(trackEventMock).toHaveBeenCalledWith('visitou_lp_segmentada', {
        variant: 'instagram',
        utm_source: 'instagram',
        utm_medium: 'stories',
        utm_campaign: 'seo_test',
      });
    });

    expect(trackEventMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('hero-cta')).toHaveAttribute(
      'href',
      '/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test',
    );
    expect(screen.getByText('ctaFinal.cta').closest('a')).toHaveAttribute(
      'href',
      '/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=seo_test',
    );

    rerender(<LpPageClient variant="instagram" />);

    expect(trackEventMock).toHaveBeenCalledTimes(1);
  });

  it('tracks once without UTMs and keeps CTAs pointing to canvas', async () => {
    render(<LpPageClient variant="instagram" />);

    await waitFor(() => {
      expect(trackEventMock).toHaveBeenCalledWith('visitou_lp_segmentada', {
        variant: 'instagram',
      });
    });

    expect(trackEventMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('hero-cta')).toHaveAttribute('href', '/canvas');
    expect(screen.getByText('ctaFinal.cta').closest('a')).toHaveAttribute('href', '/canvas');
  });

  it('tracks and propagates only the UTM params present in the URL', async () => {
    setCurrentUrl('/lp/google?utm_source=google');

    render(<LpPageClient variant="google" />);

    await waitFor(() => {
      expect(trackEventMock).toHaveBeenCalledWith('visitou_lp_segmentada', {
        variant: 'google',
        utm_source: 'google',
      });
    });

    expect(trackEventMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('hero-cta')).toHaveAttribute('href', '/canvas?utm_source=google');
    expect(screen.getByText('ctaFinal.cta').closest('a')).toHaveAttribute(
      'href',
      '/canvas?utm_source=google',
    );
  });
});
