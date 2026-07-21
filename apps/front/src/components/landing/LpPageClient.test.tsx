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

vi.mock('@/config/landingPages', () => ({
  landingPagesRegistry: {
    google: {
      sections: [],
      isLeadCapture: false,
    },
    instagram: {
      sections: [],
      isLeadCapture: false,
    },
  },
}));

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

vi.mock('@/components/landing/SocialProofBar', () => ({
  default: () => <div>social proof</div>,
}));

vi.mock('@/components/landing/DorSection', () => ({
  default: () => <div>dor</div>,
}));

vi.mock('@/components/landing/ComoFuncionaSection', () => ({
  default: () => <div>como funciona</div>,
}));

vi.mock('@/components/landing/ImprovementsSection', () => ({
  default: () => <div>improvements</div>,
}));

vi.mock('@/components/landing/BeforeAfterComparison', () => ({
  default: () => <div>before after</div>,
}));

vi.mock('@/components/landing/Testimonials', () => ({
  default: () => <div>testimonials</div>,
}));

vi.mock('@/components/landing/PricingSection', () => ({
  default: () => <div>pricing</div>,
}));

vi.mock('@/components/landing/FaqSection', () => ({
  default: () => <div>faq</div>,
}));

vi.mock('@/components/landing/CaptureSection', () => ({
  default: () => <div>capture</div>,
}));

vi.mock('@/components/landing/AudienceSection', () => ({
  default: () => <div>audience</div>,
}));

vi.mock('@/components/landing/InterviewConversionSection', () => ({
  default: () => <div>interview conversion</div>,
}));

vi.mock('@/components/landing/MessageReinforcementSection', () => ({
  default: () => <div>message reinforcement</div>,
}));

describe('LpPageClient UTM tracking', () => {
  beforeEach(() => {
    trackEventMock.mockClear();
    setCurrentUrl('/lp/instagram');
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
