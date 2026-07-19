"use client";

import { Briefcase, ScanSearch, Timer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { dorVariants } from "./config";
import { motion } from "framer-motion";
import { useMounted } from '@/hooks/useMounted';
import { useTranslation, Trans } from "react-i18next";

const defaultIcons = [Briefcase, ScanSearch, Timer];

interface DorSectionProps {
  variant?: string;
}

export default function DorSection({ variant }: DorSectionProps) {
  const { t } = useTranslation();
  const mounted = useMounted();

  const configContent = dorVariants[variant ?? "default"] ?? dorVariants.default;
  
  const isDefault = !variant || variant === 'default';
  const prefixKey = isDefault ? 'dor.default.headlinePrefix' : `dor.${variant}.headlinePrefix`;
  const highlightKey = isDefault ? 'dor.default.headlineHighlight' : `dor.${variant}.headlineHighlight`;

  const content = {
    headline: t(`dor.${variant ?? 'default'}.headline`, { defaultValue: configContent.headline }),
    description: t(`dor.${variant ?? 'default'}.description`, { defaultValue: configContent.description }),
    closingPhrase: t(`dor.${variant ?? 'default'}.closingPhrase`, { defaultValue: configContent.closingPhrase }),
    pains: configContent.pains.map((pain, idx) => ({
      title: t(`dor.${variant ?? 'default'}.pains.${idx}.title`, { defaultValue: pain.title }),
      description: t(`dor.${variant ?? 'default'}.pains.${idx}.description`, { defaultValue: pain.description }),
    })),
  };

  if (!mounted) return null;

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t(highlightKey, { defaultValue: '' }) ? (
              <>
                {t(prefixKey)}{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                  {t(highlightKey)}
                </span>
              </>
            ) : content.headline.includes("não é chamado") ? (
              <>
                Por que você{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">não é chamado?</span>
              </>
            ) : content.headline.includes("travando") ? (
              <>
                Seu currículo pode estar{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">travando entrevistas.</span>
              </>
            ) : content.headline.includes("não geram retorno") ? (
              <>
                Por que suas candidaturas{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">não geram retorno?</span>
              </>
            ) : content.headline.includes("critérios algorítmicos") ? (
              <>
                A triagem da Gupy segue{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">critérios algorítmicos.</span>
              </>
            ) : content.headline.includes("formatação") ? (
              <>
                O principal vilão das candidaturas{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">é a formatação.</span>
              </>
            ) : content.headline.includes("bolha Junior") ? (
              <>
                A bolha Junior é real,{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">mas você pode superá-la.</span>
              </>
            ) : (
              content.headline
            )}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            <Trans
              i18nKey={`dor.${variant ?? 'default'}.description`}
              defaultValue={configContent.description}
              components={[
                <span key="0" className="text-primary font-semibold" />
              ]}
            />
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.pains.map((pain, index) => {
            const Icon = defaultIcons[index % defaultIcons.length];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="flex flex-col h-full"
              >
                <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-red-500/20 transition-all duration-300 flex-1">
                  <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 dark:text-red-400">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-foreground">
                    {pain.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pain.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-12 text-center text-base font-semibold text-foreground md:text-lg">
          {content.closingPhrase}
        </p>

       
      </div>
    </section>
  );
}
