'use client';

import { FileText, Files, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatOfferPrice, type BillingOfferCode, type BillingRegion } from '@/lib/billing';
import { useTranslation } from 'react-i18next';

interface CanvasPreGenerationOfferProps {
  billingRegion: BillingRegion;
  language: string;
  disabled: boolean;
  onSelect: (offerCode: 'FREE' | Extract<BillingOfferCode, 'PDF_ONLY' | 'COMPLETE'>) => void;
  onBack: () => void;
}

export function CanvasPreGenerationOffer({
  billingRegion,
  language,
  disabled,
  onSelect,
  onBack,
}: CanvasPreGenerationOfferProps) {
  const { t } = useTranslation();
  return (
    <section className="space-y-4" aria-labelledby="pre-generation-offer-title">
      <div>
        <h2 id="pre-generation-offer-title" className="text-xl font-bold text-foreground">
          {t('canvas.preOfferTitle')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('canvas.preOfferSubtitle')}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" variant="outline" disabled={disabled} onClick={() => onSelect('COMPLETE')} className="h-auto min-h-32 items-start justify-start whitespace-normal p-4 text-left">
          <Files className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <span><strong className="block">{t('canvas.preOfferComplete')}</strong><span className="mt-1 block text-xs font-normal text-muted-foreground">{t('canvas.preOfferCompleteItems')}</span><span className="mt-2 block text-sm">{formatOfferPrice('COMPLETE', billingRegion, language)}</span></span>
        </Button>
        <Button type="button" variant="outline" disabled={disabled} onClick={() => onSelect('PDF_ONLY')} className="h-auto min-h-32 items-start justify-start whitespace-normal p-4 text-left">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <span><strong className="block">{t('canvas.preOfferPdf')}</strong><span className="mt-1 block text-xs font-normal text-muted-foreground">{t('canvas.preOfferPdfItems')}</span><span className="mt-2 block text-sm">{formatOfferPrice('PDF_ONLY', billingRegion, language)}</span></span>
        </Button>
      </div>

      <Button type="button" variant="ghost" disabled={disabled} onClick={() => onSelect('FREE')} className="h-auto min-h-14 w-full whitespace-normal border border-border/60 px-4 py-3">
        <Eye className="h-5 w-5" />
        <span><strong className="block">{t('canvas.preOfferFree')}</strong><span className="block text-xs font-normal text-muted-foreground">{t('canvas.preOfferFreeItems')}</span></span>
      </Button>
      <Button type="button" variant="ghost" disabled={disabled} onClick={onBack} className="w-full">
        {t('canvas.preOfferBack')}
      </Button>
    </section>
  );
}
