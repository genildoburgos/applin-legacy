"use client";

import { motion } from "framer-motion";

export default function BeforeAfterComparison() {
  return (
    <section className="pb-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            De currículo genérico a currículo direcionado.
          </h2>
          <p className="text-lg text-muted-foreground">
            O Applin não inventa experiências. Ele reorganiza e valoriza as informações que você fornece.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto"
        >
          <div className="h-full rounded-lg border border-border bg-card p-6 text-left md:p-8">
            <div className="mb-6 text-xs font-semibold uppercase tracking-wider text-destructive">
              ANTES — currículo genérico
            </div>
            <ul className="space-y-4">
              <li className="text-sm text-muted-foreground md:text-base">&quot;Responsável por campanhas digitais&quot;</li>
              <li className="text-sm text-muted-foreground md:text-base">&quot;Criação de relatórios&quot;</li>
              <li className="text-sm text-muted-foreground md:text-base">&quot;Apoio ao time comercial&quot;</li>
            </ul>
          </div>

          <div className="relative h-full overflow-hidden rounded-lg border border-brand/30 bg-brand/5 p-6 text-left md:p-8">
            <div className="relative z-10">
              <div className="mb-6 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                DEPOIS — otimizado para a vaga  
              </div>
              <ul className="space-y-4 font-medium">
                <li className="text-sm text-foreground md:text-base">&quot;Planejou campanhas digitais alinhadas a metas de aquisição e conversão&quot;</li>
                <li className="text-sm text-foreground md:text-base">&quot;Monitorou indicadores para apoiar decisões de marketing e vendas&quot;</li>
                <li className="text-sm text-foreground md:text-base">&quot;Estruturou relatórios com foco em resultados, canais e oportunidades de melhoria&quot;</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
