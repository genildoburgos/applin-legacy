"use client";
import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
const atsChecklist = [
  "Seções claras e bem definidas",
  "Tópicos objetivos e quantificáveis",
  "Palavras-chave inseridas de forma natural",
  "Informações relevantes no lugar certo",
  "Modelos limpos e fáceis de escanear",
  "Todo o conteúdo é 100% revisável por você",
];
export default function AtsEducationSection() {
  return (
    <section id="ats" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              Triagem Inteligente
            </p>
            <h2 className="mb-6 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
              Como os sistemas ATS (e recrutadores) leem seu currículo
            </h2>
            <p className="mb-8 text-base leading-relaxed text-muted-foreground md:text-lg">
              A maioria das grandes empresas usa softwares chamados ATS
              (Applicant Tracking Systems) para filtrar currículos antes mesmo
              de um humano os veja. O Applin ajuda você a superar essa barreira
              técnica sem sacrificar a qualidade para o recrutador final.
            </p>
            <div className="rounded-xl border border-border bg-muted/30 p-6 italic text-muted-foreground">
              &ldquo;Nenhuma ferramenta pode garantir entrevista. Mas um
              currículo mais claro, direcionado e legível reduz barreiras
              desnecessárias na candidatura.&rdquo;
            </div>
          </div>
          <Card className="rounded-xl border-border bg-card p-8 shadow-sm">
            <h3 className="mb-6 text-xl font-semibold tracking-tight text-foreground">
              O checklist do currículo otimizado
            </h3>
            <ul className="space-y-4">
              {atsChecklist.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span className="text-sm md:text-base text-muted-foreground">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </section>
  );
}
