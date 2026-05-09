"use client";
import { motion } from "framer-motion";
export default function BeforeAfterComparison() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Comparação
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            De texto genérico a texto direcionado
          </h2>
          <p className="text-lg text-muted-foreground">
            Tangibilize o valor da sua trajetória com uma linguagem alinhada à
            oportunidade.
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="h-full rounded-2xl border border-border bg-card p-8 text-left shadow-(--shadow-soft)">
            <div className="mb-8 text-xs font-bold tracking-widest text-muted-foreground/70 uppercase">
              ANTES - Genérico
            </div>
            <ul className="space-y-6">
              <li className="text-sm leading-relaxed text-muted-foreground italic md:text-base">
                &quot;Responsável por gerenciar campanhas digitais e criação de
                relatórios de marketing.&quot;
              </li>
              <li className="text-sm leading-relaxed text-muted-foreground italic md:text-base">
                &quot;Apoio ao time comercial no fechamento de novos negócios e
                prospecção.&quot;
              </li>
              <li className="text-sm leading-relaxed text-muted-foreground italic md:text-base">
                &quot;Execução de tarefas administrativas do departamento.&quot;
              </li>
            </ul>
          </div>
          <div className="relative h-full overflow-hidden rounded-2xl border border-primary/45 bg-[image:var(--gradient-surface)] p-8 text-left shadow-[var(--glow-brand)]">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-cyan/24 blur-2xl" />
            <div className="relative z-10">
              <div className="mb-8 text-xs font-bold tracking-widest text-primary uppercase">
                DEPOIS - Adaptado para a vaga
              </div>
              <ul className="space-y-6">
                <li className="text-sm font-medium leading-relaxed text-foreground md:text-base">
                  &quot;Liderou campanhas digitais focadas em ROI, otimizando
                  investimentos em busca das metas de conversão da vaga.&quot;
                </li>
                <li className="text-sm font-medium leading-relaxed text-foreground md:text-base">
                  &quot;Atuou em parceria direta com o time comercial,
                  estruturando dados para acelerar o ciclo de vendas.&quot;
                </li>
                <li className="text-sm font-medium leading-relaxed text-foreground md:text-base">
                  &quot;Monitorou KPIs críticos de marketing e vendas para
                  identificar oportunidades reais de crescimento.&quot;
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm italic text-muted-foreground">
            <strong>Nota:</strong> O Applin não inventa experiências. Ele
            reorganiza e valoriza as informações que você fornece, usando a
            linguagem da vaga como referência.
          </p>
        </div>
      </div>
    </section>
  );
}
