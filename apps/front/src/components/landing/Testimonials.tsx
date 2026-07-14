"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { testimonials, type TestimonialItem } from "./config";
import { useTranslation } from "react-i18next";

function TestimonialCard({ testimonial }: { testimonial: TestimonialItem }) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const imageUrl = testimonial.photoUrl || testimonial.imageSrc;
  const shouldShowImage = Boolean(imageUrl) && !imageLoadFailed;
  const { t } = useTranslation();

  const key = testimonial.id.split('-')[0];
  const translatedText = t(`testimonials.${key}.text`, { defaultValue: testimonial.text });
  const translatedRole = t(`testimonials.${key}.role`, { defaultValue: testimonial.role });
  const translatedContext = t(`testimonials.${key}.context`, { defaultValue: testimonial.context });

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
          <h3 className="text-sm font-bold text-foreground">{testimonial.name}</h3>
          <p className="truncate text-xs font-medium text-foreground/80">
            {translatedRole}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {translatedContext}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsSection() {
  const { t } = useTranslation();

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
          {testimonials.map((testimonial) => (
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
