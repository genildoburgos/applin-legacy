import { AlertCircle, FileText, Loader2, Ticket, X } from 'lucide-react';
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
    <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(250px,300px)] md:items-center md:gap-4">
      <div className="min-w-0">
        <div className="grid grid-cols-2 gap-2">
        {(['COMPLETE', 'PDF_ONLY'] as const).map((code) => {
          const complete = code === 'COMPLETE';
          return (
            <button
              key={code}
              type="button"
              data-canvas-interaction
              onClick={() => onOfferChange(code)}
              className={`min-h-[4.25rem] rounded-lg border px-3 py-2 text-left transition-colors ${offerCode === code ? 'border-brand bg-brand/10' : 'border-border/60 bg-surface/30 hover:border-brand/40'}`}
            >
              <span className="block text-xs font-bold text-foreground">{complete ? 'Completo' : 'PDF'}</span>
              <span className="mt-0.5 block truncate text-[10px] leading-relaxed text-muted-foreground">{complete ? 'PDF + DOCX + relatório ATS' : 'Currículo pronto para baixar'}</span>
              <span className="mt-0.5 block text-xs font-extrabold text-brand">{formatOfferPrice(code, billingRegion, language)}</span>
            </button>
          );
        })}
      </div>

      </div>

      <div className="min-w-0">
        <Button
          variant="brand"
          size="lg"
          className={`h-14 w-full px-3 text-sm font-bold shadow-lg shadow-brand/25 transition-all duration-300 hover:scale-[1.01] hover:shadow-brand/40 ${highlightCTA ? 'scale-[1.03] shadow-brand/50 ring-2 ring-brand ring-offset-2 ring-offset-background' : ''}`}
          onClick={onPrimaryClick}
          disabled={isCheckoutProcessing}
          id="checkout-btn"
        >
          {isCheckoutProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileText size={15} className="mr-2 shrink-0" />
          )}
          <span className="flex min-w-0 flex-col items-center justify-center gap-0.5 leading-tight">
            <span className="truncate">
              {isCheckoutProcessing
                ? t('canvas.preparingPayment')
                : offerCode === 'PDF_ONLY'
                  ? 'Baixar meu currículo em PDF'
                  : t('canvas.unlockCompleteResume')}
            </span>
            {!isCheckoutProcessing && (
              <span className="text-[11px] font-medium opacity-90">
                {offerCode === 'PDF_ONLY' ? 'PDF' : t('canvas.unlockCompleteResumeItems')} · {formatOfferPrice(offerCode, billingRegion, language)}
              </span>
            )}
          </span>
        </Button>

        <div className="mt-1 text-center text-[10px] font-medium leading-normal text-muted-foreground/70">
          <span>{t('canvas.checkoutFooterHelper')}</span>
        </div>

        {!showCouponInput ? (
          <div className="mt-0.5 text-center">
            <button
              type="button"
              onClick={onShowCouponInput}
              className="text-[10px] font-medium text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              {t('canvas.hasCoupon')}
            </button>
          </div>
        ) : (
          <div className="mt-1.5 animate-in zoom-in-95 fade-in duration-200">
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
      </div>
    </div>
  );
}
