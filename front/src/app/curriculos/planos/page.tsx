'use client';

import { CheckCircle, Check } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';
import FaqSection from '@/components/landing/FaqSection';

const plans = [
  {
    id: 'FREE',
    name: 'FREE',
    price: '0',
    credits: 1,
    description: 'Para testar a adaptação com seu currículo real.',
    features: [
      '1 crédito de exportação',
      'Template Minimalist',
      'Adaptação para uma vaga específica',
      'Preview antes de exportar',
    ],
    highlight: false,
    cta: 'Começar Grátis',
    href: '/curriculos/cadastro',
  },
  {
    id: 'CLASSIC',
    name: 'CLASSIC',
    badge: 'O MAIS POPULAR',
    price: '29',
    credits: 3,
    description: 'Para quem quer se candidatar com mais consistência.',
    features: [
      '3 créditos de exportação',
      'Minimalist, Harvard e Professional',
      'Versões para diferentes vagas',
      'Preview e edição antes do PDF',
      'Suporte via chat',
    ],
    highlight: true,
    cta: 'Escolher Classic',
    href: '/curriculos/cadastro',
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function PlanosPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background">
      <CurriculosHeader />

      <main className="flex-grow pt-24 pb-20 md:pt-32 md:pb-24">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mx-auto mb-16 max-w-3xl text-center md:mb-20">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">PLANOS E PREÇOS</p>
            <h1 className="mb-4 text-2xl font-semibold tracking-tight text-foreground md:text-4xl">
              Escolha como quer <span className="text-brand">evoluir</span> suas candidaturas.
            </h1>
            <p className="mx-auto max-w-2xl text-base text-muted-foreground">
              Use créditos para gerar e exportar versões adaptadas do seu currículo para vagas específicas, com preview antes do PDF final.
            </p>
          </div>

          <motion.div
            className="mx-auto mb-16 grid max-w-4xl grid-cols-1 gap-8 md:mb-20 md:grid-cols-2 md:gap-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                className={`relative flex min-h-[480px] flex-col rounded-2xl p-8 transition-all duration-300 ${plan.highlight
                  ? 'z-10 border-2 border-brand bg-card shadow-xl md:scale-105'
                  : 'border border-border bg-card shadow-sm'
                  }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-0 right-0 flex justify-center">
                    <span className="whitespace-nowrap rounded-lg bg-brand px-3 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-brand-foreground">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="mb-1 text-lg font-bold uppercase tracking-wide text-foreground">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-lg text-muted-foreground">R$</span>
                    <span className="text-5xl font-bold text-foreground">{plan.price}</span>
                    <span className="ml-1 text-xs text-muted-foreground">/único</span>
                  </div>
                  <Badge variant="secondary" className="mt-3 border-none bg-brand/10 text-[10px] font-bold text-brand">
                    {plan.credits} {plan.credits === 1 ? 'crédito' : 'créditos'}
                  </Badge>
                  <p className="mt-4 min-h-[32px] text-sm font-medium leading-relaxed text-muted-foreground">{plan.description}</p>
                </div>

                <div className="my-4 h-[1px] w-full bg-border" />

                <div className="flex flex-1 flex-col">
                  <ul className="mb-8 flex-1 space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                        <span className="flex-1 text-sm font-medium leading-tight text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={plan.href}
                    className={`mt-auto inline-flex w-full items-center justify-center rounded-lg py-4 text-center text-xs font-bold uppercase tracking-widest transition-all duration-300 ${plan.highlight
                      ? 'bg-brand text-brand-foreground hover:opacity-90 shadow-md'
                      : 'border border-border text-foreground hover:bg-muted'
                      }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mb-8 mt-12 flex flex-col items-center justify-center gap-4 border-t border-border/50 py-8 text-center text-sm text-muted-foreground md:mb-12 md:mt-16 md:flex-row md:gap-12">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Pagamento Seguro
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-brand" />
              Créditos sem expiração
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-brand" />
              Suporte prioritário
            </div>
          </div>

          <div className="py-12 md:py-20">
            <FaqSection />
          </div>

          <div className="mt-8 rounded-3xl border border-brand/10 bg-brand/5 p-8 text-center shadow-sm md:mt-12 md:p-16">
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">Pronto para adaptar seu currículo para uma vaga real?</h2>
            <p className="mx-auto mb-8 max-w-xl text-muted-foreground">
              Comece com o currículo que você já tem, revise o resultado e exporte quando estiver pronto.
            </p>
            <Button asChild size="lg" className="h-14 px-8 text-lg font-bold shadow-lg shadow-brand/20">
              <Link href="/curriculos/cadastro">Adaptar meu currículo agora</Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
