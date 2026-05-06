'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight } from 'lucide-react';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import AtsEducationSection from '@/components/landing/AtsEducationSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import DorSection from '@/components/landing/DorSection';
import FaqSection from '@/components/landing/FaqSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import ManualVsApplinSection from '@/components/landing/ManualVsApplinSection';
import ModelosSection from '@/components/landing/ModelosSection';
import PrecosSection from '@/components/landing/PrecosSection';
import ProofOfValueSection from '@/components/landing/ProofOfValueSection';
import TransparencySection from '@/components/landing/TransparencySection';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <RootHeader />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-1.5 text-sm font-semibold text-brand">
                <Sparkles size={16} />
                <span>Otimizado por IA</span>
              </div>
              <h1 className="mb-6 text-4xl font-black tracking-tight text-foreground sm:text-6xl lg:text-7xl lg:leading-[1.1]">
                Adapte seu currículo para <br />
                <span className="text-brand">qualquer vaga</span> em segundos.
              </h1>
              <p className="mb-10 max-w-2xl text-lg text-muted-foreground md:text-xl">
                Pare de ser ignorado pelos robôs de RH. Use nossa inteligência artificial para destacar suas experiências certas e conseguir mais entrevistas.
              </p>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <Button asChild size="lg" className="h-14 px-8 text-base font-bold uppercase tracking-wider shadow-xl shadow-brand/20">
                  <Link href="/login">
                    Gerar currículo grátis
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <p className="text-sm font-medium text-muted-foreground">
                  Sem cartão de crédito necessário
                </p>
              </div>
            </div>
          </div>
        </section>

        <ProofOfValueSection />
        <DorSection />
        <ComoFuncionaSection />
        <BeforeAfterComparison />
        <ModelosSection />
        <ManualVsApplinSection />
        <ImprovementsSection />
        <AtsEducationSection />
        <TransparencySection />
        <PrecosSection />
        <FaqSection />
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
