"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Star, Quote } from "lucide-react";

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
    text: "Eu parei de mandar o mesmo currículo para todo lugar. O Applin deixou claro o que precisava aparecer para cada vaga.",
  },
  {
    name: "Caroline",
    role: "UX Researcher",
    context: "Reposicionamento profissional",
    initials: "CN",
    text: "A diferença foi sair de um texto genérico para uma candidatura com foco. Fiquei mais segura antes de enviar.",
  },
  {
    name: "Solange",
    role: "Product Manager",
    context: "Múltiplas candidaturas",
    initials: "SG",
    text: "Eu tinha boas experiências, mas elas estavam escondidas. A adaptação ajudou a mostrar valor com muito mais clareza.",
  },
  {
    name: "Rafael",
    role: "Analista de dados",
    context: "Vagas competitivas",
    initials: "RM",
    text: "Antes eu gastava horas tentando ajustar cada currículo. Agora consigo criar uma versão direcionada sem perder o controle do texto.",
  },
  {
    name: "Juliana",
    role: "Marketing digital",
    context: "Transição de área",
    initials: "JA",
    text: "O mais útil foi entender quais partes da minha experiência conversavam melhor com a vaga. Isso mudou minha forma de me candidatar.",
  },
  {
    name: "Bruno",
    role: "Coordenador comercial",
    context: "Currículo desatualizado",
    initials: "BL",
    text: "Meu currículo parecia uma lista de tarefas. Depois da adaptação, ficou mais fácil enxergar resultados, impacto e prioridade.",
  },
  {
    name: "Marina",
    role: "People analytics",
    context: "Candidaturas semanais",
    initials: "MV",
    text: "Eu precisava velocidade, mas sem parecer descuidada. O Applin me ajudou a montar versões melhores para vagas diferentes.",
  },
  {
    name: "Thiago",
    role: "Desenvolvedor front-end",
    context: "Primeira vaga sênior",
    initials: "TO",
    text: "Gostei porque não inventa nada. Ele reorganiza o que eu já fiz e deixa a experiência mais alinhada com a oportunidade.",
  },
  {
    name: "Patrícia",
    role: "Analista financeira",
    context: "Retorno ao mercado",
    initials: "PR",
    text: "Eu estava travada na hora de escrever. Ter uma primeira versão adaptada me ajudou a revisar com muito mais critério.",
  },
  {
    name: "Lucas",
    role: "Customer success",
    context: "Mudança de empresa",
    initials: "LC",
    text: "A clareza do currículo melhorou bastante. Parei de depender de um arquivo único e comecei a tratar cada vaga como uma estratégia.",
  },
  {
    name: "Renata",
    role: "Designer de produto",
    context: "Portfólio e currículo",
    initials: "RS",
    text: "A adaptação deixou minhas experiências menos soltas. O currículo passou a contar uma história mais direta para a vaga.",
  },
  {
    name: "André",
    role: "Gerente de operações",
    context: "Cargos de liderança",
    initials: "AF",
    text: "Eu precisava destacar resultados sem reescrever tudo do zero. O fluxo economizou tempo e melhorou a apresentação final.",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="group relative flex h-[280px] w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-border/50 bg-card/50 p-6 shadow-sm transition-all hover:border-primary/30 hover:bg-card hover:shadow-md sm:w-[380px]">
      <div className="absolute right-4 top-4 text-primary/10 transition-colors group-hover:text-primary/20">
        <Quote className="h-12 w-12 rotate-180" />
      </div>
      
      <div className="relative z-10">
        <div className="mb-4 flex gap-1" aria-label="Avaliação de 5 estrelas">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="h-4 w-4 fill-primary text-primary"
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">
          &ldquo;{testimonial.text}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-border/50 pt-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-sm font-bold text-primary ring-1 ring-primary/20">
          {testimonial.initials}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground">
            {testimonial.name}
          </h3>
          <p className="truncate text-xs font-medium text-primary">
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
  const firstRow = testimonials.slice(0, 6);
  const secondRow = testimonials.slice(6);

  return (
    <section id="depoimentos" className="py-20 md:py-32 bg-slate-50/50 dark:bg-slate-900/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Quem usa, <span className="text-primary">recomenda</span>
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
          <div className="relative -mx-4 space-y-8 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent md:w-40" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent md:w-40" />
            <TestimonialMarquee items={firstRow} speed={30} />
            <TestimonialMarquee items={secondRow} reverse speed={25} />
          </div>
        )}
      </div>
    </section>
  );
}
