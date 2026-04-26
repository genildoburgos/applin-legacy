"use client";

import { CheckCircle } from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const plans = [
  {
    name: "PROFISSIONAL",
    price: "19",
    description: "O essencial para se destacar.",
    features: [
      "3 currículos IA",
      "3 modelos profissionais",
      "Multi-idioma (EN/PT/ES)",
      "Exportação ATS"
    ],
    cta: "Escolher Profissional",
    ctaStyle: "bg-slate-800 text-white hover:bg-slate-700 transition-colors",
    href: "/curriculos/cadastro?plan=professional",
  },
  {
    name: "ELITE",
    badge: "O MAIS POPULAR",
    badgeStyle: "bg-[#EAB308] text-black",
    price: "49",
    description: "7 versões personalizadas pelo preço de uma. O investimento definitivo para sua aprovação.",
    features: [
      "Até 7 currículos otimizados por vaga",
      "Adapte seu currículo para cada oportunidade da semana",
      "Check-up de sugestões IA",
      "Validação de palavras-chave",
      "Todos os modelos profissionais"
    ],
    cta: "Ser Elite Agora",
    ctaStyle: "bg-[#EAB308] text-black hover:bg-[#FACC15] transition-colors shadow-[0_10px_20px_rgba(234,179,8,0.2)]",
    href: "/curriculos/cadastro?plan=elite",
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
    <section id="precos" className="bg-[#0A0F14] py-24 text-white border-t border-slate-800/40">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight text-white">
            Invista na sua <span className="text-[#EAB308]">Carreira</span>
          </h2>
          <p className="text-slate-400 text-lg">
            Escolha o plano ideal para criar um currículo otimizado e conquistar sua aprovação.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {plans.map((plan) => (
            <motion.div 
              key={plan.name}
              variants={itemVariants}
              className={`relative flex flex-col rounded-sm p-8 transition-all duration-300 min-h-[520px] ${
                plan.name === 'ELITE' 
                  ? 'border-2 border-[#EAB308] md:scale-105 z-10 shadow-2xl bg-slate-900/60' 
                  : 'border border-slate-800 bg-slate-900/30'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className={`px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm whitespace-nowrap ${plan.badgeStyle || 'bg-[#EAB308] text-black'}`}>
                    {plan.badge}
                  </span>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-4">
                  <span className="text-xl text-slate-500">R$</span>
                  <span className="text-6xl font-bold text-white">{plan.price}</span>
                  <span className="text-slate-500 text-sm ml-2">/único</span>
                </div>
                <p className="text-slate-300 mt-6 text-sm leading-relaxed font-medium">{plan.description}</p>
              </div>

              {/* Subtle Horizontal Divider */}
              <div className="w-full h-[1px] bg-slate-800 my-6" />

              <div className="flex-1 flex flex-col">
                <ul className="flex-1 space-y-4 mb-10">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-[18px] h-[18px] text-[#EAB308] shrink-0 mt-[1px]" />
                      <span className="text-slate-300 text-sm leading-tight flex-1 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href={plan.href} passHref className="mt-auto w-full">
                  <button className={`w-full py-4 rounded-sm font-bold text-xs uppercase tracking-widest transition-all duration-300 ${plan.ctaStyle}`}>
                    {plan.cta}
                  </button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Entry CTA (Value Anchor Sub-section) */}
        <div className="mt-20 pt-12 border-t border-slate-800/40 text-center max-w-2xl mx-auto">
          <p className="text-slate-400 mb-6 text-sm">
            Quer testar primeiro? Gere 1 currículo gratuito no modelo minimalista com review completo.
          </p>
          <Link href="/curriculos/cadastro?plan=free" passHref>
            <button className="text-white hover:text-[#EAB308] font-bold text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center mx-auto group">
              Gerar meu currículo grátis
              <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
