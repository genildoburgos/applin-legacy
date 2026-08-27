import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LpSectionsRenderer from './LpSectionsRenderer';

vi.mock('@/hooks/useSafeTranslation', () => ({
  useSafeTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@/components/landing/SocialProofBar', () => ({
  default: () => <div data-testid="section-social-proof">social proof</div>,
}));

vi.mock('@/components/landing/DorSection', () => ({
  default: () => <div data-testid="section-dor">dor</div>,
}));

vi.mock('@/components/landing/ComoFuncionaSection', () => ({
  default: () => <div data-testid="section-como-funciona">como funciona</div>,
}));

vi.mock('@/components/landing/ImprovementsSection', () => ({
  default: () => <div data-testid="section-improvements">improvements</div>,
}));

vi.mock('@/components/landing/AudienceSection', () => ({
  default: () => <div data-testid="section-audience">audience</div>,
}));

vi.mock('@/components/landing/BeforeAfterComparison', () => ({
  default: () => <div data-testid="section-before-after">before after</div>,
}));

vi.mock('@/components/landing/ExperienceSeoSection', () => ({
  default: () => <div data-testid="section-experience-seo">experience seo</div>,
}));

vi.mock('@/components/landing/ProfessionGuidesSection', () => ({
  default: () => <div data-testid="section-profession-guides">profession guides</div>,
}));

vi.mock('@/components/landing/InterviewConversionSection', () => ({
  default: () => <div data-testid="section-metrics">metrics</div>,
}));

vi.mock('@/components/landing/Testimonials', () => ({
  default: () => <div data-testid="section-testimonials">testimonials</div>,
}));

vi.mock('@/components/landing/PricingSection', () => ({
  default: () => <div data-testid="section-pricing">pricing</div>,
}));

vi.mock('@/components/landing/MessageReinforcementSection', () => ({
  default: () => <div data-testid="section-checklist">checklist</div>,
}));

vi.mock('@/components/landing/FaqSection', () => ({
  default: () => <div data-testid="section-faq">faq</div>,
}));

vi.mock('@/components/landing/CaptureSection', () => ({
  default: () => <div data-testid="section-capture">capture</div>,
}));

describe('LpSectionsRenderer', () => {
  it('renders only specified sections', () => {
    render(
      <LpSectionsRenderer
        sections={['socialProof', 'dor', 'faq']}
        variant="google"
      />
    );

    expect(screen.getByTestId('section-social-proof')).toBeInTheDocument();
    expect(screen.getByTestId('section-dor')).toBeInTheDocument();
    expect(screen.getByTestId('section-faq')).toBeInTheDocument();
    expect(screen.queryByTestId('section-pricing')).not.toBeInTheDocument();
  });

  it('renders children and lead capture section when enabled', () => {
    render(
      <LpSectionsRenderer
        sections={['faq']}
        isLeadCapture={true}
        variant="template-gratis"
      >
        <div data-testid="seo-children">SEO Guides</div>
      </LpSectionsRenderer>
    );

    expect(screen.getByTestId('seo-children')).toBeInTheDocument();
    expect(screen.getByTestId('section-capture')).toBeInTheDocument();
    expect(screen.getByTestId('section-faq')).toBeInTheDocument();
  });

  it('uses the default institutional variant and renders the new SEO sections', () => {
    render(<LpSectionsRenderer sections={['experienceSeo', 'professionGuides']} />);

    expect(screen.getByTestId('section-experience-seo')).toBeInTheDocument();
    expect(screen.getByTestId('section-profession-guides')).toBeInTheDocument();
  });
});
