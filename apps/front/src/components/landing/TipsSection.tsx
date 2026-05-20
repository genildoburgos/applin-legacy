"use client";

import { Card } from "@/components/ui/card";
import { Target, KeyRound, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const tips = [
  {
    icon: Target,
    title: "Você parece mais alinhado à vaga",
    description:
      "Seu currículo passa a destacar experiências e habilidades conectadas à oportunidade, facilitando a leitura do recrutador.",
  },
  {
    icon: KeyRound,
    title: "Você mostra as palavras certas",
    description:
      "A Applin identifica os termos e competências mais relevantes da descrição da vaga e os reflete no seu currículo.",
  },
  {
    icon: Sparkles,
    title: "Você aplica com mais confiança",
    description:
      "Em vez de enviar um currículo genérico, você envia uma versão feita especificamente para aquela candidatura.",
  },
];

export default function TipsSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Por que adaptar antes de aplicar?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            A adaptação cirúrgica transforma um currículo genérico em um argumento sólido para aquela oportunidade específica.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {tips.map((tip, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.12 }}
              whileHover={{ y: -4 }}
              className="flex flex-col h-full"
            >
              <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-emerald-500/20 transition-all duration-300 flex-1">
                <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                  <tip.icon className="size-5" />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  {tip.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {tip.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
