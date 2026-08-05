'use client';

import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Download,
  FileText,
  LockKeyhole,
  Tag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatOfferPrice, getOfferPrice } from '@/lib/billing';
import type { BillingOfferCode, BillingRegion } from '@/lib/billing';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CheckoutCartStepProps {
  billingRegion: BillingRegion;
  language: string;
  selectedOfferCode: BillingOfferCode;
  isCheckoutProcessing: boolean;
  showCouponInput: boolean;
  couponCode: string;
  couponError: string | null;
  onOfferChange: (offerCode: 'COMPLETE' | 'PDF_ONLY') => void;
  onCouponCodeChange: (couponCode: string) => void;
  onShowCouponInputChange: (show: boolean) => void;
  onCouponErrorClear: () => void;
  onBackToPreview: () => void;
  onStartCheckout: () => void;
}

interface PlanCardProps {
  title: string;
  price: string;
  previousPrice?: string;
  badge?: string;
  selected: boolean;
  features: PlanFeature[];
  icon: 'pdf' | 'complete';
  onSelect?: () => void;
}

interface PlanFeature {
  label: string;
  included: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatCartAmount(value: number, region: BillingRegion, language: string): string {
  if (region === 'US') {
    return language.startsWith('es')
      ? `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(value)}`
      : `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(value)} USD`;
  }
  return new Intl.NumberFormat(language.startsWith('en') ? 'en-US' : 'pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function PlanIcon({ icon, selected }: { icon: PlanCardProps['icon']; selected: boolean }) {
  const cls = selected ? 'text-white' : 'text-muted-foreground';
  if (icon === 'complete') return <BarChart3 className={cn('h-3.5 w-3.5', cls)} />;
  return <FileText className={cn('h-3.5 w-3.5', cls)} />;
}

/**
 * Plan card with clear hierarchy: icon, title, price, features.
 */
function PlanCard({
  title,
  price,
  previousPrice,
  badge,
  selected,
  features,
  icon,
  onSelect,
}: PlanCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Selecionar pacote ${title}`}
      className={cn(
        'relative flex w-full flex-col rounded-xl border bg-surface px-2.5 py-3.5 text-center transition-all duration-150',
        'min-h-[250px] sm:min-h-[270px] sm:px-4 sm:py-5',
        selected
          ? 'border-brand bg-white shadow-md shadow-brand/10 ring-1 ring-brand/30'
          : 'border-border/60 hover:border-foreground/20 hover:bg-white hover:shadow-sm',
      )}
    >
      {/* Badge */}
      {badge && (
        <span
          className={cn(
            'absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-extrabold uppercase',
            selected
              ? 'bg-brand text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {badge}
        </span>
      )}

      {/* Icon */}
      <span
        className={cn(
          'mx-auto flex size-7 items-center justify-center rounded-md border sm:size-8',
          selected
            ? 'border-[#112640] bg-[#112640]'
            : 'border-border/60 bg-muted/20',
        )}
      >
        {selected ? (
          <Check className="h-3.5 w-3.5 text-white" />
        ) : (
          <PlanIcon icon={icon} selected={selected} />
        )}
      </span>

      {/* Title */}
      <h2 className="mt-3 text-sm font-extrabold leading-tight text-foreground sm:text-base">
        {title}
      </h2>

      {/* Price */}
      <div className="mt-2 flex flex-col items-center sm:mt-3">
        {previousPrice && (
          <span className="text-sm font-semibold text-muted-foreground/55 line-through">
            {previousPrice}
          </span>
        )}
        <strong
          className={cn(
            'font-extrabold tracking-tight text-foreground leading-none',
            'text-xl sm:text-2xl',
          )}
        >
          {price}
        </strong>
      </div>

      {/* Features */}
      <ul className="mt-4 space-y-2 text-left">
        {features.map((feature) => (
          <li
            key={feature.label}
            className={cn(
              'flex items-start gap-1.5 text-sm font-medium leading-snug',
              feature.included ? 'text-muted-foreground' : 'text-muted-foreground/45 line-through',
            )}
          >
            <Check
              className={cn(
                'mt-0.5 h-3.5 w-3.5 shrink-0',
                feature.included ? 'text-brand' : 'text-muted-foreground/30',
              )}
            />
            <span>{feature.label}</span>
          </li>
        ))}
      </ul>
    </button>
  );
}

/**
 * Delivery and payment info section below the plan cards.
 * Side-by-side on sm+, stacked on mobile.
 */
function ConversionSupport({
  billingRegion,
  isCompleteSelected,
  language,
}: {
  billingRegion: BillingRegion;
  isCompleteSelected: boolean;
  language: string;
}) {
  const deliveryItems = isCompleteSelected
    ? ['PDF final otimizado', 'DOCX editável', 'Relatório ATS completo', 'Enviado para o seu e-mail']
    : ['PDF final otimizado', 'Enviado para o seu e-mail'];

  return (
    <section
      className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2"
      aria-label="Informações de entrega e pagamento"
    >
      {/* Delivery card */}
      <div className="rounded-xl border border-border/60 bg-surface/80 p-3.5 sm:p-4">
        <div className="flex items-center gap-2">
          <Download className="h-3.5 w-3.5 text-brand sm:h-4 sm:w-4" />
          <h2 className="text-sm font-extrabold text-foreground">
            Depois do pagamento
          </h2>
        </div>
        <ul className="mt-2.5 space-y-1.5 sm:mt-3 sm:space-y-2">
          {deliveryItems.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-sm font-medium leading-relaxed text-muted-foreground"
            >
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Payment card */}
      <div className="rounded-xl border border-border/60 bg-surface/80 p-3.5 sm:p-4">
        <h2 className="text-sm font-extrabold text-foreground">
          Pagamento seguro
        </h2>
        <div className="mt-3 flex flex-col items-start gap-2 text-sm font-medium leading-relaxed text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <span>Pagamento seguro via</span>
            {billingRegion === 'US' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/Powered by Stripe/Powered by Stripe - blurple.svg"
                alt="Stripe"
                className="h-5 w-auto object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/mercado-pago/SVGs/MP_RGB_HANDSHAKE_color_horizontal.svg"
                alt="Mercado Pago"
                className="h-8 w-auto object-contain opacity-95"
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            {billingRegion === 'US' ? (
              <>
                <span>Cartão de crédito</span>
                <span className="opacity-60">·</span>
                <span className="italic">pagamento único</span>
              </>
            ) : (
              <>
                <span className="text-[#00B1EA] leading-none text-[9px]">●</span>
                <span>Pix</span>
                <span className="opacity-60">·</span>
                <span>Cartão de Crédito</span>
                <span className="opacity-60">·</span>
                <span className="italic">pagamento único</span>
              </>
            )}
          </div>
          <p>
            {isCompleteSelected
              ? `Você recebe ${formatOfferPrice('COMPLETE', billingRegion, language)} em arquivos e análise após a aprovação.`
              : `Você recebe o PDF por ${formatOfferPrice('PDF_ONLY', billingRegion, language)} após a aprovação.`}
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function CheckoutCartStep({
  billingRegion,
  language,
  selectedOfferCode,
  isCheckoutProcessing,
  showCouponInput,
  couponCode,
  couponError,
  onOfferChange,
  onCouponCodeChange,
  onShowCouponInputChange,
  onCouponErrorClear,
  onBackToPreview,
  onStartCheckout,
}: CheckoutCartStepProps) {
  const isCompleteSelected = selectedOfferCode === 'COMPLETE';
  const isPdfOnly = selectedOfferCode === 'PDF_ONLY';

  const pdfPrice = getOfferPrice('PDF_ONLY', billingRegion);
  const completePrice = getOfferPrice('COMPLETE', billingRegion);
  const upgradeValue = Math.max(0, completePrice - pdfPrice);

  const pdfPriceLabel = formatOfferPrice('PDF_ONLY', billingRegion, language);
  const completePriceLabel = billingRegion === 'BR'
    ? formatCartAmount(completePrice, billingRegion, language).replace(',00', '')
    : formatOfferPrice('COMPLETE', billingRegion, language);
  const selectedCtaLabel = isCompleteSelected
    ? `Desbloquear pacote completo por ${completePriceLabel}`
    : `Baixar meu PDF otimizado por ${pdfPriceLabel}`;

  // All features in a unified list — "not included" items get muted styling
  const pdfFeatures: PlanFeature[] = [
    { label: 'PDF final', included: true },
    { label: 'Pronto para enviar', included: true },
    { label: 'DOCX editável', included: false },
    { label: 'Relatório ATS', included: false },
  ];

  const completeFeatures: PlanFeature[] = [
    { label: 'Tudo do PDF', included: true },
    { label: 'DOCX editável', included: true },
    { label: 'Relatório completo de compatibilidade', included: true },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col pb-40">
      {/* Back button */}
      <button
        type="button"
        onClick={onBackToPreview}
        className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border/60 bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-soft transition-colors hover:bg-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      {/* Header */}
      <div className="mt-6 space-y-2 text-center sm:mt-7 sm:space-y-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Escolha sua versão final
        </h1>
        <p className="mx-auto max-w-md text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          Pague uma vez, sem assinatura. Você pode baixar a versão simples ou
          levar o pacote completo para revisar esta candidatura.
        </p>
        <p className="inline-flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground">
          <LockKeyhole className="h-4 w-4 text-success" />
          Pagamento seguro e entrega por e-mail
        </p>
      </div>

      {/* Plan cards */}
      <section
        className="mt-7 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2"
        aria-label="Pacotes disponíveis"
      >
        <PlanCard
          title="PDF"
          price={formatOfferPrice('PDF_ONLY', billingRegion, language)}
          selected={isPdfOnly}
          features={pdfFeatures}
          icon="pdf"
          onSelect={() => onOfferChange('PDF_ONLY')}
        />
        <PlanCard
          title="Completo"
          price={formatOfferPrice('COMPLETE', billingRegion, language)}
          previousPrice={formatCartAmount(completePrice * 2, billingRegion, language)}
          badge="Melhor valor"
          selected={isCompleteSelected}
          features={completeFeatures}
          icon="complete"
          onSelect={() => onOfferChange('COMPLETE')}
        />
      </section>

      {/* Upsell / coupon row */}
      <div className="mt-5 space-y-2.5 text-center sm:mt-6 sm:space-y-3">
        {/* Upsell nudge — only shown when PDF_ONLY is selected */}
        {isPdfOnly && (
          <button
            type="button"
            onClick={() => onOfferChange('COMPLETE')}
            className="text-sm font-bold leading-relaxed text-brand transition-colors hover:text-brand/80 sm:text-base"
          >
            Complete seu pacote por apenas +{formatCartAmount(upgradeValue, billingRegion, language)}
          </button>
        )}

        {/* Value reinforcement — shown when COMPLETE is selected */}
        {isCompleteSelected && (
          <p className="text-sm font-semibold leading-relaxed text-foreground sm:text-base">
            Tudo do PDF + DOCX editável + relatório completo de compatibilidade.
          </p>
        )}

        {/*
          Coupon entry — hidden when PDF_ONLY is selected.
          A R$ 9,90 ticket makes coupon a rare edge-case that adds visual noise;
          if a coupon is needed for PDF_ONLY the admin can use ADMIN_FREE_COUPON.
        */}
        {isCompleteSelected && (
          <>
            {!showCouponInput ? (
              <button
                type="button"
                onClick={() => onShowCouponInputChange(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Inserir código de cupom"
              >
                <Tag className="h-3 w-3" />
                Tenho cupom
              </button>
            ) : (
              <div className="mx-auto max-w-xs space-y-2">
                <Input
                  value={couponCode}
                  onChange={(event) => {
                    onCouponCodeChange(event.target.value.toUpperCase());
                    onCouponErrorClear();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') onStartCheckout();
                  }}
                  placeholder="CUPOM"
                  autoFocus
                  className="h-10 text-center text-sm font-bold uppercase tracking-wider"
                  aria-label="Código de cupom"
                />
                {couponError && (
                  <p
                    role="alert"
                    className="text-center text-sm font-semibold text-destructive"
                  >
                    {couponError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onShowCouponInputChange(false)}
                  className="text-sm text-muted-foreground/60 transition-colors hover:text-muted-foreground"
                >
                  Remover cupom
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delivery + payment info */}
      <ConversionSupport
        billingRegion={billingRegion}
        isCompleteSelected={isCompleteSelected}
        language={language}
      />

      {/* Sticky CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex w-full max-w-md flex-col gap-1.5">
          <Button
            id="checkout-btn"
            variant="brand"
            size="lg"
            onClick={onStartCheckout}
            disabled={isCheckoutProcessing}
            className="h-12 w-full text-base font-extrabold shadow-md shadow-brand/20"
          >
            {isCheckoutProcessing
              ? 'Preparando pagamento...'
              : selectedCtaLabel}
            {!isCheckoutProcessing && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>

          {/* Sub-label: what they get + price */}
          <p className="text-center text-sm font-medium text-muted-foreground">
            {isCompleteSelected
              ? 'PDF + DOCX + relatório ATS'
              : 'PDF final otimizado'}{' '}
            ·{' '}
            {isCompleteSelected
              ? formatOfferPrice('COMPLETE', billingRegion, language)
              : formatOfferPrice('PDF_ONLY', billingRegion, language)}
          </p>
        </div>
      </div>
    </div>
  );
}
