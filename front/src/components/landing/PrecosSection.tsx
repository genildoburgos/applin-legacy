"use client";

import { CheckCircle } from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const plans = [
  {
    name: "FREE",
    price: "0",
    description: "Para testar a adaptação com seu currículo real.",
    features: [
      "1 crédito de exportação",
      "Template Minimalist",
      "Adaptação para uma vaga específica",
      "Preview antes de exportar"
    ],
    cta: "Começar Grátis",
    ctaStyle: "bg-slate-800 text-white hover:bg-slate-700 transition-colors",
    href: "/curriculos",
  },
  {
    name: "CLASSIC",
    badge: "O MAIS POPULAR",
    badgeStyle: "bg-[#EAB308] text-black",
    price: "29",
    description: "Para quem quer se candidatar com mais consistência.",
    features: [
      "3 créditos de exportação",
      "Minimalist, Harvard e Professional",
      "Versões para diferentes vagas",
      "Preview e edição antes do PDF"
    ],
    cta: "Escolher Classic",
    ctaStyle: "bg-[#EAB308] text-black hover:bg-[#FACC15] transition-colors shadow-[0_10px_20px_rgba(234,179,8,0.2)]",
    href: "/curriculos/planos",
  },
  {
    name: "ELITE",
    price: "49",
    description: "Para quem quer mais modelos, volume e flexibilidade.",
    features: [
      "7 créditos de exportação",
      "Todos os modelos (inclui Modern e LinkedIn)",
      "Mais liberdade para criar versões por vaga",
      "Ideal para candidaturas frequentes"
    ],
    cta: "Ser Elite Agora",
    ctaStyle: "bg-slate-800 text-white hover:bg-slate-700 transition-colors",
    href: "/curriculos/planos",
  }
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

export default function PrecosSection() {
  return (
    <section id="precos" className="bg-background py-24 text-foreground border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-semibold mb-6 tracking-tight text-foreground">
            Escolha como quer <span className="text-brand">evoluir</span> suas candidaturas.
          </h2>
          <p className="text-muted-foreground text-lg">
            Comece testando, revise o resultado e exporte quando estiver pronto.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {plans.map((plan) => (
            <motion.div 
              key={plan.name}
              variants={itemVariants}
              className={`relative flex flex-col rounded-xl p-8 transition-all duration-300 min-h-[520px] ${
                plan.name === 'CLASSIC' 
                  ? 'border-2 border-brand md:scale-105 z-10 shadow-xl bg-card' 
                  : 'border border-border bg-card shadow-sm'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className={`px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] rounded-lg whitespace-nowrap ${plan.badgeStyle || 'bg-brand text-brand-foreground'}`}>
                    {plan.badge}
                  </span>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-bold text-foreground mb-2 uppercase tracking-wide">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-4">
                  <span className="text-xl text-muted-foreground">R$</span>
                  <span className="text-6xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground text-sm ml-2">/único</span>
                </div>
                <p className="text-muted-foreground mt-6 text-sm leading-relaxed font-medium">{plan.description}</p>
              </div>

              {/* Subtle Horizontal Divider */}
              <div className="w-full h-[1px] bg-border my-6" />

              <div className="flex-1 flex flex-col">
                <ul className="flex-1 space-y-4 mb-10">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-[18px] h-[18px] text-brand shrink-0 mt-[1px]" />
                      <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href={plan.href} passHref className="mt-auto w-full">
                  <button className={`w-full py-4 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-300 ${
                    plan.name === 'CLASSIC' 
                      ? 'bg-brand text-brand-foreground hover:opacity-90' 
                      : 'border border-border text-foreground hover:bg-muted'
                  }`}>
                    {plan.cta}
                  </button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Entry CTA (Value Anchor Sub-section) */}
        <div className="mt-20 pt-12 border-t border-border text-center max-w-2xl mx-auto">
          <p className="text-muted-foreground mb-6 text-sm">
            Créditos não expiram e ficam vinculados à sua conta.
          </p>
          <Link href="/curriculos" passHref>
            <button className="text-foreground hover:text-brand font-bold text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center mx-auto group">
              Adaptar meu currículo agora
              <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
