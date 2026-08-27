"use client";

import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { useUtmParams } from "@/hooks/useUtmParams";

export default function MessageReinforcementSection() {
  const { t } = useSafeTranslation();
  const { buildCanvasUrl } = useUtmParams();

  const rawItems = t("checklist.items", { returnObjects: true }) as string[];
  const items: string[] = Array.isArray(rawItems) ? rawItems : [];

  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));

  function toggle(index: number) {
    setChecked((prev) => prev.map((v, i) => (i === index ? !v : v)));
  }

  const doneCount = checked.filter(Boolean).length;
  const total = items.length;
  const allDone = doneCount === total && total > 0;
  const progress = total > 0 ? (doneCount / total) * 100 : 0;

  return (
    <section id="autodiagnostico" className="bg-background py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto mb-12 md:mb-16 max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t("checklist.titlePrefix", { defaultValue: "Checklist " })}{" "}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
              {t("checklist.titleHighlight", { defaultValue: "antes de enviar" })}
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t("checklist.description")}
          </p>
        </div>

        <div className="mx-auto max-w-2xl">
          <ul className="space-y-2">
            {items.map((text, index) => {
              const done = checked[index];
              return (
                <li
                  key={index}
                  onClick={() => toggle(index)}
                  className="flex cursor-pointer items-center gap-4 px-2 py-3 transition-opacity duration-200 hover:opacity-80"
                >
                  {/* Checkbox */}
                  <div
                    className={`flex size-5 shrink-0 items-center justify-center rounded border-2 transition-all duration-200 ${
                      done
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40 bg-transparent"
                    }`}
                  >
                    {done && <Check className="size-3 text-primary-foreground" strokeWidth={3} />}
                  </div>

                  <span
                    className={`text-sm md:text-base transition-colors duration-200 select-none ${
                      done ? "text-muted-foreground/60 line-through" : "text-foreground"
                    }`}
                  >
                    {text}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Barra de progresso discreta — só aparece após o primeiro check */}
          {doneCount > 0 && (
            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-border/40">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3">
          <span className="text-xs md:text-sm text-muted-foreground font-medium select-none">
            {t("checklist.counter", { done: doneCount, total: total, defaultValue: `${doneCount} de ${total} verificados` })}
          </span>
          <Button
            asChild
            variant="brand"
            size="lg"
            className={`h-12 px-8 font-semibold transition-all duration-300 ${
              allDone ? "scale-105 shadow-md shadow-primary/20" : ""
            }`}
          >
            <Link href={buildCanvasUrl()}>
              {allDone ? t("checklist.cta", { defaultValue: "Testar grátis agora" }) : t("checklist.ctaDone", { defaultValue: "Ver onde meu currículo perde pontos" })}
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
}
