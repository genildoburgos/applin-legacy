'use client';

import { useEffect, useRef, useState } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { SafeTrans } from '@/components/common/SafeTrans';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import LpSectionsRenderer from '@/components/landing/LpSectionsRenderer';
import { LpSection } from '@/config/landingPages';
import { trackEvent } from '@/lib/analytics';

const LANDING_VERSION = 'micro_saas_v1';

const MAIN_LANDING_SECTIONS: LpSection[] = [
  'socialProof',
  'dor',
  'comoFunciona',
  'improvements',
  'audience',
  'beforeAfter',
  'metrics',
  'testimonials',
  'pricing',
  'checklist',
  'faq',
];

interface LandingPageClientProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
  children?: React.ReactNode;
}

function LandingPageInner({ title, subtitle, ctaHelper, children }: LandingPageClientProps) {
  const hasTrackedVisitRef = useRef(false);
  const [layoutVariant, setLayoutVariant] = useState<'A' | 'B'>('A');
  const { t } = useSafeTranslation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let activeVariant = localStorage.getItem('landing_layout_variant') as 'A' | 'B';
    if (!activeVariant || (activeVariant !== 'A' && activeVariant !== 'B')) {
      activeVariant = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem('landing_layout_variant', activeVariant);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLayoutVariant(activeVariant);

    if (!hasTrackedVisitRef.current) {
      trackEvent('visitou_landing', {
        landingVersion: LANDING_VERSION,
        layoutVariant: activeVariant,
      });
      trackEvent('landing_sem_pricing_table', {
        landingVersion: LANDING_VERSION,
        layoutVariant: activeVariant,
      });
      hasTrackedVisitRef.current = true;
    }
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        {/* 1. Hero — proposta de valor imediata (ATS-pain centralizada) */}
        <HeroSection
          variant="A"
          landingVersion={LANDING_VERSION}
          title={
            title || (
              <>
                {t('hero.title').split('<br/>')[0]} <br className="hidden lg:block" />
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent drop-shadow-sm">{t('hero.titleHighlight')}</span>
              </>
            )
          }
          subtitle={
            subtitle || (
              <SafeTrans
                i18nKey="hero.subtitle"
                components={[
                  <span key="0" className="text-primary font-semibold" />
                ]}
              />
            )
          }
          ctaLabel={t('hero.cta')}
          ctaHelper={ctaHelper}
          subCta={t('hero.subCta')}
          secondaryLink={{ label: t('hero.seeExample'), href: '#antes-depois' }}
        />

        <LpSectionsRenderer
          sections={MAIN_LANDING_SECTIONS}
          layoutVariant={layoutVariant}
        >
          {children}
        </LpSectionsRenderer>
      </main>

      <Footer />
    </div>
  );
}

export default function LandingPage({ title, subtitle, ctaHelper, children }: LandingPageClientProps) {
  return (
    <LandingPageInner title={title} subtitle={subtitle} ctaHelper={ctaHelper}>
      {children}
    </LandingPageInner>
  );
}
