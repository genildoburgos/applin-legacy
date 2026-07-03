import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUtmParams } from "@/hooks/useUtmParams";
import { ctaFinalContent } from "./config";
import { trackEvent } from "@/lib/analytics";

export default function CtaFinalSection() {
  const { buildCanvasUrl } = useUtmParams();
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="mb-4 text-sm font-semibold text-muted-foreground">
          Ajuste seu currículo ao foco da vaga.
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
          {ctaFinalContent.headline}
        </h2>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
          {ctaFinalContent.description}
        </p>

        <div className="mt-10 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link 
              href={buildCanvasUrl()}
              onClick={() => trackEvent("clicou_cta_gratis", { click_location: "landing_cta_final" })}
            >
              {ctaFinalContent.ctaLabel}
            </Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {ctaFinalContent.supportingText}
        </p>
      </div>
    </section>
  );
}
