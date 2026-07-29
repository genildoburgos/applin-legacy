"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function InlineCta() {
  const { buildCanvasUrl } = useUtmParams();

  const handleClick = () => {
    trackEvent("landing_cta_clicked", { click_location: "inline_cta" });
  };

  return (
    <section className="py-12 bg-background border-b border-border/50 overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <h3 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl mb-3">
            Quer ver o seu currículo assim?
          </h3>
          <p className="text-sm md:text-base text-muted-foreground mb-6 leading-relaxed">
            Adapte suas experiências, encontre os gaps de palavras-chave e crie uma versão focada na vaga em menos de 2 minutos.
          </p>
          <Button
            asChild
            size="lg"
            className="h-12 px-8 text-base font-semibold shadow-md shadow-brand/20 hover:bg-brand/90 group"
            onClick={handleClick}
          >
            <Link href={buildCanvasUrl()}>
              Agora faça com seu currículo
              <ArrowRight className="ml-2 h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
