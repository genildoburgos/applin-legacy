"use client";
import { CheckCircle, Gift } from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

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
    <section id="precos" className="py-16 text-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            CRÉDITOS E PREÇOS
          </p>
          <h2 className="mb-6 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Sua carreira não precisa de assinaturas mensais.
          </h2>
          <p className="text-lg text-muted-foreground">
            Pague apenas pelos currículos que exportar. Sem mensalidade, sem pegadinhas.
          </p>
        </div>

        <motion.div
          className="mx-auto max-w-md"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div
            variants={itemVariants}
            className="relative flex flex-col overflow-hidden rounded-2xl border border-primary/50 bg-[image:var(--gradient-surface)] p-8 shadow-[var(--glow-brand)]"
          >
            <div className="absolute -top-3 left-0 right-0 flex justify-center">
              <span className="rounded-lg bg-[image:var(--gradient-brand)] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap text-primary-foreground shadow-[var(--glow-brand)]">
                PACOTE AVULSO
              </span>
            </div>
            
            <div className="mb-6 text-center">
              <h3 className="mb-2 text-xl font-bold tracking-wide text-foreground uppercase mt-4">
                Starter Pack
              </h3>
              <div className="mt-4 flex items-baseline justify-center gap-1">
                <span className="text-xl text-muted-foreground">R$</span>
                <span className="text-7xl font-black tracking-tighter text-foreground">29</span>
                <span className="ml-2 text-sm font-medium text-muted-foreground">/único</span>
              </div>
              <p className="mt-6 text-sm leading-relaxed font-medium text-muted-foreground">
                3 créditos permanentes para você adaptar seu currículo às vagas mais importantes.
              </p>
            </div>
            
            <div className="my-6 h-px w-full bg-border" />
            
            <div className="flex flex-1 flex-col">
              <ul className="mb-10 flex-1 space-y-4">
                {[
                  "3 exportações em PDF de alta qualidade",
                  "Créditos que nunca expiram",
                  "Acesso completo a todos os templates",
                  "Otimização AI focada em ATS",
                  "Preview ilimitado antes de exportar",
                ].map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                    <span className="flex-1 text-sm leading-tight font-medium text-muted-foreground">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              
              <Link
                href="/cadastro"
                className="mt-auto inline-flex w-full items-center justify-center rounded-xl py-4 text-center text-sm font-bold uppercase tracking-widest bg-[image:var(--gradient-brand)] text-primary-foreground shadow-[var(--glow-brand)] hover:brightness-110 transition-all duration-300"
              >
                Comprar Créditos
              </Link>
            </div>
          </motion.div>
        </motion.div>

        <motion.div 
          className="mx-auto mt-12 max-w-md rounded-xl border border-border/50 bg-card/50 p-6 text-center shadow-sm"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift className="h-5 w-5 text-accent-cyan" />
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Ainda na dúvida?</h4>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Crie sua conta agora e ganhe <strong>1 crédito gratuito</strong> (válido por 7 dias) para testar a plataforma.
          </p>
          <Link
            href="/cadastro"
            className="group mx-auto inline-flex items-center justify-center text-xs font-bold tracking-widest text-primary uppercase transition-colors duration-300 hover:text-accent-cyan"
          >
            Resgatar crédito grátis
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
