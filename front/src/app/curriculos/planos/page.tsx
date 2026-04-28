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
  /* 
  {
    id: 'ELITE',
    name: 'ELITE',
    price: '49',
    credits: 7,
    description: 'Para quem quer mais modelos, volume e flexibilidade.',
    features: [
      '7 créditos de exportação',
      'Todos os modelos (Modern e LinkedIn)',
      'Mais liberdade para criar versões por vaga',
      'Ideal para candidaturas frequentes',
      'Suporte prioritário',
    ],
    highlight: false,
    cta: 'Ser Elite Agora',
    href: '/curriculos/cadastro',
  }
  */
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function PlanosPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CurriculosHeader />

      <main className="flex-grow pt-24 pb-20 md:pt-32 md:pb-24">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Hero - Styled like PrecosSection header */}
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              PLANOS E PREÇOS
            </p>
            <h1 className="text-2xl md:text-4xl font-semibold mb-4 tracking-tight text-foreground">
              Escolha como quer <span className="text-brand">evoluir</span> suas candidaturas.
            </h1>
            <p className="text-muted-foreground text-base max-w-2xl mx-auto">
              Use créditos para gerar e exportar versões adaptadas do seu currículo para vagas específicas, com preview antes do PDF final.
            </p>
          </div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 max-w-4xl mx-auto mb-16 md:mb-20"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 min-h-[480px] ${plan.highlight
                    ? 'border-2 border-brand md:scale-105 z-10 shadow-xl bg-card'
                    : 'border border-border bg-card shadow-sm'
                  }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-0 right-0 flex justify-center">
                    <span className="px-3 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] rounded-lg whitespace-nowrap bg-brand text-brand-foreground">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-lg font-bold text-foreground mb-1 uppercase tracking-wide">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-lg text-muted-foreground">R$</span>
                    <span className="text-5xl font-bold text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-xs ml-1">/único</span>
                  </div>
                  <Badge variant="secondary" className="mt-3 bg-brand/10 text-brand border-none font-bold text-[10px]">
                    {plan.credits} {plan.credits === 1 ? 'crédito' : 'créditos'}
                  </Badge>
                  <p className="text-muted-foreground mt-4 text-sm leading-relaxed font-medium min-h-[32px]">
                    {plan.description}
                  </p>
                </div>

                {/* Subtle Horizontal Divider */}
                <div className="w-full h-[1px] bg-border my-4" />

                <div className="flex-1 flex flex-col">
                  <ul className="flex-1 space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                        <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link href={plan.href} passHref className="mt-auto w-full">
                    <button className={`w-full py-4 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-300 ${plan.highlight
                        ? 'bg-brand text-brand-foreground hover:opacity-90 shadow-md'
                        : 'border border-border text-foreground hover:bg-muted'
                      }`}>
                      {plan.cta}
                    </button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Footer info - Kept for trust building */}
          <div className="mt-12 md:mt-16 mb-8 md:mb-12 text-center text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-center gap-4 md:gap-12 py-8 border-t border-border/50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Pagamento Seguro
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-brand" />
              Créditos sem expiração
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-brand" />
              Suporte prioritário
            </div>
          </div>

          <div className="py-12 md:py-20">
            <FaqSection />
          </div>

          {/* CTA Section */}
          <div className="mt-8 md:mt-12 text-center bg-brand/5 rounded-3xl p-8 md:p-16 border border-brand/10 shadow-sm">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Pronto para adaptar seu currículo para uma vaga real?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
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
