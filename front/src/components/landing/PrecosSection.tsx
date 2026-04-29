"use client";

import { CheckCircle } from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const creditPackages = [
  {
    name: "Entrada",
    price: "0",
    description: "Para testar a adaptação com seu currículo real.",
    features: [
      "1 crédito de exportação",
      "Validade de 7 dias (boas-vindas)",
      "Todos os templates desbloqueados",
      "Adaptação para uma vaga específica",
      "Preview antes de exportar"
    ],
    cta: "Começar Grátis",
    href: "/cadastro",
  },
  {
    name: "Popular",
    badge: "O MAIS POPULAR",
    price: "29",
    description: "Para quem quer se candidatar com mais consistência.",
    features: [
      "3 créditos de exportação",
      "Validade de 30 dias",
      "Todos os templates desbloqueados",
      "Versões para diferentes vagas",
      "Preview e edição antes do PDF"
    ],
    cta: "Escolher pacote",
    href: "/cadastro",
  },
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
    <section id="precos" className="bg-background py-16 md:py-24 text-foreground border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            CRÉDITOS E PREÇOS
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold mb-6 tracking-tight text-foreground">
            Escolha como quer <span className="text-brand">evoluir</span> suas candidaturas.
          </h2>
          <p className="text-muted-foreground text-lg">
            Comece testando, revise o resultado e exporte quando estiver pronto.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {creditPackages.map((pkg) => (
            <motion.div
              key={pkg.name}
              variants={itemVariants}
              className={`relative flex flex-col rounded-xl p-8 transition-all duration-300 min-h-[520px] ${pkg.name === 'Popular'
                ? 'border-2 border-brand md:scale-105 z-10 shadow-xl bg-card'
                : 'border border-border bg-card shadow-sm'
                }`}
            >
              {pkg.badge && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className="px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] rounded-lg whitespace-nowrap bg-brand text-brand-foreground">
                    {pkg.badge}
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold text-foreground mb-2 uppercase tracking-wide">{pkg.name}</h3>
                <div className="flex items-baseline gap-1 mt-4">
                  <span className="text-xl text-muted-foreground">R$</span>
                  <span className="text-6xl font-bold text-foreground">{pkg.price}</span>
                  <span className="text-muted-foreground text-sm ml-2">/único</span>
                </div>
                <p className="text-muted-foreground mt-6 text-sm leading-relaxed font-medium">{pkg.description}</p>
              </div>

              <div className="w-full h-[1px] bg-border my-6" />

              <div className="flex-1 flex flex-col">
                <ul className="flex-1 space-y-4 mb-10">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-[18px] h-[18px] text-brand shrink-0 mt-[1px]" />
                      <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={pkg.href}
                  className={`mt-auto inline-flex w-full items-center justify-center rounded-lg py-4 text-center text-xs font-bold uppercase tracking-widest transition-all duration-300 ${pkg.name === 'Popular'
                    ? 'bg-brand text-brand-foreground hover:opacity-90 shadow-md'
                    : 'border border-border text-foreground hover:bg-muted'
                    }`}
                >
                  {pkg.cta}
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-20 pt-12 border-t border-border text-center max-w-2xl mx-auto">
          <p className="text-muted-foreground mb-6 text-sm">
            O crédito gratuito de boas-vindas vale por 7 dias. Créditos comprados valem por 30 dias.
          </p>
          <Link href="/cadastro" className="group mx-auto inline-flex items-center justify-center text-xs font-bold uppercase tracking-widest text-foreground transition-colors duration-300 hover:text-brand">
            Adaptar meu currículo agora
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
