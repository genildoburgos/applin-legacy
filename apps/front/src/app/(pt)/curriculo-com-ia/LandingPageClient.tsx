'use client';

import { useEffect, useRef, useState } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { SafeTrans } from '@/components/common/SafeTrans';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import LpSectionsRenderer from '@/components/landing/LpSectionsRenderer';
import type { LandingSection } from '@/components/landing/LpSectionsRenderer';
import { trackEvent } from '@/lib/analytics';

export const LANDING_VERSION = 'worker_first_v2';

export const MAIN_LANDING_SECTIONS: LandingSection[] = [
  'socialProof',
  'comoFunciona',
  'dor',
  'improvements',
  'audience',
  'beforeAfter',
  'experienceSeo',
  'professionGuides',
  'testimonials',
  'pricing',
  'checklist',
  'faq',
];

export const HOME_LANDING_SECTIONS: LandingSection[] = [
  'socialProof',
  'comoFunciona',
  'dor',
  'audience',
  'beforeAfter',
  'improvements',
  'experienceSeo',
  'professionGuides',
  'pricing',
  'testimonials',
  'faq',
];

interface LandingPageClientProps {
  pageIntent?: 'home' | 'organic';
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
  children?: React.ReactNode;
}

function LandingPageInner({ pageIntent = 'organic', title, subtitle, ctaHelper, children }: LandingPageClientProps) {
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
      trackEvent('landing_viewed', {
        landingVersion: LANDING_VERSION,
        pageIntent,
        layoutVariant: activeVariant,
      });
      hasTrackedVisitRef.current = true;
    }
  }, [pageIntent]);

  const isHome = pageIntent === 'home';

  return (
    <div data-page-intent={pageIntent} className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        {/* 1. Hero — proposta de valor imediata (ATS-pain centralizada) */}
        <HeroSection
          variant="A"
          landingVersion={LANDING_VERSION}
          title={
            title || (
              <>
                {isHome ? (
                  <>
                    {t('home.hero.titlePrefix')} <span className="rounded bg-yellow-200 px-1 text-yellow-950 dark:bg-yellow-300 dark:text-yellow-950">{t('home.hero.titleHighlight')}</span> {t('home.hero.titleSuffix')}
                  </>
                ) : (
                  <>
                    {t('curriculoComIa.titlePrefix')} <span className="rounded bg-yellow-200 px-1 text-yellow-950 dark:bg-yellow-300 dark:text-yellow-950">{t('curriculoComIa.titleHighlight')}</span>{t('curriculoComIa.titleSuffix')}
                  </>
                )}
              </>
            )
          }
          subtitle={
            subtitle || (
              <SafeTrans
                i18nKey={isHome ? 'home.hero.subtitle' : 'curriculoComIa.subtitle'}
                defaults={isHome ? 'Não importa se você trabalhou com carteira assinada, por conta própria ou fazendo serviços. O Applin ajuda a organizar sua experiência, melhorar seu currículo e direcioná-lo para a vaga — sem precisar saber usar Canva ou inteligência artificial.' : undefined}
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
          sections={isHome ? HOME_LANDING_SECTIONS : MAIN_LANDING_SECTIONS}
          variant="default"
          layoutVariant={layoutVariant}
        >
          {children}
        </LpSectionsRenderer>
      </main>

      <Footer />
    </div>
  );
}

export default function LandingPage({ pageIntent, title, subtitle, ctaHelper, children }: LandingPageClientProps) {
  return (
    <LandingPageInner pageIntent={pageIntent} title={title} subtitle={subtitle} ctaHelper={ctaHelper}>
      {children}
    </LandingPageInner>
  );
}
