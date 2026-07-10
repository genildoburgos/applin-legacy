"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUtmParams } from '@/hooks/useUtmParams';

export default function BeforeAfterComparison() {
  const { buildCanvasUrl } = useUtmParams();
  return (
    <section id="antes-depois" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Genérico vs. adaptado
          </h2>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="h-full rounded-2xl border border-border bg-card p-8 text-left shadow-(--shadow-soft)">
            <div className="mb-4 text-xs font-bold tracking-[0.05em] text-muted-foreground/70 uppercase">
              ANTES - Genérico
            </div>
            <div className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-500/20">
              Nota de Compatibilidade: 34% (Baixa Aderência) 🔴
            </div>
            <ul className="space-y-6">
              <li className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;Responsável por organizar documentos e apoiar a equipe.&quot;
              </li>
              <li className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;Atendimento telefônico e recepção de visitantes.&quot;
              </li>
              <li className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;Apoio em tarefas administrativas do departamento.&quot;
              </li>
            </ul>
          </div>
          <div className="relative h-full overflow-hidden rounded-2xl border border-primary/30 bg-card p-8 text-left">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-cyan/10 blur-xl" />
            <div className="relative z-10">
              <div className="mb-4 text-xs font-bold tracking-[0.05em] text-primary uppercase">
                DEPOIS - Adaptado para a vaga
              </div>
              <div className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Nota de Compatibilidade: 89% (Alta Aderência) 🟢
              </div>
              <ul className="space-y-6">
                <li className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;Gerenciou fluxo documental de 200+ processos/mês com rastreabilidade via planilhas Excel.&quot;
                </li>
                <li className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;Conduziu atendimento multicanal (telefone, e-mail, presencial) para 50+ clientes/dia com SLA de 98%.&quot;
                </li>
                <li className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;Estruturou agenda executiva e controle de prazos para diretoria, reduzindo conflitos de horário em 30%.&quot;
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm italic text-muted-foreground">
            <strong>Nota:</strong> A Applin não inventa experiências. Ela
            organiza, melhora e destaca o que você já fez.
          </p>
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-8 font-semibold">
            <Link href={buildCanvasUrl()}>Ver meu Score ATS grátis</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
