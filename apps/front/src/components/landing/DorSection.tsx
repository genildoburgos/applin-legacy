"use client";
import { motion } from "framer-motion";
import { XCircle, AlertCircle, Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
const pains = [
  {
    icon: XCircle,
    title: "Currículo genérico",
    description:
      "Você usa o mesmo arquivo para todas as vagas, sem destacar o que realmente importa para cada recrutador.",
  },
  {
    icon: AlertCircle,
    title: "Conquistas escondidas",
    description:
      "Suas experiências reais ficam perdidas em blocos de texto que não comunicam seu valor estratégico.",
  },
  {
    icon: Search,
    title: "Falha na triagem",
    description:
      "Os sistemas ATS e recrutadores não encontram as palavras-chave certas e descartam seu perfil em segundos.",
  },
];
export default function DorSection() {
  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Enviando currículos e recebendo silêncio?
          </h2>
          <p className="text-lg text-muted-foreground">
            O problema pode estar na forma como sua experiência aparece para as
            empresas.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {pains.map((pain, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col p-8 rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="mb-6 h-12 w-12 flex items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <pain.icon size={24} />
              </div>
              <h3 className="mb-3 text-xl font-semibold text-foreground">
                {pain.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {pain.description}
              </p>
            </motion.div>
          ))}
        </div>
        <div className="flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 rounded-lg px-8 font-semibold"
          >
            <Link href="/cadastro">Adaptar meu currículo para uma vaga</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
