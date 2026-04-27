"use client";

import { motion } from "framer-motion";

export default function BeforeAfterComparison() {
  return (
    <section className="py-16 md:py-24 border-t border-border">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Comparação
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            De texto genérico a texto direcionado
          </h2>
          <p className="text-lg text-muted-foreground">
            Tangibilize o valor da sua trajetória com uma linguagem alinhada à oportunidade.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-12"
        >
          <div className="h-full rounded-xl border border-border bg-card p-8 text-left shadow-sm">
            <div className="mb-8 text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
              ANTES — Genérico
            </div>
            <ul className="space-y-6">
              <li className="text-sm text-muted-foreground leading-relaxed md:text-base italic">&quot;Responsável por gerenciar campanhas digitais e criação de relatórios de marketing.&quot;</li>
              <li className="text-sm text-muted-foreground leading-relaxed md:text-base italic">&quot;Apoio ao time comercial no fechamento de novos negócios e prospecção.&quot;</li>
              <li className="text-sm text-muted-foreground leading-relaxed md:text-base italic">&quot;Execução de tarefas administrativas do departamento.&quot;</li>
            </ul>
          </div>

          <div className="relative h-full overflow-hidden rounded-xl border border-brand/40 bg-brand/5 p-8 text-left shadow-sm">
            <div className="relative z-10">
              <div className="mb-8 text-xs font-bold uppercase tracking-widest text-brand">
                DEPOIS — Adaptado para a vaga
              </div>
              <ul className="space-y-6">
                <li className="text-sm text-foreground font-medium leading-relaxed md:text-base">&quot;Liderou campanhas digitais focadas em ROI, otimizando investimentos em busca das metas de conversão da vaga.&quot;</li>
                <li className="text-sm text-foreground font-medium leading-relaxed md:text-base">&quot;Atuou em parceria direta com o time comercial, estruturando dados para acelerar o ciclo de vendas.&quot;</li>
                <li className="text-sm text-foreground font-medium leading-relaxed md:text-base">&quot;Monitorou KPIs críticos de marketing e vendas para identificar oportunidades reais de crescimento.&quot;</li>
              </ul>
            </div>
          </div>
        </motion.div>

        <div className="max-w-3xl mx-auto text-center">
          <p className="text-sm text-muted-foreground italic">
            <strong>Nota:</strong> O Applin não inventa experiências. Ele reorganiza e valoriza as informações que você fornece, usando a linguagem da vaga como referência.
          </p>
        </div>
      </div>
    </section>
  );
}
