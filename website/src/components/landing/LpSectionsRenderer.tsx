'use client';

import React from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import TestimonialsSection from '@/components/landing/Testimonials';
import PricingSection from '@/components/landing/PricingSection';
import FaqSection from '@/components/landing/FaqSection';
import CaptureSection from '@/components/landing/CaptureSection';
import AudienceSection from '@/components/landing/AudienceSection';
import InterviewConversionSection from '@/components/landing/InterviewConversionSection';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';
import { LpSection } from '@/config/landingPages';
import ExperienceSeoSection from '@/components/landing/ExperienceSeoSection';
import ProfessionGuidesSection from '@/components/landing/ProfessionGuidesSection';

export type LandingSection = LpSection | 'experienceSeo' | 'professionGuides';

export interface LpSectionsRendererProps {
  sections: LandingSection[];
  variant?: string;
  layoutVariant?: 'A' | 'B';
  isLeadCapture?: boolean;
  children?: React.ReactNode;
}

export default function LpSectionsRenderer({
  sections,
  variant = 'default',
  layoutVariant = 'A',
  isLeadCapture = false,
  children,
}: LpSectionsRendererProps) {
  const { t } = useSafeTranslation();

  const defaultSteps = [
    { number: '01', title: t('comoFunciona.step1Title'), description: t('comoFunciona.step1Desc') },
    { number: '02', title: t('comoFunciona.step2Title'), description: t('comoFunciona.step2Desc') },
    { number: '03', title: t('comoFunciona.step3Title'), description: t('comoFunciona.step3Desc') },
    { number: '04', title: t('comoFunciona.step4Title'), description: t('comoFunciona.step4Desc') },
  ];

  const hasDor = sections.includes('dor');
  const hasComoFunciona = sections.includes('comoFunciona');

  return (
    <>
      {sections.includes('socialProof') && <SocialProofBar />}

      {/* Reordena dor / comoFunciona via flex col em layouts A/B quando ambos existem */}
      {hasDor && hasComoFunciona && layoutVariant === 'B' ? (
        <div className="flex flex-col">
          <div className="order-2">
            <DorSection variant={variant} />
          </div>
          <div className="order-1">
            <ComoFuncionaSection steps={defaultSteps} />
          </div>
        </div>
      ) : (
        <>
          {hasDor && <DorSection variant={variant} />}
          {hasComoFunciona && <ComoFuncionaSection steps={defaultSteps} />}
        </>
      )}

      {sections.includes('improvements') && <ImprovementsSection />}
      {sections.includes('audience') && <AudienceSection />}
      {sections.includes('beforeAfter') && <BeforeAfterComparison />}
      {sections.includes('experienceSeo') && <ExperienceSeoSection />}
      {sections.includes('professionGuides') && <ProfessionGuidesSection />}
      {sections.includes('metrics') && <InterviewConversionSection />}
      {sections.includes('testimonials') && <TestimonialsSection variant={variant} audienceMode={variant === 'default' ? 'worker-first' : 'default'} />}
      {sections.includes('pricing') && <PricingSection />}
      {sections.includes('checklist') && <MessageReinforcementSection />}

      {children}

      {isLeadCapture && <CaptureSection variant={variant} />}
      {sections.includes('faq') && <FaqSection variant={variant} />}
    </>
  );
}
