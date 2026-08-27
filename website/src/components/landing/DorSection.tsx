"use client";

import { Briefcase, ScanSearch, Timer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { dorVariants } from "./config";
import { motion } from "framer-motion";
import { SafeTrans } from "@/components/common/SafeTrans";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";

const defaultIcons = [Briefcase, ScanSearch, Timer];

interface DorSectionProps {
  variant?: string;
}

export default function DorSection({ variant }: DorSectionProps) {
  const { t } = useSafeTranslation();

  const configContent = dorVariants[variant ?? "default"] ?? dorVariants.default;
  
  const localeKey = variant ?? 'default';
  const isDefault = localeKey === 'default';
  const prefixKey = isDefault ? 'dor.default.headlinePrefix' : `dor.${localeKey}.headlinePrefix`;
  const highlightKey = isDefault ? 'dor.default.headlineHighlight' : `dor.${localeKey}.headlineHighlight`;
  const headlinePrefix = t(prefixKey, { defaultValue: '' });
  const headlineHighlight = t(highlightKey, { defaultValue: '' });

  const content = {
    headline: t(`dor.${localeKey}.headline`, { defaultValue: configContent.headline }),
    description: t(`dor.${localeKey}.description`, { defaultValue: configContent.description }),
    closingPhrase: t(`dor.${localeKey}.closingPhrase`, { defaultValue: configContent.closingPhrase }),
    pains: configContent.pains.map((pain, idx) => ({
      title: t(`dor.${localeKey}.pains.${idx}.title`, { defaultValue: pain.title }),
      description: t(`dor.${localeKey}.pains.${idx}.description`, { defaultValue: pain.description }),
    })),
  };

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {headlineHighlight && !isDefault ? (
              <>
                {headlinePrefix}{' '}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                  {headlineHighlight}
                </span>
              </>
            ) : (
              content.headline
            )}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            <SafeTrans
              i18nKey={`dor.${localeKey}.description`}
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
                initial={false}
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
