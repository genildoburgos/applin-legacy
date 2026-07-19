"use client";

import { motion, Variants } from "framer-motion";
import { Eye, CreditCard, Mail } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import { useMounted } from '@/hooks/useMounted';
import { useTranslation } from "react-i18next";

interface Pillar {
  icon: React.ElementType;
  tag: string;
  title: string;
  description: string;
  highlight: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

const pillars: Pillar[] = [
  {
    icon: Eye,
    tag: "Grátis",
    title: "Veja antes de pagar",
    description:
      "Cole sua vaga, envie seu currículo e receba a versão otimizada com o score ATS completo — tudo sem gastar nada. Você só decide depois de ver o resultado.",
    highlight: "Sem cartão. Sem cadastro.",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/20",
  },
  {
    icon: CreditCard,
    tag: "Pagamento único",
    title: `${MICRO_SAAS_PRICE_LABEL} por currículo`,
    description:
      "Gostou do resultado? Desbloqueie o download com um pagamento único via Pix ou cartão. Sem assinatura mensal, sem renovação automática, sem surpresas.",
    highlight: "Sem mensalidade. Sem compromisso.",
    colorClass: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
  },
  {
    icon: Mail,
    tag: "Entrega imediata",
    title: "PDF + DOCX no seu e-mail",
    description:
      "Confirmado o pagamento, o currículo profissional em PDF e a versão editável em Word são enviados diretamente para o seu e-mail em minutos.",
    highlight: "Sem espera. Sem área de membros.",
    colorClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function MicroSaasValueSection() {
  const { t } = useTranslation();
  const mounted = useMounted();

  const translatedPillars = [
    {
      ...pillars[0],
      tag: t('value.pillar1.tag', { defaultValue: pillars[0].tag }),
      title: t('value.pillar1.title', { defaultValue: pillars[0].title }),
      description: t('value.pillar1.description', { defaultValue: pillars[0].description }),
      highlight: t('value.pillar1.highlight', { defaultValue: pillars[0].highlight }),
    },
    {
      ...pillars[1],
      tag: t('value.pillar2.tag', { defaultValue: pillars[1].tag }),
      title: t('value.pillar2.title', { price: MICRO_SAAS_PRICE_LABEL, defaultValue: pillars[1].title }),
      description: t('value.pillar2.description', { defaultValue: pillars[1].description }),
      highlight: t('value.pillar2.highlight', { defaultValue: pillars[1].highlight }),
    },
    {
      ...pillars[2],
      tag: t('value.pillar3.tag', { defaultValue: pillars[2].tag }),
      title: t('value.pillar3.title', { defaultValue: pillars[2].title }),
      description: t('value.pillar3.description', { defaultValue: pillars[2].description }),
      highlight: t('value.pillar3.highlight', { defaultValue: pillars[2].highlight }),
    },
  ];

  if (!mounted) return null;

  return (
    <section className="py-16 md:py-24 bg-slate-50/60 dark:bg-slate-950/40">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-brand">
            {t('value.badge', { defaultValue: 'Como funciona o pagamento' })}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl lg:text-5xl">
            {t('value.titlePrefix', { defaultValue: 'Sem assinatura. ' })}
            <span className="text-brand">{t('value.titleHighlight', { defaultValue: 'Pague só se gostar.' })}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t('value.subtitle', { defaultValue: 'O modelo mais simples possível: você testa de graça e só paga quando quiser baixar.' })}
          </p>
        </div>

        {/* Pillars */}
        <motion.div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {translatedPillars.map((pillar, idx) => (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="relative flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:p-7"
            >
              {/* Tag badge */}
              <span
                className={`mb-5 inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-widest ${pillar.colorClass} ${pillar.bgClass} ${pillar.borderClass}`}
              >
                {pillar.tag}
              </span>

              {/* Icon */}
              <div
                className={`mb-4 flex size-11 items-center justify-center rounded-xl border ${pillar.bgClass} ${pillar.borderClass} ${pillar.colorClass}`}
              >
                <pillar.icon className="size-5" />
              </div>

              {/* Title */}
              <h3 className="mb-3 text-xl font-bold tracking-tight text-foreground">
                {pillar.title}
              </h3>

              {/* Description */}
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>

              {/* Highlight */}
              <p className={`mt-4 text-xs font-bold uppercase tracking-wider ${pillar.colorClass}`}>
                {pillar.highlight}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom note */}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t('value.footerNote', { defaultValue: 'Cada geração é independente. Você pode gerar um currículo para cada vaga que quiser.' })}
        </p>
      </div>
    </section>
  );
}
