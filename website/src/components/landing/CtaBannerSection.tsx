import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function CtaBannerSection() {
  return (
    <section className="py-12 md:py-16 bg-foreground">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-2xl font-semibold text-background md:text-3xl">
          Já tem a vaga em mãos?
        </p>
        <p className="mt-3 text-sm text-background/70 md:text-base">
          Cole a descrição e gere uma versão adaptada em poucos minutos.
        </p>
        <div className="mt-8">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="https://services.applin.com.br/servicos">
              Testar com minha vaga grátis
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
