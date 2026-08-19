'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const SLIDES = [
  ['Comece do seu jeito', 'Envie seu currículo atual e receba seus materiais profissionais revisados e organizados com IA.', '/images/canva/welcome_onboarding_resume.png'],
  ['Seus dados protegidos', 'Seu currículo não fica público e é usado somente para preparar seus materiais.', '/images/canva/welcome_onboarding_security.png'],
  ['Você continua no controle', 'Confira, corrija ou complete suas informações antes de continuar.', '/images/canva/welcome_onboarding_control.png'],
  ['Feito para sua vaga', 'Adicione uma vaga para personalizar sua candidatura ou pule essa etapa.', '/images/canva/welcome_onboarding_target_job.png'],
  ['Pagamento único', 'Escolha seu kit, pague uma vez e receba seus materiais por e-mail. Sem assinatura.', '/images/canva/welcome_onboarding_payment.png'],
] as const;

interface WelcomeCarouselProps {
  onStart: () => void;
}

export function WelcomeCarousel({ onStart }: WelcomeCarouselProps) {
  const [index, setIndex] = useState(0);
  const touchStartRef = useRef<number | null>(null);
  const slide = SLIDES[index];

  const move = useCallback((direction: -1 | 1) => {
    setIndex((current) => Math.min(SLIDES.length - 1, Math.max(0, current + direction)));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [move]);

  return <section aria-roledescription="carrossel" aria-label="Boas-vindas ao Applin" className="flex min-h-[calc(100vh-4rem)] flex-col justify-center pb-24 pt-4">
    <div className="sr-only" aria-live="polite">Slide {index + 1} de {SLIDES.length}: {slide[0]}. {slide[1]}</div>
    <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-muted-foreground"><span>Applin</span><span>{index + 1} de {SLIDES.length}</span></div>
    <div className="mt-3 overflow-hidden rounded-3xl bg-surface/20" onTouchStart={(event) => { touchStartRef.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStartRef.current === null) return; const delta = (event.changedTouches[0]?.clientX ?? touchStartRef.current) - touchStartRef.current; if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1); touchStartRef.current = null; }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slide[2]} alt="" className="mx-auto h-56 w-56 object-contain sm:h-64 sm:w-64" />
          <h1 className="mt-2 text-xl font-bold tracking-tight text-foreground">{slide[0]}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{slide[1]}</p>
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Slides de boas-vindas">
      {SLIDES.map((item, dotIndex) => <button key={item[0]} type="button" role="tab" aria-selected={index === dotIndex} aria-label={`Ir para slide ${dotIndex + 1}`} onClick={() => setIndex(dotIndex)} className={cn('h-3 w-3 rounded-full border transition', index === dotIndex ? 'border-brand bg-brand' : 'border-border bg-transparent')} />)}
    </div>
    <button type="button" className="sr-only" onClick={onStart}>Começar meu currículo</button>
  </section>;
}
