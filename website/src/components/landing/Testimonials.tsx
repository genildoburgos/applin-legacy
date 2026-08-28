"use client";

import { useState, useMemo } from "react";
import { Star } from "lucide-react";
import { testimonials, featuredTestimonial, type TestimonialItem } from "./config";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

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
            {testimonial.linkedinUrl && (
              <a
                href={testimonial.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#0a66c2] transition-colors shrink-0"
                aria-label={`LinkedIn de ${testimonial.name}`}
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            )}
          </div>
          {displayRole && (
            <p className="mt-1 text-xs font-semibold text-foreground/80">
              {displayRole}
            </p>
          )}
          {testimonial.result && (
            <p className="mt-2 text-xs font-semibold text-primary">{testimonial.result}</p>
          )}
        </div>
      </div>

      {/* Right side (70% on desktop) */}
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-4 flex justify-center md:justify-start gap-1" aria-label="Avaliacao de 5 estrelas">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="h-5 w-5 fill-amber-400/70 text-amber-400/70"
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-center md:text-left text-base md:text-lg leading-relaxed text-foreground/90 italic font-medium">
          &ldquo;{translatedText.split(/(\*\*.*?\*\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i} className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent font-bold">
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
      className="group relative flex h-[300px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm"
      aria-label={`Depoimento de ${testimonial.name}`}
    >
      <div className="relative z-10">
        <div className="mb-4 flex gap-1" aria-label="Avaliacao de 5 estrelas">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="h-4 w-4 fill-amber-400/70 text-amber-400/70"
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">
          &ldquo;{translatedText.split(/(\*\*.*?\*\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i} className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent font-bold">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          )}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-border/50 pt-5">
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
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-bold text-foreground">{testimonial.name}</h3>
            {testimonial.linkedinUrl && (
              <a
                href={testimonial.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#0a66c2] transition-colors shrink-0"
                aria-label={`LinkedIn de ${testimonial.name}`}
              >
                <LinkedinIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          {displayRole && (
            <p className="truncate text-xs font-medium text-foreground/80">
              {displayRole}
            </p>
          )}
          {testimonial.result && (
            <p className="mt-1 truncate text-xs font-semibold text-primary">{testimonial.result}</p>
          )}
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
  const { t } = useSafeTranslation();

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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t('testimonials.titlePrefix')}{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t('testimonials.titleHighlight')}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t('testimonials.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orderedTestimonials.map((testimonial) => (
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
    <section className="bg-muted/30 py-16 md:py-20" aria-labelledby="nossa-historia-title">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Nossa história</p>
          <h2 id="nossa-historia-title" className="mt-2 text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
            Por trás do Applin, existe uma experiência real
          </h2>
          <p className="mt-3 text-muted-foreground">Conheça por que a ferramenta foi criada.</p>
        </div>
        <FeaturedTestimonialCard testimonial={featuredTestimonial} />
      </div>
    </section>
  );
}
