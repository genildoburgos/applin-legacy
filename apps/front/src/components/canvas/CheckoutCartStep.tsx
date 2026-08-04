'use client';

import { ArrowLeft, ArrowRight, BarChart3, Check, FileText, LockKeyhole, Mail, UserRound } from 'lucide-react';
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

interface PackageOptionProps {
  selected: boolean;
  recommended?: boolean;
  title: string;
  description: string;
  price: string;
  deliverables: string[];
  icon: 'complete' | 'pdf';
  onSelect: () => void;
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

function PackageOption({
  selected,
  recommended,
  title,
  description,
  price,
  deliverables,
  icon,
  onSelect,
}: PackageOptionProps) {
  const Icon = icon === 'complete' ? BarChart3 : FileText;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'w-full rounded-lg border bg-surface p-4 text-left transition-colors',
        selected ? 'border-brand bg-white shadow-soft' : 'border-border/70 hover:border-foreground/25 hover:bg-white',
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
        <span
          className={cn(
            'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border',
            selected ? 'border-[#112640] bg-[#112640] text-white' : 'border-border bg-white text-transparent',
          )}
          aria-hidden="true"
        >
          <Check className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md border border-border/70 bg-muted/25 text-muted-foreground">
              <Icon className="h-4 w-4" />
            </span>
            <h2 className="text-base font-extrabold leading-tight text-foreground">{title}</h2>
            {recommended && (
              <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-brand">
                recomendado
              </span>
            )}
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {deliverables.map((deliverable) => (
              <span
                key={deliverable}
                className="rounded-full border border-border/70 bg-white px-2 py-1 text-[11px] font-semibold text-muted-foreground"
              >
                {deliverable}
              </span>
            ))}
          </div>
        </div>
        <strong className="shrink-0 text-base font-extrabold text-foreground">{price}</strong>
      </div>
    </button>
  );
}

function FutureExtra({ icon, title }: { icon: 'letter' | 'interview'; title: string }) {
  const Icon = icon === 'letter' ? Mail : UserRound;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-surface/60 px-3 py-2.5 opacity-70">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/20 text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 truncate text-sm font-bold text-muted-foreground">{title}</span>
      </div>
      <span className="shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        em breve
      </span>
    </div>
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
  const total = isCompleteSelected ? completePrice : pdfPrice;
  const compactPrice = formatCartAmount(completePrice, billingRegion, language);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 lg:gap-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <main className="space-y-4">
          <button
            type="button"
            onClick={onBackToPreview}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para a prévia
          </button>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Escolha sua versão final
            </h1>
            <p className="text-sm font-medium leading-relaxed text-muted-foreground">
              O pacote completo já vem com os arquivos e a análise para esta candidatura.
            </p>
          </div>

          <section className="space-y-3" aria-label="Pacotes disponíveis">
            <PackageOption
              selected={isCompleteSelected}
              recommended
              title="Completo para candidatura"
              description="PDF final, DOCX editável e relatório ATS completo para revisar a candidatura com mais segurança."
              price={formatOfferPrice('COMPLETE', billingRegion, language)}
              deliverables={['PDF final', 'DOCX editável', 'Relatório ATS']}
              icon="complete"
              onSelect={() => onOfferChange('COMPLETE')}
            />
            <PackageOption
              selected={!isCompleteSelected}
              title="PDF simples"
              description="Somente o currículo final otimizado em PDF, pronto para baixar e enviar."
              price={formatOfferPrice('PDF_ONLY', billingRegion, language)}
              deliverables={['PDF final']}
              icon="pdf"
              onSelect={() => onOfferChange('PDF_ONLY')}
            />
          </section>

          <section className="space-y-2" aria-label="Extras futuros">
            <p className="text-xs font-bold uppercase text-muted-foreground/80">Extras em breve</p>
            <FutureExtra icon="letter" title="Carta de apresentação" />
            <FutureExtra icon="interview" title="Roteiro para entrevista" />
          </section>
        </main>

        <aside className="lg:sticky lg:top-20">
          <div className="rounded-lg border border-border/80 bg-surface p-4 shadow-soft">
            <h2 className="text-base font-extrabold text-foreground">Resumo do pedido</h2>
            <div className="mt-3 space-y-2.5 border-t border-border/70 pt-3">
              {isCompleteSelected ? (
                <>
                  <div className="flex items-start justify-between gap-3 text-xs">
                    <span>
                      <strong className="block text-foreground">Pacote completo</strong>
                      <span className="text-muted-foreground">PDF + DOCX + relatório ATS</span>
                    </span>
                    <strong>{compactPrice}</strong>
                  </div>
                  <p className="rounded-md bg-brand/10 px-3 py-2 text-xs font-semibold leading-relaxed text-foreground">
                    Melhor custo-benefício para revisar e enviar esta candidatura.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span>PDF simples</span>
                    <strong>{formatOfferPrice('PDF_ONLY', billingRegion, language)}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOfferChange('COMPLETE')}
                    className="text-left text-xs font-semibold leading-relaxed text-brand transition-colors hover:text-brand/80"
                  >
                    Adicionar DOCX editável + relatório ATS por {formatCartAmount(Math.max(0, completePrice - pdfPrice), billingRegion, language)}
                  </button>
                </>
              )}
            </div>

            {!showCouponInput ? (
              <button
                type="button"
                onClick={() => onShowCouponInputChange(true)}
                className="mt-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Tenho cupom
              </button>
            ) : (
              <div className="mt-4">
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

            <div className="mt-4 flex items-end justify-between border-t border-border/70 pt-4">
              <span className="text-base font-extrabold text-foreground">Total</span>
              <strong className="text-3xl font-extrabold tracking-tight text-foreground">
                {formatCartAmount(total, billingRegion, language)}
              </strong>
            </div>

            <Button
              id="checkout-btn"
              variant="brand"
              size="lg"
              onClick={onStartCheckout}
              disabled={isCheckoutProcessing}
              className="mt-4 h-12 w-full text-base font-extrabold shadow-md shadow-brand/20"
            >
              {isCheckoutProcessing ? 'Preparando pagamento...' : 'Ir para pagamento'}
              {!isCheckoutProcessing && <ArrowRight className="ml-2 h-5 w-5" />}
            </Button>

            <p className="mt-3 flex items-center justify-center gap-2 text-[11px] font-medium text-muted-foreground">
              <LockKeyhole className="h-3.5 w-3.5" />
              Pagamento seguro, único e sem assinatura.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
