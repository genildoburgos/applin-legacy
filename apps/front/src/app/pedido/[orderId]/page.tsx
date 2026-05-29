'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { billingService } from '@/services/billing.service';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, XCircle, Loader2, Download, FileText, ArrowLeft, Mail, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';

const PENDING_ORDER_KEY = 'applin_pending_order_id';
const CANVAS_STATE_KEY = 'applin_canvas_resume_state';

function getStoredPublicEditToken(): string | undefined {
  try {
    const raw = localStorage.getItem(CANVAS_STATE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return parsed?.publicEditToken || undefined;
  } catch {
    return undefined;
  }
}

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
  const [loading, setLoading] = useState(true);

  const fetchStatus = useCallback(async (currentAttempts: number) => {
    if (!orderId) return false;
    
    try {
      const token = getStoredPublicEditToken();
      const data = await billingService.getOrderStatus(orderId, token);
      setStatus(data.status);
      setProductStatus(data.productStatus || 'PENDING');
      setIsMicroSaas(data.isMicroSaas ?? true);
      setDownloadUrl(data.downloadUrl || null);
      setDocxUrl(data.docxUrl || null);
      
      const isTerminal =
        data.status === 'CREDIT_FAILED' ||
        data.status === 'failure' ||
        (data.status === 'APPROVED_CREDITED' && (!data.isMicroSaas || data.productStatus === 'READY'));

      // Limpa os dados do canvas e o banner de pedido pendente quando o pedido termina
      if (isTerminal) {
        localStorage.removeItem(PENDING_ORDER_KEY);
        // Só limpa o currículo quando aprovado (não em falha, para o usuário poder tentar pagar de novo)
        if (data.status === 'APPROVED_CREDITED') {
          localStorage.removeItem(CANVAS_STATE_KEY);
        }
      }

      // Stop polling if failed
      if (data.status === 'CREDIT_FAILED' || data.status === 'failure') {
        return true;
      }
      
      // Stop polling if approved
      if (data.status === 'APPROVED_CREDITED') {
        // Se NÃO for MicroSaas (ex: top-up de creditos), para de fazer polling imediatamente
        if (!data.isMicroSaas) return true;
        // Se for MicroSaas, só para quando o produto estiver READY
        if (data.productStatus === 'READY') return true; 
      }
      
      // Aguarda até ~2 min (30 tentativas × 4s) antes de desistir,
      // para dar tempo ao webhook do Mercado Pago de processar o pagamento.
      if (data.status === 'NOT_FOUND' && currentAttempts > 30) {
        return true;
      }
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

  return (
    <div className="flex flex-col min-h-screen">
      <RootHeader />
      
      <main className="flex-grow flex items-center justify-center p-4 py-12 md:py-24 bg-surface/5">
        <Card className="w-full max-w-md border-border/60 shadow-xl backdrop-blur-sm bg-white/50 dark:bg-zinc-900/50">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              {loading ? (
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
              ) : isApproved ? (
                <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-green-500" />
                </div>
              ) : isFailed ? (
                <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center">
                  <XCircle className="h-10 w-10 text-red-500" />
                </div>
              ) : (
                <div className="h-16 w-16 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Clock className="h-10 w-10 text-amber-500 animate-pulse" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              {loading ? 'Carregando pedido...' : 
               isApproved ? 'Pagamento Aprovado!' : 
               isFailed ? 'Falha no Pagamento' : 
               'Aguardando Pagamento'}
            </CardTitle>
            <CardDescription className="text-sm mt-2">
              {orderId && `Pedido: ${orderId}`}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6 pt-4 text-center">
            {isPending && (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Estamos processando seu pagamento Pix ou Cartão. Isso geralmente leva alguns segundos.
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Atualizando status automaticamente...</span>
                </div>
                <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-start gap-3 text-left">
                  <Mail className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    Assim que o pagamento for confirmado, enviaremos o link de download também para o seu e-mail — mesmo que você feche esta página.
                  </p>
                </div>
              </div>
            )}

            {isApproved && (
              <div className="space-y-6">
                {!isMicroSaas ? (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Seus créditos foram adicionados com sucesso à sua conta.
                    </p>
                    <Button asChild className="w-full h-12 gap-2 text-base font-semibold">
                      <Link href={returnUrl || "/app"}>
                        Acessar o Aplicativo
                      </Link>
                    </Button>
                  </div>
                ) : isProductReady ? (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Seu currículo otimizado já está pronto para download!
                    </p>
                    <div className="grid grid-cols-1 gap-3">
                      {downloadUrl && (
                        <Button asChild className="w-full h-12 gap-2 text-base font-semibold shadow-lg shadow-primary/20">
                          <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
                            <Download size={18} />
                            Baixar Currículo (PDF)
                          </a>
                        </Button>
                      )}
                      {docxUrl && (
                        <Button asChild variant="outline" className="w-full h-12 gap-2 text-base font-medium border-primary/20 hover:bg-primary/5">
                          <a href={docxUrl} target="_blank" rel="noopener noreferrer">
                            <FileText size={18} />
                            Baixar Currículo (DOCX)
                          </a>
                        </Button>
                      )}
                    </div>
                    <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl flex items-start gap-3 text-left mt-4">
                      <Mail className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                      <p className="text-xs text-green-800 dark:text-green-300">
                        Enviamos também uma cópia dos arquivos e o seu Relatório de Análise ATS para o seu e-mail.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Pagamento confirmado! Estamos gerando seu currículo agora mesmo...
                    </p>
                    <div className="flex flex-col items-center gap-2">
                       <Loader2 className="h-8 w-8 text-primary animate-spin" />
                       <span className="text-xs font-medium text-primary animate-pulse uppercase tracking-wider">Gerando arquivos</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {isFailed && (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Não conseguimos confirmar seu pagamento. Se você já pagou, por favor aguarde alguns minutos ou entre em contato com nosso suporte.
                </p>
                <Button asChild variant="default" className="w-full">
                  <Link href={returnUrl || "/curriculo-com-ia"}>
                    Voltar
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
          
          <CardFooter className="flex justify-center border-t border-border/40 pt-6">
            <Link href={returnUrl || "/"} className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
              <ArrowLeft size={14} />
              {returnUrl ? "Voltar para onde estava" : "Voltar para a página inicial"}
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
    <Suspense fallback={
      <div className="flex flex-col min-h-screen">
        <RootHeader />
        <main className="flex-grow flex items-center justify-center p-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
        </main>
        <Footer />
      </div>
    }>
      <OrderStatusContent />
    </Suspense>
  );
}