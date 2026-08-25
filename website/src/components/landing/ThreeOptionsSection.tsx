"use client";

import { motion } from "framer-motion";
import { Check, X, MessageSquare, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import Link from "next/link";

export default function ThreeOptionsSection() {
  return (
    <section id="comparacao-opcoes" className="py-16 md:py-24 bg-muted/20 border-t border-border/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho */}
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            COMO OTIMIZAR SEU CURRÍCULO?
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Três caminhos para adaptar
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Compare tempo, custo e esforço antes de escolher.
          </p>
        </div>

        {/* Três Cards */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
          {/* Opção 1: ChatGPT */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="flex flex-col rounded-xl border border-border/80 bg-background/50 p-6 sm:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="rounded-lg bg-slate-500/10 p-2 text-slate-600 dark:text-slate-400">
                <MessageSquare className="size-5" />
              </div>
              <span className="rounded-full bg-slate-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Grátis
              </span>
            </div>

            <h3 className="text-xl font-bold text-foreground mb-4">
              ChatGPT / Claude
            </h3>

            <ul className="space-y-4 mb-8 flex-1">
              {[
                { type: "err", text: "Você precisa criar e ajustar o prompt ideal para cada vaga" },
                { type: "err", text: "Exige bons prompts, revisão manual e mais tempo para chegar a um resultado profissional" },
                { type: "err", text: "Não gera um PDF formatado profissionalmente para o RH" },
                { type: "err", text: "Processo manual lento de copiar/colar a cada candidatura" }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <X className="mt-0.5 size-4 shrink-0 text-red-500" />
                  <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Opção 2: Revisor Humano */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="flex flex-col rounded-xl border border-border/80 bg-background/50 p-6 sm:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="rounded-lg bg-slate-500/10 p-2 text-slate-600 dark:text-slate-400">
                <User className="size-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                R$ 150 - R$ 400
              </span>
            </div>

            <h3 className="text-xl font-bold text-foreground mb-4">
              Revisor Humano
            </h3>

            <ul className="space-y-4 mb-8 flex-1">
              {[
                { type: "ok", text: "Atendimento personalizado e conselhos específicos" },
                { type: "err", text: "Leva de 2 a 5 dias úteis para entregar o currículo" },
                { type: "err", text: "Custo alto inviabiliza adaptar para múltiplas vagas" },
                { type: "err", text: "Dependência de horários e prazos de terceiros" }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  {item.type === "ok" ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <X className="mt-0.5 size-4 shrink-0 text-red-500" />
                  )}
                  <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Opção 3: Applin */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="flex flex-col rounded-xl border-2 border-brand bg-card p-6 sm:p-8 shadow-xl relative"
          >
            {/* Ribbon de Destaque */}

            <div className="flex items-center justify-between mb-6 mt-1">
              <div className="rounded-lg bg-brand/10 p-2 text-brand">
                <Sparkles className="size-5" />
              </div>
              <span className="text-xs font-bold text-brand">
                A partir de {MICRO_SAAS_PRICE_LABEL}
              </span>
            </div>

            <h3 className="text-xl font-bold text-foreground mb-4">
              Applin
            </h3>

            <ul className="space-y-4 mb-8 flex-1">
              {[
                { type: "ok", text: "IA treinada nos critérios exatos de ATS e recrutamento" },
                { type: "ok", text: "PDF pronto, diagramado e validado em menos de 3 minutos" },
                { type: "ok", text: "Relatório de compatibilidade e dicas para a entrevista" },
                { type: "ok", text: "Custo extremamente acessível para adaptar a cada vaga" }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-500 font-bold" />
                  <span className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>

            <Button asChild variant="brand" className="w-full font-bold shadow-md shadow-brand/20">
              <Link href="https://services.applin.com.br/servicos">Adaptar Currículo Grátis</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
