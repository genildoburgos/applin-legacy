import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUtmParams } from "@/hooks/useUtmParams";
import { ctaFinalContent } from "./config";
import { trackEvent } from "@/lib/analytics";

export default function CtaFinalSection() {
  const { buildCanvasUrl } = useUtmParams();
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          Teste grátis.{' '}
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">Pague só se gostar.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
          Sem cadastro, sem assinatura. Veja o resultado antes de pagar.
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
