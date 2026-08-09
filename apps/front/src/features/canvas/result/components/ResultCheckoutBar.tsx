import { AlertCircle, ArrowDown, FileText, Loader2, Ticket, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDynamicCurrency, formatOfferPrice, type BillingOfferCode } from '@/lib/billing';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResultCheckoutBarProps {
  billingRegion: 'BR' | 'US';
  couponCode: string;
  couponError: string | null;
  highlightCTA?: boolean;
  isCheckoutProcessing: boolean;
  language: string;
  secondary?: boolean;
  showCouponInput?: boolean;
  t: ResultTranslate;
  onChangeCoupon: (coupon: string) => void;
  onCloseCoupon: () => void;
  onPrimaryClick: () => void;
  onSecondaryAction?: () => void;
  onShowCouponInput: () => void;
  onViewAnalysis?: () => void;
  onViewResume?: () => void;
  offerCode: Extract<BillingOfferCode, 'COMPLETE' | 'PDF_ONLY'>;
  onOfferChange: (offerCode: Extract<BillingOfferCode, 'COMPLETE' | 'PDF_ONLY'>) => void;
}

export function ResultCheckoutBar({
  billingRegion,
  couponCode,
  couponError,
  highlightCTA = false,
  isCheckoutProcessing,
  language,
  secondary = false,
  showCouponInput = false,
  t,
  onChangeCoupon,
  onCloseCoupon,
  onPrimaryClick,
  onSecondaryAction,
  onShowCouponInput,
  onViewAnalysis,
  onViewResume,
  offerCode,
  onOfferChange,
}: ResultCheckoutBarProps) {
  if (secondary) {
    return (
      <Button
        variant="brand"
        size="lg"
        className="w-full h-12 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40"
        onClick={onSecondaryAction}
        disabled={isCheckoutProcessing}
      >
        {isCheckoutProcessing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <FileText size={16} className="mr-2 shrink-0" />
        )}
        {isCheckoutProcessing ? (
          t('canvas.preparingPayment')
        ) : (
          <span suppressHydrationWarning>
            {t('canvas.resultSecondaryCtaBtn')} {formatDynamicCurrency(billingRegion, language)}
          </span>
        )}
      </Button>
    );
  }

  return (
    <>
      <div className="mb-3 grid grid-cols-2 gap-2">
        {(['COMPLETE', 'PDF_ONLY'] as const).map((code) => {
          const complete = code === 'COMPLETE';
          return (
            <button
              key={code}
              type="button"
              data-canvas-interaction
              onClick={() => onOfferChange(code)}
              className={`rounded-xl border p-3 text-left transition-colors ${offerCode === code ? 'border-brand bg-brand/10' : 'border-border/60 bg-surface/30 hover:border-brand/40'}`}
            >
              <span className="block text-xs font-bold text-foreground">{complete ? 'Completo' : 'PDF'}</span>
              <span className="mt-1 block text-[10px] leading-relaxed text-muted-foreground">{complete ? 'PDF + DOCX + relatório ATS' : 'Currículo pronto para baixar'}</span>
              <span className="mt-1 block text-xs font-extrabold text-brand">{formatOfferPrice(code, billingRegion, language)}</span>
            </button>
          );
        })}
      </div>
      <Button
        variant="brand"
        size="lg"
        className={`w-full min-h-[4rem] h-auto py-2.5 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01] ${highlightCTA ? 'scale-[1.03] shadow-brand/50 ring-2 ring-brand ring-offset-2 ring-offset-background' : ''}`}
        onClick={onPrimaryClick}
        disabled={isCheckoutProcessing}
        id="checkout-btn"
      >
        {isCheckoutProcessing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : null}
        {isCheckoutProcessing ? (
          t('canvas.preparingPayment')
        ) : (
          <span className="flex min-w-0 flex-col items-center justify-center gap-0.5 leading-tight">
            <span className="inline-flex items-center justify-center gap-1.5">
              <FileText size={15} className="shrink-0" />
              <span>{offerCode === 'PDF_ONLY' ? 'Baixar meu currículo em PDF' : t('canvas.unlockCompleteResume')}</span>
            </span>
            <span className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0 text-center text-[11px] font-medium opacity-95">
              <span>{t('canvas.unlockCompleteResumeItems')}</span>
              <span className="opacity-70">·</span>
              <span className="font-normal opacity-75">{t('canvas.promoFrom')}</span>
              <span className="text-[10px] font-normal opacity-55 line-through">{formatDynamicCurrency(billingRegion, language, 2)}</span>
              <span className="font-normal opacity-75">{t('canvas.promoTo')}</span>
              <span className="font-extrabold">{formatDynamicCurrency(billingRegion, language)}</span>
            </span>
          </span>
        )}
      </Button>

      <div className="grid grid-cols-2 gap-3 mt-2">
        <Button
          type="button"
          variant="outline"
          className="h-12 w-full gap-1.5 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
          onClick={onViewResume}
        >
          <span>{t('canvas.viewResume')}</span>
          <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="outline"
          className="h-12 w-full gap-1.5 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
          onClick={onViewAnalysis}
        >
          <span>{t('canvas.viewAnalysis')}</span>
          <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Button>
      </div>

      <div className="mt-2 mb-0.5 text-center text-[10px] font-medium text-muted-foreground/70 leading-normal">
        <span>{t('canvas.checkoutFooterHelper')}</span>
      </div>

      {!showCouponInput ? (
        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={onShowCouponInput}
            className="text-[10px] font-medium text-muted-foreground/70 hover:text-foreground transition-colors"
          >
            {t('canvas.hasCoupon')}
          </button>
        </div>
      ) : (
        <div className="pt-2 animate-in fade-in zoom-in-95 duration-200">
          <div className="relative group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Ticket size={13} className="text-muted-foreground/40 group-focus-within:text-brand transition-colors" />
            </div>
            <Input
              id="coupon-code-input"
              type="text"
              placeholder={t('canvas.couponPlaceholder')}
              value={couponCode}
              className="h-9 pl-8 pr-8 text-[10px] font-medium text-center uppercase tracking-wider bg-surface/50 border-border/40 hover:border-border/80 focus-visible:ring-1 focus-visible:ring-brand/30 focus-visible:border-brand/50 transition-all rounded-lg placeholder:text-muted-foreground/30 shadow-sm"
              onChange={(event) => onChangeCoupon(event.target.value.toUpperCase())}
              onKeyDown={(event) => {
                if (event.key === 'Enter') onPrimaryClick();
              }}
              autoFocus
            />
            <button
              type="button"
              onClick={onCloseCoupon}
              className="absolute inset-y-0 right-1 flex items-center justify-center w-7 text-muted-foreground/40 hover:text-foreground transition-colors"
              aria-label="Cancelar cupom"
            >
              <X size={12} />
            </button>
          </div>
          {couponError && (
            <p className="mt-1 text-[10px] text-destructive flex items-center justify-center gap-1">
              <AlertCircle size={10} className="shrink-0" />
              {couponError}
            </p>
          )}
        </div>
      )}
    </>
  );
}
