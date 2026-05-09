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
      "Preview antes de exportar",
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
      "Créditos permanentes",
      "Todos os templates desbloqueados",
      "Versões para diferentes vagas",
      "Preview e edição antes do PDF",
    ],
    cta: "Escolher pacote",
    href: "/cadastro",
  },
];
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
export default function PrecosSection() {
  return (
    <section
      id="precos"
      className="py-16 text-foreground md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            CRÉDITOS E PREÇOS
          </p>
          <h2 className="mb-6 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Escolha como quer
            <span className="text-gradient-brand">evoluir</span> suas
            candidaturas.
          </h2>
          <p className="text-lg text-muted-foreground">
            Comece testando, revise o resultado e exporte quando estiver pronto.
          </p>
        </div>
        <motion.div
          className="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {creditPackages.map((pkg) => {
            const isPopular = pkg.name === "Popular";
            return (
              <motion.div
                key={pkg.name}
                variants={itemVariants}
                className={`relative flex min-h-[520px] flex-col overflow-hidden rounded-2xl border p-8 transition-all duration-300 ${isPopular ? "border-primary/50 bg-[image:var(--gradient-surface)] shadow-[var(--glow-brand)] md:scale-[1.03]" : "border-border bg-card shadow-(--shadow-soft)"}`}
              >
                {pkg.badge && (
                  <div className="absolute -top-3 left-0 right-0 flex justify-center">
                    <span className="rounded-lg bg-[image:var(--gradient-brand)] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap text-primary-foreground shadow-[var(--glow-brand)]">
                      {pkg.badge}
                    </span>
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="mb-2 text-xl font-bold tracking-wide text-foreground uppercase">
                    {pkg.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-xl text-muted-foreground">R$</span>
                    <span className="text-6xl font-bold text-foreground">
                      {pkg.price}
                    </span>
                    <span className="ml-2 text-sm text-muted-foreground">
                      /único
                    </span>
                  </div>
                  <p className="mt-6 text-sm leading-relaxed font-medium text-muted-foreground">
                    {pkg.description}
                  </p>
                </div>
                <div className="my-6 h-px w-full bg-border" />
                <div className="flex flex-1 flex-col">
                  <ul className="mb-10 flex-1 space-y-4">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle
                          className={`mt-[1px] h-[18px] w-[18px] shrink-0 ${isPopular ? "text-accent-cyan" : "text-primary"}`}
                        />
                        <span className="flex-1 text-sm leading-tight font-medium text-muted-foreground">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={pkg.href}
                    className={`mt-auto inline-flex w-full items-center justify-center rounded-xl py-4 text-center text-xs font-bold uppercase tracking-widest transition-all duration-300 ${isPopular ? "bg-[image:var(--gradient-brand)] text-primary-foreground shadow-[var(--glow-brand)] hover:brightness-110" : "border border-border text-foreground hover:border-primary/40 hover:bg-primary/10"}`}
                  >
                    {pkg.cta}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
        <div className="mx-auto mt-20 max-w-2xl pt-12 text-center">
          <p className="mb-6 text-sm text-muted-foreground">
            O crédito gratuito de boas-vindas vale por 7 dias. Créditos
            comprados são permanentes.
          </p>
          <Link
            href="/cadastro"
            className="group mx-auto inline-flex items-center justify-center text-xs font-bold tracking-widest text-foreground uppercase transition-colors duration-300 hover:text-primary"
          >
            Adaptar meu currículo agora
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
