"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Star } from "lucide-react";
import { testimonials, type TestimonialItem } from "./config";

function TestimonialCard({ testimonial }: { testimonial: TestimonialItem }) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const imageUrl = testimonial.photoUrl || testimonial.imageSrc;
  const shouldShowImage = Boolean(imageUrl) && !imageLoadFailed;

  return (
    <article
      className="group relative flex h-[300px] w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:w-[380px]"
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
          &ldquo;{testimonial.text}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-border/50 pt-5">
        {shouldShowImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={testimonial.imageAlt ?? `Foto de ${testimonial.name}`}
            className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-border shadow-sm grayscale-[0.22] sepia-[0.2] saturate-[0.62] brightness-[1.02] contrast-[0.96]"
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
  speed,
}: {
  items: TestimonialItem[];
  speed: number;
}) {
  const x = useMotionValue(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const isVisibleRef = useRef(true);
  const [loopWidth, setLoopWidth] = useState(0);
  const duplicatedItems = [...items, ...items];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 },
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
      x.set(0);
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [x]);

  useAnimationFrame((_, delta) => {
    if (!isVisibleRef.current || isPausedRef.current || loopWidth === 0) return;

    const safeDelta = Math.min(delta, 40);
    const distance = (speed * safeDelta) / 1000;
    const current = x.get();
    let next = current - distance;

    if (Math.abs(next) >= loopWidth) {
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
            key={`${testimonial.id}-${index}`}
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
    <section id="depoimentos" className="bg-slate-50/50 py-20 dark:bg-slate-900/10 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Quem adaptou, aplicou melhor.
          </h2>
        </div>

        {shouldReduceMotion ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.id}
                testimonial={testimonial}
              />
            ))}
          </div>
        ) : (
          <div className="relative -mx-4 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent md:w-40" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent md:w-40" />
            <TestimonialMarquee items={testimonials} speed={36} />
          </div>
        )}
      </div>
    </section>
  );
}
