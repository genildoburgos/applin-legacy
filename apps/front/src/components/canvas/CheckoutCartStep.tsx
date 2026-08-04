'use client';

import { ArrowLeft, ArrowRight, BarChart3, Check, Download, FileText, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatOfferPrice, getOfferPrice } from '@/lib/billing';
import type { BillingOfferCode, BillingRegion } from '@/lib/billing';

interface CheckoutCartStepProps {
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
  disabled?: boolean;
  features: string[];
  icon: 'pdf' | 'complete' | 'future';
  onSelect?: () => void;
}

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

function PlanIcon({ icon }: { icon: PlanCardProps['icon'] }) {
  if (icon === 'complete') return <BarChart3 className="h-3.5 w-3.5" />;
  if (icon === 'future') return <Mail className="h-3.5 w-3.5" />;
  return <FileText className="h-3.5 w-3.5" />;
}

function PlanCard({
  title,
  price,
  previousPrice,
  badge,
  selected,
  disabled,
  features,
  icon,
  onSelect,
}: PlanCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={disabled ? `Pacote ${title} em breve` : `Selecionar pacote ${title}`}
      className={cn(
        'relative flex min-h-[222px] w-full flex-col rounded-lg border bg-surface px-3 py-4 text-center transition-colors',
        selected ? 'border-brand bg-white shadow-soft' : 'border-border/70 hover:border-foreground/25 hover:bg-white',
        disabled && 'cursor-not-allowed opacity-60 hover:border-border/70 hover:bg-surface',
      )}
    >
      {badge && (
        <span
          className={cn(
            'absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide',
            selected ? 'bg-brand text-primary-foreground' : 'bg-muted text-muted-foreground',
          )}
        >
          {badge}
        </span>
      )}

      <span
        className={cn(
          'mx-auto flex size-8 items-center justify-center rounded-md border',
          selected ? 'border-[#112640] bg-[#112640] text-white' : 'border-border/70 bg-muted/20 text-muted-foreground',
        )}
      >
        {selected ? <Check className="h-4 w-4" /> : <PlanIcon icon={icon} />}
      </span>

      <h2 className="mt-3 text-sm font-extrabold leading-tight text-foreground">{title}</h2>
      <div className="mt-3 flex items-end justify-center gap-1">
        {previousPrice && (
          <span className="mb-1 text-xs font-semibold text-muted-foreground/60 line-through">
            {previousPrice}
          </span>
        )}
        <strong className="text-2xl font-extrabold tracking-tight text-foreground">{price}</strong>
      </div>

      <ul className="mt-4 space-y-2 text-left">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-1.5 text-[11px] font-medium leading-snug text-muted-foreground">
            <Check className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </button>
  );
}

function ConversionSupport({
  billingRegion,
  isCompleteSelected,
}: {
  billingRegion: BillingRegion;
  isCompleteSelected: boolean;
}) {
  const deliveryItems = isCompleteSelected
    ? ['PDF final otimizado', 'DOCX editável', 'Relatório ATS completo']
    : ['PDF final otimizado'];

  return (
    <section className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Informações de entrega e pagamento">
      <div className="rounded-lg border border-border/70 bg-surface/80 p-4">
        <div className="flex items-center gap-2">
          <Download className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-extrabold text-foreground">Depois do pagamento</h2>
        </div>
        <ul className="mt-3 space-y-2">
          {deliveryItems.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs font-medium leading-relaxed text-muted-foreground">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <span>{item}</span>
            </li>
          ))}
          <li className="flex items-start gap-2 text-xs font-medium leading-relaxed text-muted-foreground">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            <span>Entrega enviada para o seu e-mail</span>
          </li>
        </ul>
      </div>

      <div className="rounded-lg border border-border/70 bg-surface/80 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-success" />
          <h2 className="text-sm font-extrabold text-foreground">Pagamento e acesso</h2>
        </div>
        <div className="mt-3 space-y-2 text-xs font-medium leading-relaxed text-muted-foreground">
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
                className="h-7 w-auto object-contain"
              />
            )}
          </div>
          <p>
            {billingRegion === 'US' ? 'Cartão internacional aceito.' : 'Pix e cartão de crédito disponíveis.'}
          </p>
          <p>Links privados de download válidos por 7 dias.</p>
        </div>
      </div>
    </section>
  );
}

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
  const pdfPrice = getOfferPrice('PDF_ONLY', billingRegion);
  const completePrice = getOfferPrice('COMPLETE', billingRegion);
  const upgradeValue = Math.max(0, completePrice - pdfPrice);
  const selectedLabel = isCompleteSelected ? 'Completo' : 'PDF simples';

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col pb-32">
      <button
        type="button"
        onClick={onBackToPreview}
        className="inline-flex w-fit items-center gap-2 rounded-lg border border-border/70 bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-soft transition-colors hover:bg-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      <div className="mt-7 space-y-3 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Escolha sua versão final
        </h1>
        <p className="mx-auto max-w-lg text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          Pague uma vez, sem assinatura. Você pode baixar a versão simples ou levar o pacote completo para revisar esta candidatura.
        </p>
        <p className="inline-flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground">
          <LockKeyhole className="h-4 w-4 text-success" />
          Pagamento seguro e entrega por e-mail
        </p>
      </div>

      <section className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-4" aria-label="Pacotes disponíveis">
        <PlanCard
          title="PDF"
          price={formatOfferPrice('PDF_ONLY', billingRegion, language)}
          selected={!isCompleteSelected}
          features={['PDF final', 'Pronto para enviar', 'Sem relatório']}
          icon="pdf"
          onSelect={() => onOfferChange('PDF_ONLY')}
        />
        <PlanCard
          title="Completo"
          price={formatOfferPrice('COMPLETE', billingRegion, language)}
          previousPrice={formatCartAmount(pdfPrice * 2, billingRegion, language)}
          badge="recomendado"
          selected={isCompleteSelected}
          features={['PDF final', 'DOCX editável', 'Relatório ATS']}
          icon="complete"
          onSelect={() => onOfferChange('COMPLETE')}
        />
        <PlanCard
          title="Pro"
          price="em breve"
          badge="futuro"
          selected={false}
          disabled
          features={['Carta', 'Roteiro', 'Preparação']}
          icon="future"
        />
      </section>

      <div className="mt-6 space-y-3 text-center">
        {isCompleteSelected ? (
          <p className="text-sm font-semibold leading-relaxed text-foreground">
            Melhor custo-benefício: DOCX editável + relatório ATS por mais {formatCartAmount(upgradeValue, billingRegion, language)}.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => onOfferChange('COMPLETE')}
            className="text-sm font-bold leading-relaxed text-brand transition-colors hover:text-brand/80"
          >
            Adicionar DOCX editável + relatório ATS por {formatCartAmount(upgradeValue, billingRegion, language)}
          </button>
        )}

        {!showCouponInput ? (
          <button
            type="button"
            onClick={() => onShowCouponInputChange(true)}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Tenho cupom
          </button>
        ) : (
          <div className="mx-auto max-w-xs">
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
              className="h-10 text-center text-xs font-bold uppercase tracking-wider"
            />
            {couponError && (
              <p className="mt-2 text-center text-xs font-semibold text-destructive">
                {couponError}
              </p>
            )}
          </div>
        )}
      </div>

      <ConversionSupport billingRegion={billingRegion} isCompleteSelected={isCompleteSelected} />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2">
          <Button
            id="checkout-btn"
            variant="brand"
            size="lg"
            onClick={onStartCheckout}
            disabled={isCheckoutProcessing}
            className="h-12 w-full text-base font-extrabold shadow-md shadow-brand/20"
          >
            {isCheckoutProcessing ? `Preparando ${selectedLabel}...` : `Continuar com ${selectedLabel}`}
            {!isCheckoutProcessing && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
          <p className="text-center text-[11px] font-medium text-muted-foreground">
            {isCompleteSelected ? 'PDF + DOCX + relatório ATS' : 'PDF final otimizado'} · {isCompleteSelected ? formatOfferPrice('COMPLETE', billingRegion, language) : formatOfferPrice('PDF_ONLY', billingRegion, language)}
          </p>
        </div>
      </div>
    </div>
  );
}
