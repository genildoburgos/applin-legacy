"use client";

import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getWhatsAppUrl } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";

const defaultSteps = [
  { number: "01", title: "Mostre sua experiência", description: "Envie o currículo que você já tem hoje, mesmo que esteja desatualizado, incompleto, ou seja o seu primeiro currículo." },
  { number: "02", title: "Conte qual trabalho você procura", description: "Diga a profissão ou a vaga que você quer conseguir. Não precisa saber termos técnicos — basta contar em poucas palavras o que você busca." },
  { number: "03", title: "O Applin organiza tudo pra você", description: "Nossa tecnologia lê o que você enviou e monta um currículo claro e profissional, respeitando exatamente o que você já fez — sem inventar nada." },
  { number: "04", title: "Receba na hora, por e-mail e WhatsApp", description: "Depois da confirmação do pagamento, seu currículo pronto chega no seu e-mail e você recebe um aviso no WhatsApp — pronto pra usar na hora." },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export interface ComoFuncionaSectionProps {
  steps?: {
    number: string;
    title: string;
    description: string;
  }[];
}

const gridColsMap: Record<number, string> = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

export default function ComoFuncionaSection({ steps = defaultSteps }: ComoFuncionaSectionProps) {
  const { t } = useSafeTranslation();

  return (
    <section id="como-funciona" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        {/* Cabeçalho */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t('comoFunciona.sectionTitle')}
          </h2>
        </div>

        {/* Linha de Passos Horizontal no Desktop, Vertical no Mobile */}
        <motion.div
          className={`grid grid-cols-1 gap-6 ${gridColsMap[steps.length] || "md:grid-cols-4"} relative`}
          variants={containerVariants}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {steps.map((step, idx) => {
            const isLast = idx === steps.length - 1;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="relative flex min-h-[300px] flex-col rounded-2xl border border-border/80 bg-card/60 p-6 shadow-sm transition-all duration-300 hover:border-brand/30 hover:shadow-md group"
              >
                {/* Indicador Numérico / Badge */}
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-3xl font-black tracking-tight text-brand/20 group-hover:text-brand/40 transition-colors">
                    {step.number}
                  </span>
                </div>

                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">
                  {step.title}
                </h3>
                
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                {/* Seta conetora para Desktop */}
                {!isLast ? (
                  <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 z-10 size-8 items-center justify-center rounded-full bg-background border border-border text-muted-foreground/60 shadow-sm">
                    <ChevronRight className="size-4" />
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </motion.div>



        {/* CTA inferior */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.4, delay: 0.25, ease: "easeOut" }}
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <Button asChild size="lg" className="h-12 px-8 text-base font-semibold group">
            <Link href="/servicos">
              {t('comoFunciona.cta', { defaultValue: 'Escolher serviço e começar' })}
              <ArrowRight className="ml-2 size-4" />
            </Link>
            </Button>
            <div>
              <p className="text-sm text-muted-foreground">Prefere fazer tudo pelo WhatsApp?</p>
              <a href={getWhatsAppUrl("hero", "Ola! Prefiro fazer tudo pelo WhatsApp. Vou enviar meu curriculo e contar o que preciso.")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "hero" })} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#168c4a] underline underline-offset-4 hover:text-[#11743d]">Começar pelo WhatsApp <ArrowRight className="size-4" /></a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
