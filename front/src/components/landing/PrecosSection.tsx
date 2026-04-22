"use client";

import { CheckCircle } from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const plans = [
  {
    name: "FREE",
    price: "0",
    description: "Para quem está começando.",
    features: [
      "1 currículo otimizado",
      "Modelo minimalista",
      "Preview completo"
    ],
    cta: "Criar currículo grátis",
    ctaStyle: "bg-transparent border border-slate-600 text-white hover:bg-slate-800 transition-colors",
    href: "/cadastro?plan=free",
  },
  {
    name: "CLASSIC",
    badge: "MAIS POPULAR",
    badgeStyle: "bg-slate-800 text-slate-300 border border-slate-700",
    price: "19",
    description: "O essencial para se destacar.",
    features: [
      "3 currículos IA",
      "3 modelos profissionais",
      "Multi-idioma (EN/PT/ES)",
      "Exportação ATS"
    ],
    cta: "Escolher Classic",
    ctaStyle: "bg-slate-800 text-white hover:bg-slate-700 transition-colors",
    href: "/cadastro?plan=classic",
  },
  {
    name: "ELITE",
    badge: "A VANTAGEM INJUSTA",
    badgeStyle: "bg-[#EAB308] text-black",
    price: "49",
    description: "Poder máximo para sua carreira.",
    features: [
      "7 currículos IA",
      "Todos os modelos",
      "Check-up de sugestões IA",
      "Validação ATS Score"
    ],
    cta: "Ser Elite Agora",
    ctaStyle: "bg-[#EAB308] text-black hover:bg-[#ca9a04] transition-colors shadow-[0_0_15px_rgba(234,179,8,0.3)]",
    href: "/cadastro?plan=elite",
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
    <section id="precos" className="bg-[#0A0F14] py-24 text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Invista na sua <span className="text-[#EAB308]">Carreira</span>
          </h2>
          <p className="text-slate-400 text-lg">
            Escolha o plano ideal para criar o currículo perfeito e conquistar a vaga dos seus sonhos.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {plans.map((plan) => (
            <motion.div 
              key={plan.name}
              variants={itemVariants}
              className={`relative flex flex-col bg-white/5 backdrop-blur-md rounded-sm p-8 transition-all duration-300 ${
                plan.name === 'ELITE' 
                  ? 'border-2 border-[#EAB308]' 
                  : 'border border-slate-800/50 hover:border-amber-500/30'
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
                <h3 className="text-xl font-medium text-slate-300 mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl text-slate-400">R$</span>
                  <span className="text-5xl font-bold text-white">{plan.price}</span>
                </div>
                <p className="text-slate-400 mt-4 text-sm leading-relaxed">{plan.description}</p>
              </div>

              <div className="border-t border-slate-800 pt-6 flex-1 flex flex-col">
                <ul className="flex-1 space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-[18px] h-[18px] text-[#EAB308] shrink-0 mt-[1px]" />
                      <span className="text-slate-300 text-sm leading-tight flex-1">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href={plan.href} passHref className="mt-auto w-full">
                  <button className={`w-full py-4 rounded-sm font-bold text-sm uppercase tracking-widest ${plan.ctaStyle}`}>
                    {plan.cta}
                  </button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
