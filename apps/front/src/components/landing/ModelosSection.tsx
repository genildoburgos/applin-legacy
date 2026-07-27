"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { TEMPLATE_REGISTRY } from "@/lib/template-registry";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getLocalizedInstitutionalHref } from "@/lib/seo/institutional-routes";

export default function ModelosSection() {
  const isMd = useMediaQuery("(min-width: 768px)");
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const modelosHref = getLocalizedInstitutionalHref(pathname, "modelos");
  const visibleCount = isMd ? 2 : 1;
  const total = TEMPLATE_REGISTRY.length;
  const pageCount = Math.ceil(total / visibleCount);

  const [startIndex, setStartIndex] = useState(0);

  const visibleModels = useMemo(() => {
    return Array.from({ length: visibleCount }).map((_, offset) => {
      const index = (startIndex + offset) % total;
      return TEMPLATE_REGISTRY[index];
    });
  }, [startIndex, visibleCount, total]);

  const currentPage = Math.floor(startIndex / visibleCount);

  const goPrev = () => {
    setStartIndex((prev) => (prev - visibleCount + total) % total);
  };

  const goNext = () => {
    setStartIndex((prev) => (prev + visibleCount) % total);
  };

  const goToPage = (page: number) => {
    setStartIndex((page * visibleCount) % total);
  };

  return (
    <section id="modelos" className="py-16 text-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Currículo adaptado. Visual profissional.
          </h2>
          <p className="text-base text-muted-foreground md:text-lg">
            Estratégia e apresentação clara, prontas para envio.
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goPrev}
            aria-label="Modelo anterior"
            className="absolute top-1/2 -left-4 z-20 hidden h-12 w-12 -translate-y-1/2 rounded-full shadow-md md:-left-16 md:inline-flex"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goNext}
            aria-label="Próximo modelo"
            className="absolute top-1/2 -right-4 z-20 hidden h-12 w-12 -translate-y-1/2 rounded-full shadow-md md:-right-16 md:inline-flex"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>

          <AnimatePresence mode="wait">
            <motion.div
              key={startIndex}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {visibleModels.map((model) => (
                <article
                  key={model.id}
                  className="overflow-hidden rounded-xl border border-border/70 bg-card"
                >
                  <div className="relative w-full bg-muted/30">
                    <Image
                      src={model.largePath}
                      alt={`Modelo de currículo ${model.displayName}`}
                      width={800}
                      height={1131}
                      sizes="(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"
                      className="h-auto w-full"
                      quality={90}
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-foreground md:text-lg">
                      {model.displayName}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {model.description}
                    </p>
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-center gap-3 md:hidden">
            <Button type="button" variant="outline" size="sm" onClick={goPrev}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Anterior
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={goNext}>
              Próximo
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: pageCount }).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToPage(index)}
              aria-label={`Ir para página ${index + 1}`}
              className={`h-2.5 rounded-full transition-colors ${
                index === currentPage
                  ? "w-6 bg-primary"
                  : "w-2.5 bg-border hover:bg-muted-foreground/50"
              }`}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-10 text-base font-semibold">
            <Link href={modelosHref}>{t("templateGratis.viewAllTemplates", { defaultValue: "Ver todos os modelos" })}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
