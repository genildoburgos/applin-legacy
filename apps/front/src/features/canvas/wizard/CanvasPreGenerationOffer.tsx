'use client';

import { useState, useEffect } from 'react';
import { Files, FileText, Eye, Check, X, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatOfferPrice, type BillingOfferCode, type BillingRegion } from '@/lib/billing';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { cn } from '@/lib/utils';
import { testimonials } from '@/components/landing/config';

interface CanvasPreGenerationOfferProps {
  billingRegion: BillingRegion;
  language: string;
  disabled: boolean;
  onSelect: (offerCode: 'FREE' | Extract<BillingOfferCode, 'PDF_ONLY' | 'COMPLETE'>) => void;
}

export function CanvasPreGenerationOffer({
  billingRegion,
  language,
  disabled,
  onSelect,
}: CanvasPreGenerationOfferProps) {
  const { t } = useSafeTranslation();
  const [selectedOffer, setSelectedOffer] = useState<'COMPLETE' | 'PDF_ONLY' | 'FREE'>('COMPLETE');
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="space-y-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500" aria-labelledby="pre-generation-offer-title">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 id="pre-generation-offer-title" className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {t('canvas.preOfferTitle')}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          {t('canvas.preOffer.newSubtitle', 'Escolha como deseja receber o resultado. Você também pode visualizar gratuitamente antes de decidir.')}
        </p>

        {/* Subtle trust line: keeps reassurance close to the decision without competing with the offers. */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 pt-1">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check className="h-2.5 w-2.5 stroke-[3.5]" />
          </span>
          <span>{t('canvas.preOffer.guaranteeBadge', 'Pagamento único · Sem assinatura · Garantia de 7 dias')}</span>
        </div>
      </div>
      {/* Pricing Comparison Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 items-stretch">
        {/* COMPLETE CARD */}
        <button
          type="button"
          data-testid="offer-card-complete"
          onClick={() => setSelectedOffer('COMPLETE')}
          className={cn(
            "relative flex flex-col justify-between rounded-2xl p-3.5 sm:p-5 text-left border transition-all h-full cursor-pointer focus:outline-hidden",
            selectedOffer === 'COMPLETE'
              ? "border-brand ring-2 ring-brand/20 bg-brand/5 shadow-md shadow-brand/5"
              : "border-border/60 bg-surface/30 hover:border-border hover:bg-surface/50"
          )}
        >
          {/* Top selection ribbon */}
          {selectedOffer === 'COMPLETE' && (
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand text-zinc-900 font-extrabold text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
              {t('canvas.preOffer.popularTag', 'Mais Escolhido')}
            </div>
          )}

          <div className="space-y-3 w-full flex-1 flex flex-col justify-between">
            <div className="w-full">
              {/* Header row: title/subtitle on left, price on right on mobile */}
              <div className="flex flex-row sm:flex-col justify-between sm:justify-start items-start gap-3 sm:gap-4 w-full">
                <div className="space-y-1 flex-1">
                  {/* Icon + Title container */}
                  <div className="flex items-center gap-2">
                    <span className={cn("p-1.5 rounded-lg block w-fit hidden sm:block", selectedOffer === 'COMPLETE' ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground")}>
                      <Files className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      {t('canvas.preOfferComplete')}
                    </h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-normal">
                    {t('canvas.preOfferCompleteItems')}
                  </p>
                </div>

                <div className="text-right sm:text-left shrink-0">
                  <div>
                    <span className="text-lg sm:text-2xl font-extrabold text-foreground block sm:inline leading-none">
                      {formatOfferPrice('COMPLETE', billingRegion, language)}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground block leading-none mt-0.5">
                      {t('canvas.preOffer.oneTimePayment', 'Pagamento único')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <ul className={cn("space-y-1.5 sm:space-y-2 text-[11px] text-muted-foreground transition-all duration-200", selectedOffer === 'COMPLETE' ? "block" : "hidden sm:block")}>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Currículo otimizado com IA</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>PDF pronto para candidatura</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Word (DOCX) editável</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Relatório de compatibilidade com a vaga</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Recomendações de melhoria</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Download e envio por e-mail</span>
              </li>
            </ul>
          </div>
        </button>

        {/* PDF ONLY CARD */}
        <button
          type="button"
          data-testid="offer-card-pdf"
          onClick={() => setSelectedOffer('PDF_ONLY')}
          className={cn(
            "relative flex flex-col justify-between rounded-2xl p-3.5 sm:p-5 text-left border transition-all h-full cursor-pointer focus:outline-hidden",
            selectedOffer === 'PDF_ONLY'
              ? "border-brand ring-2 ring-brand/20 bg-brand/5 shadow-md shadow-brand/5"
              : "border-border/60 bg-surface/30 hover:border-border hover:bg-surface/50"
          )}
        >
          <div className="space-y-3 w-full flex-1 flex flex-col justify-between">
            <div className="w-full">
              {/* Header row: title/subtitle on left, price on right on mobile */}
              <div className="flex flex-row sm:flex-col justify-between sm:justify-start items-start gap-3 sm:gap-4 w-full">
                <div className="space-y-1 flex-1">
                  {/* Icon + Title container */}
                  <div className="flex items-center gap-2">
                    <span className={cn("p-1.5 rounded-lg block w-fit hidden sm:block", selectedOffer === 'PDF_ONLY' ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground")}>
                      <FileText className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-foreground">
                      {t('canvas.preOfferPdf')}
                    </h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-normal">
                    {t('canvas.preOfferPdfItems')}
                  </p>
                </div>

                <div className="text-right sm:text-left shrink-0">
                  <div>
                    <span className="text-lg sm:text-2xl font-extrabold text-foreground block sm:inline leading-none">
                      {formatOfferPrice('PDF_ONLY', billingRegion, language)}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground block leading-none mt-0.5">
                      {t('canvas.preOffer.oneTimePayment', 'Pagamento único')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <ul className={cn("space-y-1.5 sm:space-y-2 text-[11px] text-muted-foreground transition-all duration-200", selectedOffer === 'PDF_ONLY' ? "block" : "hidden sm:block")}>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Currículo otimizado com IA</span>
              </li>
              <li className="flex items-start gap-1.5">
                <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                <span>Sem Word (DOCX)</span>
              </li>
              <li className="flex items-start gap-1.5">
                <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                <span>Sem relatório detalhado</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Download e envio por e-mail</span>
              </li>
            </ul>
          </div>
        </button>

        {/* FREE CARD */}
        <button
          type="button"
          data-testid="offer-card-free"
          onClick={() => setSelectedOffer('FREE')}
          className={cn(
            "relative flex flex-col justify-between rounded-2xl p-3.5 sm:p-5 text-left border transition-all h-full cursor-pointer focus:outline-hidden",
            selectedOffer === 'FREE'
              ? "border-brand ring-2 ring-brand/20 bg-brand/5 shadow-md shadow-brand/5"
              : "border-border/60 bg-surface/30 hover:border-border hover:bg-surface/50"
          )}
        >
          <div className="space-y-3 w-full flex-1 flex flex-col justify-between">
            <div className="w-full">
              {/* Header row: title/subtitle on left, price on right on mobile */}
              <div className="flex flex-row sm:flex-col justify-between sm:justify-start items-start gap-3 sm:gap-4 w-full">
                <div className="space-y-1 flex-1">
                  {/* Icon + Title container */}
                  <div className="flex items-center gap-2">
                    <span className={cn("p-1.5 rounded-lg block w-fit hidden sm:block", selectedOffer === 'FREE' ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground")}>
                      <Eye className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-foreground">
                      {t('canvas.preOfferFree', 'Ver Prévia')}
                    </h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-normal">
                    {t('canvas.preOfferFreeItems')}
                  </p>
                </div>

                <div className="text-right sm:text-left shrink-0">
                  <div>
                    <span className="text-lg sm:text-2xl font-extrabold text-foreground block sm:inline leading-none">
                      {t('canvas.preOffer.priceFree', 'Grátis')}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground block leading-none mt-0.5">
                      {t('canvas.preOffer.noDownloads', 'Sem download')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <ul className={cn("space-y-1.5 sm:space-y-2 text-[11px] text-muted-foreground transition-all duration-200", selectedOffer === 'FREE' ? "block" : "hidden sm:block")}>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Prévia do currículo na tela</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>Nota de compatibilidade na tela</span>
              </li>
              <li className="flex items-start gap-1.5">
                <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                <span>Sem download de arquivos</span>
              </li>
              <li className="flex items-start gap-1.5">
                <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                <span>Sem envio dos arquivos por e-mail</span>
              </li>
            </ul>
          </div>
        </button>
      </div>

      {/* Social Proof - Product Hunt & candidate metrics */}
      <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-xs text-muted-foreground/80 pt-4">
        <div className="flex items-center gap-1.5">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M40 20c0 11.046-8.954 20-20 20S0 31.046 0 20 8.954 0 20 0s20 8.954 20 20z" fill="#DA552F"/>
            <path d="M22.667 13H17v14h4v-5h1.667C25.06 22 27 20.06 27 17.667 27 15.274 25.06 13 22.667 13zm0 5H21v-2h1.667C23.4 16 24 16.6 24 17.333c0 .734-.6 1.334-1.333 1.334z" fill="#FFF"/>
          </svg>
          <span className="font-bold text-foreground">Product Hunt</span>
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
          </div>
          <span className="font-bold text-foreground">5.0</span>
        </div>
        <div className="h-3.5 w-px bg-border/40 hidden sm:block" />
        <div className="flex items-center gap-1">
          <span className="font-bold text-foreground">{t('canvas.preOffer.resumesCount', '+1.800')}</span>
          <span>currículos gerados</span>
        </div>
      </div>

      {/* ATS Platforms Compatibility marquee */}
      <div className="space-y-2 text-center pt-2">
        <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
          {t('canvas.preOffer.platformsLabel', 'Formatação compatível com as maiores plataformas:')}
        </p>

        <div className="relative w-full overflow-hidden py-1 before:absolute before:left-0 before:top-0 before:z-10 before:h-full before:w-10 before:bg-gradient-to-r before:from-background before:to-transparent after:absolute after:right-0 after:top-0 after:z-10 after:h-full after:w-10 after:bg-gradient-to-l after:from-background after:to-transparent">
          <style>{`
            @keyframes marquee {
              0% { transform: translate3d(0, 0, 0); }
              100% { transform: translate3d(-50%, 0, 0); }
            }
            .animate-marquee-loop {
              display: flex;
              width: max-content;
              animation: marquee 25s linear infinite;
            }
          `}</style>

          <div className="animate-marquee-loop gap-6">
            {['Gupy', 'LinkedIn', 'InfoJobs', 'Catho', 'Indeed', 'Vagas.com', 'Sólides', 'Gupy', 'LinkedIn', 'InfoJobs', 'Catho', 'Indeed', 'Vagas.com', 'Sólides'].map((platform, idx) => (
              <span
                key={`${platform}-${idx}`}
                className="inline-flex items-center justify-center bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 px-3 py-1 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap"
              >
                {platform}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials Slider */}
      <div className="rounded-2xl border border-border/60 bg-surface/30 p-5 space-y-4 relative overflow-hidden">
        <div className="flex justify-between items-center">
          <div className="flex gap-0.5 text-amber-500">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-foreground italic">
          &ldquo;{String(t(`testimonials.${testimonials[activeTestimonial].id.split('-')[0]}.text`, { defaultValue: testimonials[activeTestimonial].text })).replace(/\*\*/g, '')}&rdquo;
        </p>

        <div className="flex items-center gap-3 pt-2">
          {testimonials[activeTestimonial].imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={testimonials[activeTestimonial].imageSrc}
              alt={testimonials[activeTestimonial].name}
              className="h-10 w-10 rounded-full object-cover shrink-0 ring-1 ring-border"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-foreground">
              {testimonials[activeTestimonial].initials}
            </div>
          )}
          <div>
            <h4 className="text-xs font-bold text-foreground">
              {testimonials[activeTestimonial].name}
            </h4>
            <p className="text-[10px] text-muted-foreground">
              {t(`testimonials.${testimonials[activeTestimonial].id.split('-')[0]}.context`, { defaultValue: testimonials[activeTestimonial].context })}
            </p>
          </div>
        </div>

        {/* Navigation Indicator Dots */}
        <div className="flex justify-center gap-1.5 pt-1">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveTestimonial(idx)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                activeTestimonial === idx ? "w-4 bg-brand" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
              )}
              aria-label={`Ir para depoimento ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Sticky Bottom Footer CTA Container */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/85 backdrop-blur-md border-t border-border/40 py-4 flex items-center justify-center px-4 shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.06)] dark:shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.03)]">
        {/* Soft orange reflection matching the brand accent. */}
        <div className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.24),transparent_68%)] blur-xl" />
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand/70 to-transparent" />

        <div className="w-full max-w-xs flex flex-col gap-1.5 text-center">
          <Button
            type="button"
            data-testid="offer-submit-btn"
            onClick={() => onSelect(selectedOffer)}
            disabled={disabled}
            variant="brand"
            className="min-h-[3.2rem] h-auto py-2.5 px-4 w-full rounded-xl text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-brand/0 text-zinc-900 dark:text-zinc-950 cursor-pointer whitespace-normal text-center flex items-center justify-center"
          >
            {disabled ? (
              <span className="flex items-center gap-2 justify-center">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
                {t('canvas.generating', 'Otimizando...')}
              </span>
            ) : selectedOffer === 'COMPLETE' ? (
              `DESBLOQUEAR CURRÍCULO COMPLETO · ${formatOfferPrice('COMPLETE', billingRegion, language)}`
            ) : selectedOffer === 'PDF_ONLY' ? (
              `DESBLOQUEAR SOMENTE PDF · ${formatOfferPrice('PDF_ONLY', billingRegion, language)}`
            ) : (
              t('canvas.preOffer.btnFree', 'CONTINUAR GRATUITAMENTE')
            )}
          </Button>

          <p className="text-[9px] text-muted-foreground/80 leading-normal">
            {selectedOffer === 'FREE'
              ? t('canvas.preOffer.noticeFree', 'Veja sua prévia e nota de compatibilidade gratuitamente.')
              : t('canvas.preOffer.noticePaid', billingRegion === 'US' ? 'Cartão de crédito em ambiente seguro Stripe' : 'Pix ou cartão em ambiente seguro Mercado Pago')}
          </p>
        </div>
      </div>
    </section>
  );
}
