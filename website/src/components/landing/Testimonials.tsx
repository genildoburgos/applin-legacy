"use client";

import { useState, useMemo } from "react";
import { MessageCircle, Star } from "lucide-react";
import { testimonials, featuredTestimonial, type TestimonialItem } from "./config";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getWhatsAppUrl } from "@/lib/constants";

function FeaturedTestimonialCard({ testimonial }: { testimonial: TestimonialItem }) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const imageUrl = testimonial.photoUrl || testimonial.imageSrc;
  const shouldShowImage = Boolean(imageUrl) && !imageLoadFailed;
  const { t } = useSafeTranslation();

  const key = testimonial.id.split('-')[0];
  const translatedText = t(`testimonials.${key}.text`, { defaultValue: testimonial.text });
  const translatedRole = t(`testimonials.${key}.role`, { defaultValue: testimonial.role });
  const translatedContext = t(`testimonials.${key}.context`, { defaultValue: testimonial.context });
  const displayRole = translatedRole || translatedContext;

  return (
    <article
      className="group relative mb-8 flex w-full flex-col md:flex-row overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm justify-between gap-6 md:gap-8"
      aria-label={`Depoimento em destaque de ${testimonial.name}`}
    >
      {/* Left side (30% on desktop) */}
      <div className="flex md:w-[30%] shrink-0 flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-border/50 pb-6 md:pb-0 md:pr-8">
        {shouldShowImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={testimonial.imageAlt ?? `Foto de ${testimonial.name}`}
            className="h-24 w-24 rounded-full object-cover shadow-sm ring-2 ring-primary/10 transition-transform group-hover:scale-[1.02]"
            loading="lazy"
            decoding="async"
            onError={() => setImageLoadFailed(true)}
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted text-2xl font-bold text-foreground ring-1 ring-border shadow-sm">
            {testimonial.initials}
          </div>
        )}
        <div className="mt-4 w-full">
          <div className="flex items-center justify-center gap-1.5">
            <h3 className="text-lg font-bold text-foreground">{testimonial.name}</h3>
          </div>
          {displayRole && (
            <p className="mt-1 text-xs font-semibold text-foreground/80">
              {displayRole}
            </p>
          )}
          {testimonial.result && (
            <p className="mt-2 text-xs font-semibold text-foreground">{testimonial.result}</p>
          )}
        </div>
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">Quer saber como podemos ajudar no seu caso?</p>
          <a href={getWhatsAppUrl("hero", "Ola! Gostaria de conversar sobre como a Applin pode me ajudar.")} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#168c4a] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#11743d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168c4a] focus-visible:ring-offset-2"><MessageCircle className="size-4" aria-hidden="true" />Converse com a Applin no WhatsApp</a>
        </div>
      </div>

      {/* Right side (70% on desktop) */}
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-4 flex justify-center md:justify-start gap-1" aria-label="Avaliacao de 5 estrelas">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="h-5 w-5 fill-muted-foreground/50 text-muted-foreground/70"
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-center md:text-left text-base md:text-lg leading-relaxed text-foreground/90 italic font-medium">
          &ldquo;{translatedText.split(/(\*\*.*?\*\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i} className="font-bold text-foreground">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          )}&rdquo;
        </p>
      </div>
    </article>
  );
}

function TestimonialCard({ testimonial }: { testimonial: TestimonialItem }) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const imageUrl = testimonial.photoUrl || testimonial.imageSrc;
  const shouldShowImage = Boolean(imageUrl) && !imageLoadFailed;
  const { t } = useSafeTranslation();

  const key = testimonial.id.split('-')[0];
  const translatedText = t(`testimonials.${key}.text`, { defaultValue: testimonial.text });
  const translatedRole = t(`testimonials.${key}.role`, { defaultValue: testimonial.role });
  const translatedContext = t(`testimonials.${key}.context`, { defaultValue: testimonial.context });
  const displayRole = translatedRole || translatedContext;

  return (
    <article
      className="group border-b border-border/70 px-2 py-8 last:border-b-0 md:px-6"
      aria-label={`Depoimento de ${testimonial.name}`}
    >
      <div className="relative z-10 grid gap-5 md:grid-cols-[minmax(0,1fr)_220px] md:items-center md:gap-10">
        <p className="text-base leading-relaxed text-foreground/90 md:text-lg">
          <span className="mr-1 text-3xl leading-none text-muted-foreground/50">“</span>
          {translatedText.split(/(\*\*.*?\*\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i} className="font-bold text-foreground">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          )}&rdquo;
        </p>

        <div className="flex items-center gap-3">
          {shouldShowImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={testimonial.imageAlt ?? `Foto de ${testimonial.name}`}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
              loading="lazy"
              decoding="async"
              onError={() => setImageLoadFailed(true)}
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted text-base font-bold text-foreground ring-1 ring-border shadow-sm">
              {testimonial.initials}
            </div>
          )}

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground">{testimonial.name}</h3>
            {displayRole && (
              <p className="truncate text-xs font-medium text-foreground/80">
                {displayRole}
              </p>
            )}
            {testimonial.result && (
              <p className="mt-1 text-xs font-semibold text-foreground">{testimonial.result}</p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

interface TestimonialsSectionProps {
  variant?: string;
  audienceMode?: "default" | "worker-first";
}

export default function TestimonialsSection({ variant, audienceMode = "default" }: TestimonialsSectionProps = {}) {
  const orderedTestimonials = useMemo(() => {
    if (variant === 'junior' || variant === 'tech' || variant === 'ingles') {
      // Priorizar perfis tech / vagas globais
      const techIds = ['dimas-casemiro', 'gabriel-silva', 'vitor-silvestre'];
      const tech = testimonials.filter(t => techIds.includes(t.id));
      const rest = testimonials.filter(t => !techIds.includes(t.id));
      return [...tech, ...rest];
    }
    
    if (variant === 'estagio' || variant === 'primeiro-emprego') {
      // Priorizar perfis de estágio/estudantes / primeiro emprego
      const studentIds = ['gabriel-silva', 'vitor-silvestre', 'paula-andreza'];
      const students = testimonials.filter(t => studentIds.includes(t.id));
      const rest = testimonials.filter(t => !studentIds.includes(t.id));
      return [...students, ...rest];
    }
    
    if (variant === 'gupy' || variant === 'transicao') {
      // Priorizar Gupy (Camila) e transição/administrativo (Marina, Paula)
      const gupyIds = ['camila-rocha', 'mariana-v', 'paula-andreza'];
      const gupy = testimonials.filter(t => gupyIds.includes(t.id));
      const rest = testimonials.filter(t => !gupyIds.includes(t.id));
      return [...gupy, ...rest];
    }

    if (audienceMode === "worker-first") {
      const workerFirstIds = ["mariana-v", "paula-andreza", "camila-rocha", "vitor-silvestre", "gabriel-silva", "dimas-casemiro"];
      return [...testimonials].sort((a, b) => workerFirstIds.indexOf(a.id) - workerFirstIds.indexOf(b.id));
    }

    // Default (Página principal e LPs genéricas): Distribuição equilibrada / espalhada
    const defaultOrder = [
      'dimas-casemiro',
      'mariana-v',
      'gabriel-silva',
      'camila-rocha',
      'paula-andreza',
      'vitor-silvestre'
    ];
    
    return [...testimonials].sort((a, b) => {
      return defaultOrder.indexOf(a.id) - defaultOrder.indexOf(b.id);
    });
  }, [audienceMode, variant]);

  return (
    <section id="depoimentos" className="py-20 md:py-28 bg-background">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            Depoimentos
          </h2>
        </div>

        <div className="mx-auto max-w-6xl">
          {['mariana-v', 'camila-rocha', 'dimas-casemiro']
            .map((id) => orderedTestimonials.find((testimonial) => testimonial.id === id))
            .filter((testimonial): testimonial is TestimonialItem => Boolean(testimonial))
            .map((testimonial) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
            />
            ))}
        </div>
      </div>
    </section>
  );
}

export function FounderStorySection() {
  return (
    // Seção institucional de confiança: conecta a história da Applin a um
    // depoimento em destaque e oferece um caminho direto para tirar dúvidas.
    <section className="bg-muted/40 py-16 md:py-20" aria-labelledby="nossa-historia-title">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h2 id="nossa-historia-title" className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">
            Nossa história
          </h2>
        </div>
        {/* Reutiliza o card principal para manter consistência com o bloco de depoimentos. */}
        <FeaturedTestimonialCard testimonial={featuredTestimonial} />
      </div>
    </section>
  );
}
