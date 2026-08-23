'use client';

import { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  Download,
  FileText,
  ArrowLeft,
  ArrowRight,
  Mail,
  RefreshCw,
  Target,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import { useSupportChannel } from '@/hooks/useSupportChannel';
import type { ResumeAnalysis } from '@/types';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { invalidCheckoutAction, isInvalidCheckoutStatus } from './order-status';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import type { ResumeAccess } from '@/lib/resumeAccess';

const PENDING_ORDER_KEY = 'applin_pending_order_id';
const CANVAS_STATE_KEY = 'applin_canvas_resume_state';

type OrderAnalysis = Pick<
  ResumeAnalysis,
  'alignmentScore' | 'strengths' | 'attentionPoints' | 'improvements' | 'recommendations'
>;

const COMPLETE_ORDER_ACCESS: ResumeAccess = {
  offerCode: 'COMPLETE',
  canDownloadPdf: true,
  canEditBasic: true,
  canEditFull: true,
  canChangeTemplate: true,
  canDownloadDocx: true,
  canViewFullReport: true,
};

// ─── Barra de score ATS — padrão canvas ───────────────────────────────────
function AtsScoreBar({ score }: { score: number }) {
  const [animated, setAnimated] = useState(false);
  const { t } = useSafeTranslation();

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const label =
    score >= 75 ? t('order.highCompatibility') :
    score >= 50 ? t('order.goodAdherence') :
    t('order.moderateAdherence');

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-foreground">{score}%</span>
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-700"
          style={{ width: animated ? `${score}%` : '0%' }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {t('order.scoreDescription')}
      </p>
    </div>
  );
}

// ─── Seção colapsável do relatório — padrão canvas ────────────────────────
function ReportSection({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 shadow-soft overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-surface-hover/50 transition-colors"
        type="button"
      >
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-base font-medium tracking-tight text-foreground">{title}</h3>
        </div>
        <svg
          className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
        >
          <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-border/30">
          <div className="pt-3">{children}</div>
        </div>
      )}
    </div>
  );
}

// ─── Painel de relatório ATS — padrão canvas ──────────────────────────────
function AtsReportPanel({ analysis }: { analysis: OrderAnalysis }) {
  const { t } = useSafeTranslation();

  return (
    <div className="space-y-3">
      {/* Compatibilidade com a vaga */}
      <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
        <div className="flex items-center gap-2 mb-2">
          <Target size={16} className="text-brand" />
          <h3 className="text-base font-medium tracking-tight text-foreground">{t('order.jobCompatibility')}</h3>
        </div>
        <AtsScoreBar score={analysis.alignmentScore} />
      </div>

      {/* O que foi melhorado */}
      {analysis.improvements.length > 0 && (
        <ReportSection
          title={t('order.whatImproved')}
          icon={<TrendingUp size={16} className="text-brand" />}
          defaultOpen={true}
        >
          <div className="space-y-3">
            {analysis.improvements.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ReportSection>
      )}

      {/* Pontos fortes */}
      {analysis.strengths.length > 0 && (
        <ReportSection
          title={t('order.profileStrengths')}
          icon={<ShieldCheck size={16} className="text-success" />}
          defaultOpen={false}
        >
          <ul className="space-y-2">
            {analysis.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      {/* Pontos de atenção */}
      {analysis.attentionPoints.length > 0 && (
        <ReportSection
          title={t('order.attentionPoints')}
          icon={<AlertTriangle size={16} className="text-warning" />}
          defaultOpen={false}
        >
          <ul className="space-y-2">
            {analysis.attentionPoints.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed">
                <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      {/* Recomendações */}
      {analysis.recommendations.length > 0 && (
        <ReportSection
          title={t('order.recommendations')}
          icon={<Lightbulb size={16} className="text-info" />}
          defaultOpen={false}
        >
          <ul className="space-y-2">
            {analysis.recommendations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed">
                <Lightbulb className="h-3.5 w-3.5 text-info shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </ReportSection>
      )}
    </div>
  );
}

// ─── Layout de entrega — alinhado ao padrão canvas ────────────────────────
function DeliveryLayout({
  orderId,
  downloadUrl,
  docxUrl,
  analysis,
  returnUrl,
  resumeId,
  previewData,
  publicEditToken,
  jobDescription,
  selectedTemplate,
  onTemplateChange,
  onSaveEdit,
}: {
  orderId: string;
  downloadUrl: string | null;
  docxUrl: string | null;
  analysis: OrderAnalysis | null;
  returnUrl: string | null;
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  publicEditToken: string | null;
  jobDescription: string | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onSaveEdit: (data: Record<string, unknown>) => Promise<void>;
}) {
  const { t } = useSafeTranslation();
  const canShowEditor = Boolean(resumeId && previewData && publicEditToken);

  return (
    <div className="w-full space-y-10">

      {/* ── Hero de confirmação ── */}
      <div className="text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-success-bg mb-4">
          <CheckCircle2 className="h-9 w-9 text-success" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t('order.paymentApproved')}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t('order.orderLabel')}: <span className="font-mono text-xs">{orderId}</span>
        </p>
      </div>

      {canShowEditor && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-border/40">
            <FileText className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {t('order.editableResume')}
            </h2>
          </div>
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-3 sm:p-4 shadow-soft">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
              jobDescription={jobDescription}
              onTemplateChange={onTemplateChange}
              onTemplateAttempt={() => true}
              onSaveEdit={onSaveEdit}
              isPublic
              publicEditToken={publicEditToken}
              access={COMPLETE_ORDER_ACCESS}
              onEditorOpen={() => {
                trackEvent('order_editor_opened', {
                  orderId,
                  resumeId,
                  offerCode: 'COMPLETE',
                });
              }}
            />
          </div>
        </section>
      )}

      <div className={analysis ? "flex flex-col gap-10 lg:grid lg:grid-cols-[54%_1fr] xl:grid-cols-[56%_1fr] lg:gap-8 xl:gap-10 items-start" : "max-w-md mx-auto w-full"}>

        {/* ── Coluna esquerda: relatório ATS ── */}
        {analysis && (
          <div className="order-2 lg:order-none">
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-border/40">
                <ShieldCheck className="h-4 w-4 text-brand" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('order.atsReport')}
                </h2>
              </div>
              <AtsReportPanel analysis={analysis} />
            </div>
          </div>
        )}

        {/* ── Coluna direita: downloads + avisos ── */}
        <div className="space-y-4 order-1 lg:order-none">

          {/* Cabeçalho espelho — alinha com o header da coluna esquerda */}
          <div className="flex items-center gap-2 pb-2 border-b border-border/40">
            <Download className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {t('order.yourFiles')}
            </h2>
          </div>

          {/* Card de downloads */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-5 shadow-soft">
            <p className="text-sm font-semibold text-foreground mb-1">
              {t('order.resumeReady')}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {t('order.downloadNow')}
            </p>
            <div className="flex flex-col gap-2.5">
              {downloadUrl && (
                <Button 
                  asChild 
                  size="lg" 
                  variant="brand" 
                  className="w-full h-12 gap-2 font-bold shadow-lg shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01] transition-all" 
                  id="btn-download-pdf"
                  onClick={() => {
                    trackEvent('clicou_baixar_pdf', { orderId, origin: 'order_page', fileType: 'pdf' });
                    trackEvent('download_concluido', { stage: 'order_page_pdf_download', orderId });
                  }}
                >
                  <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
                    <Download size={17} />
                    {t('order.downloadPdf')}
                  </a>
                </Button>
              )}
              {docxUrl && (
                <Button 
                  asChild 
                  variant="outline" 
                  size="lg" 
                  className="w-full h-11 gap-2 font-medium border-border/60 hover:bg-surface-hover/50 hover:border-border transition-all" 
                  id="btn-download-docx"
                  onClick={() => {
                    trackEvent('clicou_baixar_pdf', { orderId, origin: 'order_page', fileType: 'docx' });
                    trackEvent('download_concluido', { stage: 'order_page_docx_download', orderId });
                  }}
                >
                  <a href={docxUrl} target="_blank" rel="noopener noreferrer">
                    <FileText size={16} />
                    {t('order.downloadDocx')}
                  </a>
                </Button>
              )}
            </div>
            <p className="mt-4 text-[11px] text-center text-muted-foreground/70">
              {t('order.linksExpire')}
            </p>
          </div>

          {/* Aviso de e-mail */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 flex items-start gap-3 shadow-soft">
            <div className="h-7 w-7 rounded-full bg-info-bg flex items-center justify-center shrink-0 mt-0.5">
              <Mail className="h-3.5 w-3.5 text-info" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground mb-0.5">{t('order.emailCopy')}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('order.emailCopyDesc')}
              </p>
            </div>
          </div>

          {/* CTA Nova versão */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-brand shrink-0" />
              <p className="text-sm font-semibold text-foreground">{t('order.anotherJob')}</p>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              {t('order.anotherJobDesc')}
            </p>
            <Button asChild variant="outline" size="sm" className="w-full gap-1.5 border-border/60 hover:bg-surface-hover/50 transition-all" id="btn-new-version">
              <Link href="/servicos">
                {t('order.newVersion')} <ArrowRight size={13} />
              </Link>
            </Button>
          </div>

          {/* Link voltar */}
          <div className="text-center pt-1">
            <Link
              href={returnUrl || '/'}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
            >
              <ArrowLeft size={12} />
              {t('order.backHome')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Conteúdo principal ────────────────────────────────────────────────────
function OrderStatusContent() {
  const { t } = useSafeTranslation();
  const support = useSupportChannel();
  const params = useParams();
  const orderId = params?.orderId as string;
  const searchParams = useSearchParams();
  const urlStatus = searchParams?.get('status');
  const returnUrl = searchParams?.get('returnUrl');

  const [status, setStatus] = useState<string>('PENDING');
  const [productStatus, setProductStatus] = useState<string>('PENDING');
  const [isMicroSaas, setIsMicroSaas] = useState<boolean>(true);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [docxUrl, setDocxUrl] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<OrderAnalysis | null>(null);
  const [offerCode, setOfferCode] = useState<string | null>(null);
  const [orderResumeId, setOrderResumeId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');
  const [loading, setLoading] = useState(true);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const lastTrackedStatusRef = useRef<string | null>(null);
  const lastTrackedSuccessRef = useRef<boolean>(false);

  useEffect(() => {
    if (orderId && status) {
      const currentTrackKey = `${orderId}_${status}_${productStatus}`;
      if (lastTrackedStatusRef.current !== currentTrackKey) {
        trackEvent('order_status_viewed', {
          orderId,
          status,
          productStatus,
          isMicroSaas,
          offerCode,
        });
        lastTrackedStatusRef.current = currentTrackKey;
      }

      if (status === 'APPROVED_CREDITED' && !lastTrackedSuccessRef.current) {
        lastTrackedSuccessRef.current = true;
        const resolvedOfferCode = offerCode || 'COMPLETE';
        trackEvent('payment_approved', {
          orderId,
          offerCode: resolvedOfferCode,
          productStatus,
          isMicroSaas,
        });
        if (resolvedOfferCode === 'PDF_ONLY') {
          trackEvent('payment_success_pdf_990', { orderId, offerCode: resolvedOfferCode });
        } else {
          trackEvent('payment_success_complete_1900', { orderId, offerCode: resolvedOfferCode });
        }
      }
    }
  }, [orderId, status, productStatus, isMicroSaas, offerCode]);

  const fetchStatus = useCallback(async (currentAttempts: number) => {
    if (!orderId) return false;

    try {
      const data = await billingService.getOrderStatus(orderId);
      setStatus(data.status);
      setProductStatus(data.productStatus || 'PENDING');
      setIsMicroSaas(data.isMicroSaas ?? true);
      setDownloadUrl(data.downloadUrl || null);
      setDocxUrl(data.docxUrl || null);
      setPaymentUrl(data.paymentUrl || null);
      if (data.analysis) setAnalysis(data.analysis);
      if (data.offerCode) setOfferCode(data.offerCode);
      if (data.resumeId) setOrderResumeId(data.resumeId);
      if (data.publicEditToken) setPublicEditToken(data.publicEditToken);
      if (data.jobDescription !== undefined) setJobDescription(data.jobDescription ?? null);
      if (data.previewData) {
        setPreviewData(data.previewData);
        const templateKey = data.previewData.template_key;
        if (typeof templateKey === 'string' && templateKey.trim()) {
          setSelectedTemplate(templateKey);
        }
      }

      const isTerminal =
        isInvalidCheckoutStatus(data.status) ||
        data.status === 'CREDIT_FAILED' ||
        data.status === 'DELIVERY_FAILED' ||
        data.status === 'failure' ||
        (data.status === 'APPROVED_CREDITED' &&
          (!data.isMicroSaas || data.productStatus === 'READY'));

      if (isTerminal) {
        localStorage.removeItem(PENDING_ORDER_KEY);
        if (data.status === 'APPROVED_CREDITED') {
          localStorage.removeItem(CANVAS_STATE_KEY);
        }
      }

      if (data.status === 'CREDIT_FAILED' || data.status === 'DELIVERY_FAILED' || data.status === 'failure') return true;
      if (isInvalidCheckoutStatus(data.status)) return true;

      if (data.status === 'APPROVED_CREDITED') {
        if (!data.isMicroSaas) return true;
        if (data.productStatus === 'READY') return true;
      }

      if (data.status === 'NOT_FOUND' && currentAttempts > 30) return true;
    } catch (err) {
      console.error('Failed to fetch order status', err);
    }
    return false;
  }, [orderId]);

  const saveOrderResumeEdit = useCallback(async (updatedData: Record<string, unknown>) => {
    if (!orderResumeId || !publicEditToken) return;

    const normalizedData = {
      ...updatedData,
      template_key: typeof updatedData.template_key === 'string'
        ? updatedData.template_key
        : selectedTemplate,
    };

    setPreviewData(normalizedData);
    const nextTemplate = normalizedData.template_key;
    if (typeof nextTemplate === 'string' && nextTemplate.trim()) {
      setSelectedTemplate(nextTemplate);
    }

    await api.patch(
      `/resumes/public/${orderResumeId}`,
      { data: normalizedData },
      { headers: { 'x-resume-edit-token': publicEditToken } },
    );

    try {
      const refreshedOrder = await billingService.regenerateOrderFiles(orderId);
      setDownloadUrl(refreshedOrder.downloadUrl || null);
      setDocxUrl(refreshedOrder.docxUrl || null);
      setProductStatus(refreshedOrder.productStatus || 'READY');
    } catch (err) {
      console.error('Failed to regenerate order files after resume edit', err);
      setProductStatus('READY');
      alert(t('order.regenerateError'));
    }

    trackEvent('order_resume_edit_saved', {
      orderId,
      resumeId: orderResumeId,
      offerCode: 'COMPLETE',
    });
  }, [orderId, orderResumeId, publicEditToken, selectedTemplate, t]);

  const handleOrderTemplateChange = useCallback((template: string) => {
    setSelectedTemplate(template);
    const nextData = {
      ...(previewData ?? {}),
      template_key: template,
    };
    setPreviewData(nextData);
    void saveOrderResumeEdit(nextData);
  }, [previewData, saveOrderResumeEdit]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const poll = async () => {
      const shouldStop = await fetchStatus(0);
      setLoading(false);

      if (!shouldStop) {
        let localAttempts = 0;
        interval = setInterval(async () => {
          localAttempts++;
          setSecondsElapsed(localAttempts * 4);
          const stop = await fetchStatus(localAttempts);
          if (stop) clearInterval(interval);
        }, 4000);
      }
    };

    poll();

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [fetchStatus]);

  const isApproved = status === 'APPROVED_CREDITED';
  const isInvalidCheckout = isInvalidCheckoutStatus(status);
  const invalidAction = invalidCheckoutAction(status);
  const isPaymentMismatch = invalidAction === 'support';
  const isDeliveryFailure = status === 'CREDIT_FAILED' || status === 'DELIVERY_FAILED';
  const isFailed = isDeliveryFailure || status === 'failure' || status === 'NOT_FOUND' || isInvalidCheckout || urlStatus === 'failure';
  const isPending = !isApproved && !isFailed;
  const isProductReady = productStatus === 'READY';

  // ── Estado APROVADO + READY → layout de entrega em 2 colunas ──────────
  if (isApproved && isMicroSaas && isProductReady && !loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background font-sans">
        <RootHeader />
        <main className="flex-1 container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <DeliveryLayout
            orderId={orderId}
            downloadUrl={downloadUrl}
	            docxUrl={docxUrl}
	            analysis={analysis}
	            returnUrl={returnUrl}
	            resumeId={orderResumeId}
	            previewData={previewData}
	            publicEditToken={publicEditToken}
	            jobDescription={jobDescription}
	            selectedTemplate={selectedTemplate}
	            onTemplateChange={handleOrderTemplateChange}
	            onSaveEdit={saveOrderResumeEdit}
	          />
        </main>
        <Footer hideCTA />
      </div>
    );
  }

  // ── Demais estados → card centralizado ────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <RootHeader />

      <main className="flex-1 container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex items-center justify-center">
        <Card className="w-full max-w-md border-border/60 shadow-interactive bg-surface/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              {loading ? (
                <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 text-brand animate-spin" />
                </div>
              ) : isApproved ? (
                <div className="h-16 w-16 rounded-full bg-success-bg flex items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-success" />
                </div>
              ) : isFailed ? (
                <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <XCircle className="h-10 w-10 text-destructive" />
                </div>
              ) : (
                <div className="h-16 w-16 rounded-full bg-warning-bg flex items-center justify-center">
                  <Clock className="h-10 w-10 text-warning animate-pulse" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
              {loading
                ? t('order.loading')
                : isApproved
                  ? t('order.paymentApproved')
                  : status === 'NOT_FOUND'
                    ? t('order.orderNotFound')
                    : isPaymentMismatch
                      ? t('order.paymentMismatch')
                      : isInvalidCheckout
                        ? t('order.checkoutExpired')
                    : isDeliveryFailure
                      ? t('order.deliveryFailed')
                      : isFailed
                      ? t('order.paymentFailed')
                      : t('order.awaitingPayment')}
            </CardTitle>
            <CardDescription className="text-sm mt-2 text-muted-foreground">
              {orderId && `${t('order.orderLabel')}: ${orderId}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-4 text-center">

            {/* Pendente */}
            {isPending && (
              <div className="space-y-4">
                {secondsElapsed >= 120 ? (
                  <div className="p-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400 text-xs font-semibold leading-relaxed text-center animate-in fade-in">
                    {t('order.analysisDelay')}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t('order.processing')}
                  </p>
                )}
                {paymentUrl && (
                  <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold shadow-lg shadow-brand/25">
                    <a href={paymentUrl} rel="noopener noreferrer">
                      {t('order.payNow')}
                    </a>
                  </Button>
                )}
                {secondsElapsed >= 300 && (
                  <div className="pt-2 animate-in fade-in">
                    <Button asChild variant="outline" className="w-full border-green-500/30 text-green-600 dark:text-green-400 hover:bg-green-500/10 h-11 font-semibold">
                      <a href={support.link} target="_blank" rel="noopener noreferrer">
                        {t('order.needHelp')} ({support.label})
                      </a>
                    </Button>
                  </div>
                )}
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-xl">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>{t('order.autoUpdating')}</span>
                </div>
                <div className="p-3 rounded-2xl border border-border/40 bg-surface/50 flex items-start gap-3 text-left">
                  <Mail className="h-4 w-4 text-info mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t('order.emailNotice')}
                  </p>
                </div>
              </div>
            )}

            {/* Aprovado não micro-saas */}
            {isApproved && !isMicroSaas && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t('order.creditsAdded')}
                </p>
                <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold">
                  <Link href={returnUrl || '/servicos'}>{t('order.accessApp')}</Link>
                </Button>
              </div>
            )}

            {/* Aprovado micro-saas ainda gerando */}
            {isApproved && isMicroSaas && !isProductReady && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t('order.paymentConfirmedGenerating')}
                </p>
                <div className="flex flex-col items-center gap-2 py-2">
                  <Loader2 className="h-8 w-8 text-brand animate-spin" />
                  <span className="text-xs font-medium text-brand animate-pulse uppercase tracking-wider">
                    {t('order.generatingFiles')}
                  </span>
                </div>
              </div>
            )}

            {/* Falhou */}
            {isFailed && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {status === 'NOT_FOUND'
                    ? t('order.notFoundDesc')
                    : isPaymentMismatch
                      ? t('order.paymentMismatchDesc')
                      : isInvalidCheckout
                        ? t('order.checkoutExpiredDesc')
                        : isDeliveryFailure
                          ? t('order.deliveryFailedDesc')
                    : t('order.paymentFailedDesc')}
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {/* Retry payment — direct link to Mercado Pago / Stripe session */}
                  {paymentUrl && status !== 'NOT_FOUND' && !isInvalidCheckout && !isDeliveryFailure && (
                    <Button
                      asChild
                      variant="brand"
                      className="w-full h-12 gap-2 text-sm font-bold shadow-lg shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01] transition-all"
                      onClick={() =>
                        trackEvent('retry_payment_clicked', { orderId, origin: 'order_page_failed' })
                      }
                    >
                      <a href={paymentUrl} rel="noopener noreferrer">
                        <ArrowRight size={15} />
                        {t('order.retryPayment')}
                      </a>
                    </Button>
                  )}
                  {!isInvalidCheckout && (
                    <Button
                      variant="default"
                      className="w-full h-11"
                      onClick={() => window.location.reload()}
                    >
                      <RefreshCw size={15} className="mr-2" />
                      {t('order.checkAgain')}
                    </Button>
                  )}
                  {invalidAction === 'new-checkout' && (
                    <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold">
                      <Link href={returnUrl || '/servicos'}>
                        <ArrowRight size={15} />
                        {t('order.createNewCheckout')}
                      </Link>
                    </Button>
                  )}
                  {(invalidAction === 'support' || isDeliveryFailure) && (
                    <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold">
                      <a href={support.link} target="_blank" rel="noopener noreferrer">
                        {t('order.contactSupport')} ({support.label})
                      </a>
                    </Button>
                  )}
                  {!isDeliveryFailure && <Button asChild variant="outline" className="w-full border-border/60">
                    <Link href={returnUrl || '/servicos'}>
                      <ArrowLeft size={14} className="mr-2" />
                      {t('order.backAndRetry')}
                    </Link>
                  </Button>}
                </div>
                {status !== 'NOT_FOUND' && (
                  <p className="text-xs text-muted-foreground/70 pt-1">
                    {t('order.persistError')}
                  </p>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex justify-center border-t border-border/40 pt-5">
            <Link
              href={returnUrl || '/'}
              className="text-xs text-muted-foreground/60 hover:text-muted-foreground flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={13} />
              {t('order.backHome')}
            </Link>
          </CardFooter>
        </Card>
      </main>

      <Footer hideCTA />
    </div>
  );
}

export default function OrderStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-background font-sans">
          <RootHeader />
          <main className="flex-1 container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex items-center justify-center">
            <Loader2 className="h-10 w-10 text-brand animate-spin" />
          </main>
          <Footer hideCTA />
        </div>
      }
    >
      <OrderStatusContent />
    </Suspense>
  );
}
