"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Star } from "lucide-react";

interface Testimonial {
  name: string;
  role: string;
  context: string;
  initials: string;
  text: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Camila R.",
    role: "EstagiÃ¡ria de Marketing",
    context: "Adaptou currÃ­culo para vaga de estÃ¡gio",
    initials: "CR",
    text: "Usei a Applin para adaptar meu currÃ­culo para uma vaga de estÃ¡gio em marketing. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais seguranÃ§a.",
  },
  {
    name: "Lucas M.",
    role: "Primeiro estÃ¡gio em AdministraÃ§Ã£o",
    context: "Pouca experiÃªncia",
    initials: "LM",
    text: "Para meu primeiro estÃ¡gio, eu nÃ£o sabia o que destacar. A Applin organizou cursos, projetos e atividades acadÃªmicas em um currÃ­culo mais claro e profissional.",
  },
  {
    name: "Rafael S.",
    role: "Analista de Dados JÃºnior",
    context: "Palavras-chave da vaga",
    initials: "RS",
    text: "Adaptei para uma vaga de dados jÃºnior e percebi que eu ignorava termos importantes da descriÃ§Ã£o. A Applin mostrou o que priorizar no resumo e nas experiÃªncias.",
  },
  {
    name: "Felipe S.",
    role: "Engenheiro de software",
    context: "Buscando vagas remotas",
    initials: "FS",
    text: "Em vagas remotas de engenharia, cada descriÃ§Ã£o pedia um foco diferente. Com a Applin, passei a ajustar o currÃ­culo por vaga sem reescrever tudo do zero.",
  },
  {
    name: "Caroline N.",
    role: "UX Researcher",
    context: "Reposicionamento profissional",
    initials: "CN",
    text: "Eu estava em reposicionamento e meu currÃ­culo ficava genÃ©rico. A Applin me ajudou a conectar minha trajetÃ³ria com a vaga e a enviar versÃµes mais direcionadas.",
  },
  {
    name: "Juliana A.",
    role: "Marketing digital",
    context: "TransiÃ§Ã£o de Ã¡rea",
    initials: "JA",
    text: "Na transiÃ§Ã£o de Ã¡rea, eu tinha dificuldade para escolher o que mostrar. A Applin destacou experiÃªncias transferÃ­veis e deixou meu currÃ­culo mais coerente com a vaga.",
  },
  {
    name: "Bruno L.",
    role: "Coordenador comercial",
    context: "CurrÃ­culo desatualizado",
    initials: "BL",
    text: "Meu currÃ­culo estava desatualizado e muito descritivo. Depois da adaptaÃ§Ã£o, ficou mais focado em resultados e no que era relevante para o cargo.",
  },
  {
    name: "Marina V.",
    role: "People analytics",
    context: "Candidaturas semanais",
    initials: "MV",
    text: "Eu me candidatava para vagas de People Analytics toda semana. A Applin acelerou a adaptaÃ§Ã£o sem perder clareza e me ajudou a manter um padrÃ£o profissional.",
  },
  {
    name: "Thiago O.",
    role: "Desenvolvedor front-end",
    context: "Buscando vaga remota sÃªnior",
    initials: "TO",
    text: "Para vagas remotas sÃªnior de front-end, eu precisava ajustar o foco tÃ©cnico. A Applin reorganizou o que eu jÃ¡ tinha feito sem inventar experiÃªncia.",
  },
  {
    name: "PatrÃ­cia R.",
    role: "Analista financeira",
    context: "Retorno ao mercado",
    initials: "PR",
    text: "No retorno ao mercado, eu travava para comeÃ§ar o texto. Ter uma versÃ£o inicial adaptada me deu base para revisar com mais critÃ©rio antes de enviar.",
  },
  {
    name: "AndrÃ© F.",
    role: "Gerente de operaÃ§Ãµes",
    context: "Cargos de lideranÃ§a",
    initials: "AF",
    text: "Em candidaturas para lideranÃ§a, eu precisava destacar impacto e priorizaÃ§Ã£o. A Applin me ajudou a evidenciar resultados sem refazer todo o currÃ­culo.",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="group relative flex h-[300px] w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:w-[380px]">
      <div className="relative z-10">
        <div className="mb-4 flex gap-1" aria-label="AvaliaÃ§Ã£o de 5 estrelas">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="h-4 w-4 fill-amber-400/70 text-amber-400/70"
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">
          &ldquo;{testimonial.text}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-border/50 pt-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted text-base font-bold text-foreground ring-1 ring-border shadow-sm">
          {testimonial.initials}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground">
            {testimonial.name}
          </h3>
          <p className="truncate text-xs font-medium text-foreground/80">
            {testimonial.role}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {testimonial.context}
          </p>
        </div>
      </div>
    </article>
  );
}

function TestimonialMarquee({
  items,
  reverse = false,
  speed,
}: {
  items: Testimonial[];
  reverse?: boolean;
  speed: number;
}) {
  const x = useMotionValue(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(true);
  const [loopWidth, setLoopWidth] = useState(0);
  const duplicatedItems = [...items, ...items];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateWidth = () => {
      const nextWidth = track.scrollWidth / 2;
      setLoopWidth(nextWidth);
      x.set(reverse ? -nextWidth : 0);
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [reverse, x]);

  useAnimationFrame((_, delta) => {
    if (!isVisible || isPausedRef.current || loopWidth === 0) return;

    const distance = (speed * delta) / 1000;
    const current = x.get();
    let next = reverse ? current + distance : current - distance;

    if (reverse && next >= 0) {
      next -= loopWidth;
    }

    if (!reverse && Math.abs(next) >= loopWidth) {
      next += loopWidth;
    }

    x.set(next);
  });

  const pause = () => {
    isPausedRef.current = true;
  };

  const resume = () => {
    isPausedRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden py-2"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
    >
      <motion.div ref={trackRef} className="flex w-max gap-6 px-3" style={{ x }}>
        {duplicatedItems.map((testimonial, index) => (
          <TestimonialCard
            key={`${testimonial.initials}-${index}`}
            testimonial={testimonial}
          />
        ))}
      </motion.div>
    </div>
  );
}

export default function TestimonialsSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="depoimentos" className="py-20 md:py-32 bg-slate-50/50 dark:bg-slate-900/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Quem adaptou, entendeu a diferenÃ§a
          </h2>
        </div>

        {shouldReduceMotion ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.initials}
                testimonial={testimonial}
              />
            ))}
          </div>
        ) : (
          <div className="relative -mx-4 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent md:w-40" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent md:w-40" />
            <TestimonialMarquee items={testimonials} speed={40} />
          </div>
        )}
      </div>
    </section>
  );
}
