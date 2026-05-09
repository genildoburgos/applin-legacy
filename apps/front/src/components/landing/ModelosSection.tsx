"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
const modelos = [
  {
    id: "minimalist",
    name: "Minimalist",
    image: "/modelos/minimalista_page-0001.jpg",
    badge: "Disponível",
    isElite: false,
    description: "Para candidaturas rápidas",
  },
  {
    id: "harvard",
    name: "Harvard",
    image: "/modelos/havard_page-0001.jpg",
    badge: "Disponível",
    isElite: false,
    description: "Ideal para mundo corporativo",
  },
  {
    id: "professional",
    name: "Professional",
    image: "/modelos/profissional_page-0001.jpg",
    badge: "Disponível",
    isElite: false,
    description: "Para profissionais experientes",
    isRecommended: true,
  },
  {
    id: "modern",
    name: "Modern",
    image: "/modelos/moderno_page-0001.jpg",
    badge: "Disponível",
    isElite: true,
    description: "Para vagas criativas/tech",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    image: "/modelos/linkedin_page-0001.jpg",
    badge: "Disponível",
    isElite: true,
    description: "Maior aprovação em ATS",
  },
];
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
export default function ModelosSection() {
  return (
    <section
      id="modelos"
      className="py-16 text-foreground md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 className="mb-6 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Escolha um modelo e adapte seu currículo.
          </h2>
          <p className="text-lg text-muted-foreground">
            Todos os modelos são otimizados para ATS. Escolha o estilo que
            melhor representa você.
          </p>
        </div>
        <motion.div
          className="mb-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {modelos.map((modelo) => (
            <motion.div
              key={modelo.id}
              variants={itemVariants}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 ${modelo.isElite ? "border-primary/45 shadow-[var(--shadow-interactive)]" : "border-border hover:border-primary/45 hover:shadow-(--shadow-soft)"}`}
            >
              {modelo.isRecommended && (
                <div className="absolute top-0 left-1/2 z-10 w-max -translate-x-1/2 rounded-b-md bg-[image:var(--gradient-brand)] px-3 py-1 text-[9px] font-bold tracking-widest text-primary-foreground uppercase shadow-[var(--glow-brand)]">
                  Mais usado
                </div>
              )}
              <Link
                href="/cadastro"
                className="relative block aspect-[1/1.4] w-full cursor-pointer overflow-hidden bg-muted"
              >
                <Image
                  src={modelo.image}
                  alt={`Modelo de currículo ${modelo.name}`}
                  fill
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  quality={90}
                />
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/74 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                  <span className="translate-y-4 transform rounded-xl bg-[image:var(--gradient-brand)] px-4 py-2 text-[10px] font-bold tracking-widest text-primary-foreground uppercase shadow-[var(--glow-brand)] transition-transform duration-300 group-hover:translate-y-0">
                    Usar este modelo
                  </span>
                </div>
              </Link>
              <div
                className={`flex flex-col gap-2 border-t p-4 transition-colors ${modelo.isRecommended ? "border-primary/30 bg-primary/8 group-hover:bg-primary/12" : "border-border bg-card group-hover:bg-muted/20"}`}
              >
                <div className="flex flex-row items-center justify-between gap-2">
                  <h3 className="truncate text-xs font-bold tracking-tight text-foreground">
                    {modelo.name}
                  </h3>
                  <span
                    className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[8px] font-bold tracking-[0.1em] uppercase ${modelo.isElite ? "bg-primary/18 text-primary" : "border border-border bg-muted text-muted-foreground"}`}
                  >
                    {modelo.badge}
                  </span>
                </div>
                <p className="truncate text-[10px] font-medium text-muted-foreground">
                  {modelo.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
