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
    name: "Felipe",
    role: "Engenheiro de software",
    context: "Buscando vagas remotas",
    initials: "FS",
    text: "Eu parei de mandar o mesmo curriculo para todo lugar. O Applin deixou claro o que precisava aparecer para cada vaga.",
  },
  {
    name: "Caroline",
    role: "UX Researcher",
    context: "Reposicionamento profissional",
    initials: "CN",
    text: "A diferenca foi sair de um texto generico para uma candidatura com foco. Fiquei mais segura antes de enviar.",
  },
  {
    name: "Solange",
    role: "Product Manager",
    context: "Multiplas candidaturas",
    initials: "SG",
    text: "Eu tinha boas experiencias, mas elas estavam escondidas. A adaptacao ajudou a mostrar valor com muito mais clareza.",
  },
  {
    name: "Rafael",
    role: "Analista de dados",
    context: "Vagas competitivas",
    initials: "RM",
    text: "Antes eu gastava horas tentando ajustar cada curriculo. Agora consigo criar uma versao direcionada sem perder o controle do texto.",
  },
  {
    name: "Juliana",
    role: "Marketing digital",
    context: "Transicao de area",
    initials: "JA",
    text: "O mais util foi entender quais partes da minha experiencia conversavam melhor com a vaga. Isso mudou minha forma de me candidatar.",
  },
  {
    name: "Bruno",
    role: "Coordenador comercial",
    context: "Curriculo desatualizado",
    initials: "BL",
    text: "Meu curriculo parecia uma lista de tarefas. Depois da adaptacao, ficou mais facil enxergar resultados, impacto e prioridade.",
  },
  {
    name: "Marina",
    role: "People analytics",
    context: "Candidaturas semanais",
    initials: "MV",
    text: "Eu precisava velocidade, mas sem parecer descuidada. O Applin me ajudou a montar versoes melhores para vagas diferentes.",
  },
  {
    name: "Thiago",
    role: "Desenvolvedor front-end",
    context: "Primeira vaga senior",
    initials: "TO",
    text: "Gostei porque nao inventa nada. Ele reorganiza o que eu ja fiz e deixa a experiencia mais alinhada com a oportunidade.",
  },
  {
    name: "Patricia",
    role: "Analista financeira",
    context: "Retorno ao mercado",
    initials: "PR",
    text: "Eu estava travada na hora de escrever. Ter uma primeira versao adaptada me ajudou a revisar com muito mais criterio.",
  },
  {
    name: "Lucas",
    role: "Customer success",
    context: "Mudanca de empresa",
    initials: "LC",
    text: "A clareza do curriculo melhorou bastante. Parei de depender de um arquivo unico e comecei a tratar cada vaga como uma estrategia.",
  },
  {
    name: "Renata",
    role: "Designer de produto",
    context: "Portfolio e curriculo",
    initials: "RS",
    text: "A adaptacao deixou minhas experiencias menos soltas. O curriculo passou a contar uma historia mais direta para a vaga.",
  },
  {
    name: "Andre",
    role: "Gerente de operacoes",
    context: "Cargos de lideranca",
    initials: "AF",
    text: "Eu precisava destacar resultados sem reescrever tudo do zero. O fluxo economizou tempo e melhorou a apresentacao final.",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="flex h-[260px] w-[300px] shrink-0 flex-col rounded-lg border border-border bg-card p-6 shadow-sm sm:w-[360px]">
      <div className="mb-5 flex gap-1" aria-label="Avaliacao de 5 estrelas">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className="h-4 w-4 fill-primary text-primary"
            aria-hidden="true"
          />
        ))}
      </div>

      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
        &ldquo;{testimonial.text}&rdquo;
      </p>

      <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-xs font-bold text-foreground">
          {testimonial.initials}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            {testimonial.name}
          </h3>
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
            {testimonial.role}
          </p>
          <p className="truncate text-xs text-muted-foreground/80">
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
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const [loopWidth, setLoopWidth] = useState(0);
  const duplicatedItems = [...items, ...items];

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
    if (isPausedRef.current || loopWidth === 0) return;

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
      className="relative overflow-hidden py-2"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
    >
      <motion.div ref={trackRef} className="flex w-max gap-4" style={{ x }}>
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
  const firstRow = testimonials.slice(0, 6);
  const secondRow = testimonials.slice(6);

  return (
    <section id="depoimentos" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Depoimentos
          </h2>
        </div>

        {shouldReduceMotion ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.initials}
                testimonial={testimonial}
              />
            ))}
          </div>
        ) : (
          <div className="relative -mx-4 space-y-4 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent md:w-28" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent md:w-28" />
            <TestimonialMarquee items={firstRow} speed={28} />
            <TestimonialMarquee items={secondRow} reverse speed={20} />
          </div>
        )}
      </div>
    </section>
  );
}
