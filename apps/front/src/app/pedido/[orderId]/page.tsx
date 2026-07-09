'use client';

import { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';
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
import type { ResumeAnalysis } from '@/types';

const PENDING_ORDER_KEY = 'applin_pending_order_id';
const CANVAS_STATE_KEY = 'applin_canvas_resume_state';

type OrderAnalysis = Pick<
  ResumeAnalysis,
  'alignmentScore' | 'strengths' | 'attentionPoints' | 'improvements' | 'recommendations'
>;

// ─── Barra de score ATS — padrão canvas ───────────────────────────────────
function AtsScoreBar({ score }: { score: number }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(t);
  }, []);

  const label =
    score >= 75 ? 'Alta compatibilidade' :
    score >= 50 ? 'Boa aderência' :
    'Aderência moderada';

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
        Score calculado pela IA comparando seu currículo com os requisitos da vaga.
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
  return (
    <div className="space-y-3">
      {/* Compatibilidade com a vaga */}
      <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
        <div className="flex items-center gap-2 mb-2">
          <Target size={16} className="text-brand" />
          <h3 className="text-base font-medium tracking-tight text-foreground">Compatibilidade com a vaga</h3>
        </div>
        <AtsScoreBar score={analysis.alignmentScore} />
      </div>

      {/* O que foi melhorado */}
      {analysis.improvements.length > 0 && (
        <ReportSection
          title="O que foi melhorado"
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
          title="Pontos fortes do perfil"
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
          title="Pontos de atenção"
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
          title="Recomendações"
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
}: {
  orderId: string;
  downloadUrl: string | null;
  docxUrl: string | null;
  analysis: OrderAnalysis | null;
  returnUrl: string | null;
}) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-10 md:py-16">

      {/* ── Hero de confirmação ── */}
      <div className="text-center mb-10">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-success-bg mb-4">
          <CheckCircle2 className="h-9 w-9 text-success" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Pagamento Aprovado!
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pedido: <span className="font-mono text-xs">{orderId}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] items-start">

        {/* ── Coluna esquerda: relatório ATS ── */}
        <div>
          {analysis ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-border/40">
                <ShieldCheck className="h-4 w-4 text-brand" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Relatório de Análise ATS
                </h2>
              </div>
              <AtsReportPanel analysis={analysis} />
            </div>
          ) : (
            <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-border/50 bg-muted/20 p-8 text-center">
              <p className="text-sm text-muted-foreground">Relatório ATS não disponível para este pedido.</p>
            </div>
          )}
        </div>

        {/* ── Coluna direita: downloads + avisos ── */}
        <div className="space-y-4">

          {/* Cabeçalho espelho — alinha com o header da coluna esquerda */}
          <div className="flex items-center gap-2 pb-2 border-b border-border/40">
            <Download className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Seus arquivos
            </h2>
          </div>

          {/* Card de downloads */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-5 shadow-soft">
            <p className="text-sm font-semibold text-foreground mb-1">
              Seu currículo otimizado está pronto!
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Baixe o PDF e o DOCX editável para candidatar agora.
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
                    Baixar Currículo (PDF)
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
                    Baixar Currículo (DOCX)
                  </a>
                </Button>
              )}
            </div>
            <p className="mt-4 text-[11px] text-center text-muted-foreground/70">
              Os links expiram em 7 dias por motivos de segurança.
            </p>
          </div>

          {/* Aviso de e-mail */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 flex items-start gap-3 shadow-soft">
            <div className="h-7 w-7 rounded-full bg-info-bg flex items-center justify-center shrink-0 mt-0.5">
              <Mail className="h-3.5 w-3.5 text-info" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground mb-0.5">Cópia enviada por e-mail</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enviamos também uma cópia dos arquivos e o Relatório ATS para o seu e-mail.
              </p>
            </div>
          </div>

          {/* CTA Nova versão */}
          <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-brand shrink-0" />
              <p className="text-sm font-semibold text-foreground">Candidatando para outra vaga?</p>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Gere uma nova versão otimizada para a próxima oportunidade.
            </p>
            <Button asChild variant="outline" size="sm" className="w-full gap-1.5 border-border/60 hover:bg-surface-hover/50 transition-all" id="btn-new-version">
              <Link href="/canvas">
                Gerar nova versão <ArrowRight size={13} />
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
              Voltar para a página inicial
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Conteúdo principal ────────────────────────────────────────────────────
function OrderStatusContent() {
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
  const [loading, setLoading] = useState(true);

  const lastTrackedStatusRef = useRef<string | null>(null);

  useEffect(() => {
    if (orderId && status) {
      const currentTrackKey = `${orderId}_${status}_${productStatus}`;
      if (lastTrackedStatusRef.current !== currentTrackKey) {
        trackEvent('order_status_viewed', {
          orderId,
          status,
          productStatus,
          isMicroSaas,
        });
        lastTrackedStatusRef.current = currentTrackKey;
      }
    }
  }, [orderId, status, productStatus, isMicroSaas]);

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

      const isTerminal =
        data.status === 'CREDIT_FAILED' ||
        data.status === 'failure' ||
        (data.status === 'APPROVED_CREDITED' &&
          (!data.isMicroSaas || data.productStatus === 'READY'));

      if (isTerminal) {
        localStorage.removeItem(PENDING_ORDER_KEY);
        if (data.status === 'APPROVED_CREDITED') {
          localStorage.removeItem(CANVAS_STATE_KEY);
        }
      }

      if (data.status === 'CREDIT_FAILED' || data.status === 'failure') return true;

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

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const poll = async () => {
      const shouldStop = await fetchStatus(0);
      setLoading(false);

      if (!shouldStop) {
        let localAttempts = 0;
        interval = setInterval(async () => {
          localAttempts++;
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
  const isFailed = status === 'CREDIT_FAILED' || status === 'failure' || urlStatus === 'failure';
  const isPending = !isApproved && !isFailed;
  const isProductReady = productStatus === 'READY';

  // ── Estado APROVADO + READY → layout de entrega em 2 colunas ──────────
  if (isApproved && isMicroSaas && isProductReady && !loading) {
    return (
      <div className="flex flex-col min-h-screen app-shell-wah">
        <RootHeader />
        <main className="grow">
          <DeliveryLayout
            orderId={orderId}
            downloadUrl={downloadUrl}
            docxUrl={docxUrl}
            analysis={analysis}
            returnUrl={returnUrl}
          />
        </main>
        <Footer />
      </div>
    );
  }

  // ── Demais estados → card centralizado ────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen app-shell-wah">
      <RootHeader />

      <main className="grow flex items-center justify-center p-4 py-12 md:py-24">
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
                ? 'Carregando pedido...'
                : isApproved
                  ? 'Pagamento Aprovado!'
                  : isFailed
                    ? 'Pagamento não confirmado'
                    : 'Aguardando Pagamento'}
            </CardTitle>
            <CardDescription className="text-sm mt-2 text-muted-foreground">
              {orderId && `Pedido: ${orderId}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-4 text-center">

            {/* Pendente */}
            {isPending && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Estamos processando seu pagamento via Pix ou Cartão. Isso geralmente leva alguns segundos.
                </p>
                {paymentUrl && (
                  <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold shadow-lg shadow-brand/25">
                    <a href={paymentUrl} rel="noopener noreferrer">
                      Pagar agora
                    </a>
                  </Button>
                )}
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-xl">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Atualizando status automaticamente...</span>
                </div>
                <div className="p-3 rounded-2xl border border-border/40 bg-surface/50 flex items-start gap-3 text-left">
                  <Mail className="h-4 w-4 text-info mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Assim que confirmado, enviaremos os arquivos para o seu e-mail — mesmo que você feche esta página.
                  </p>
                </div>
              </div>
            )}

            {/* Aprovado não micro-saas */}
            {isApproved && !isMicroSaas && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Seus créditos foram adicionados com sucesso à sua conta.
                </p>
                <Button asChild variant="brand" className="w-full h-12 gap-2 text-sm font-bold">
                  <Link href={returnUrl || '/canvas'}>Acessar o Aplicativo</Link>
                </Button>
              </div>
            )}

            {/* Aprovado micro-saas ainda gerando */}
            {isApproved && isMicroSaas && !isProductReady && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Pagamento confirmado! Estamos gerando seu currículo agora...
                </p>
                <div className="flex flex-col items-center gap-2 py-2">
                  <Loader2 className="h-8 w-8 text-brand animate-spin" />
                  <span className="text-xs font-medium text-brand animate-pulse uppercase tracking-wider">
                    Gerando arquivos
                  </span>
                </div>
              </div>
            )}

            {/* Falhou */}
            {isFailed && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Não conseguimos confirmar seu pagamento. Se você já pagou, aguarde alguns minutos — a confirmação pode demorar.
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  <Button
                    variant="default"
                    className="w-full h-11"
                    onClick={() => window.location.reload()}
                  >
                    <RefreshCw size={15} className="mr-2" />
                    Verificar novamente
                  </Button>
                  <Button asChild variant="outline" className="w-full border-border/60">
                    <Link href={returnUrl || '/canvas'}>
                      <ArrowLeft size={14} className="mr-2" />
                      Voltar e tentar novamente
                    </Link>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground/70 pt-1">
                  Se o problema persistir, entre em contato com nosso suporte.
                </p>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex justify-center border-t border-border/40 pt-5">
            <Link
              href={returnUrl || '/'}
              className="text-xs text-muted-foreground/60 hover:text-muted-foreground flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={13} />
              Voltar para a página inicial
            </Link>
          </CardFooter>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default function OrderStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col min-h-screen app-shell-wah">
          <RootHeader />
          <main className="grow flex items-center justify-center p-4">
            <Loader2 className="h-10 w-10 text-brand animate-spin" />
          </main>
          <Footer />
        </div>
      }
    >
      <OrderStatusContent />
    </Suspense>
  );
}
