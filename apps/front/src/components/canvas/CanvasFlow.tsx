'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Sparkles, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { billingService } from '@/services/billing.service';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { formatCurrency } from '@/lib/billing';
import type { ResumeAnalysis } from '@/types';

interface CheckoutCanvasState {
  email?: string;
  resumeId?: string;
  publicEditToken?: string;
  previewData?: Record<string, unknown>;
  analysisData?: ResumeAnalysis | null;
}

interface PublicPaymentStatusResponse {
  status: string;
}

interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;
  analysis?: ResumeAnalysis | null;
  publicEditToken?: string | null;
}

interface PublicCheckoutResponse {
  initPoint: string;
}

interface ApiErrorShape {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
  message?: string;
}

declare global {
  interface Window {
    __onPaymentSuccess?: () => void;
    __onPaymentFailure?: () => void;
  }
}

export default function CanvasFlow() {
  const router = useRouter();
  const toApiError = (error: unknown): ApiErrorShape =>
    typeof error === 'object' && error !== null ? (error as ApiErrorShape) : {};
  
  // Form State
  const [email, setEmail] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [analysisData, setAnalysisData] = useState<ResumeAnalysis | null>(null);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);

  // Edit / Payment State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState(false);
  const [checkoutUrl] = useState<string | null>(null);
  const [preferenceId] = useState<string | null>(null);
  const [isCheckoutSheetOpen, setIsCheckoutSheetOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isValidatingPayment, setIsValidatingPayment] = useState(false);

  const { config } = useBillingCatalog();
  const microSaasPrice = config?.microSaasPrice ?? 9.90;

  // Iframe breakout and notification handler
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isIframe = window.self !== window.top;
    if (isIframe) {
      const params = new URLSearchParams(window.location.search);
      const status = params.get('payment_status');
      if (status === 'success') {
        try {
          if (window.parent && typeof window.parent.__onPaymentSuccess === 'function') {
            window.parent.__onPaymentSuccess();
          }
        } catch (e) {
          console.error('Failed to notify parent window', e);
        }
      } else if (status === 'failure') {
        try {
          if (window.parent && typeof window.parent.__onPaymentFailure === 'function') {
            window.parent.__onPaymentFailure();
          }
        } catch (e) {
          console.error('Failed to notify parent window', e);
        }
      }
    }
  }, []);

  // Parent window payment result handlers
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Handler inside parent window when notified by iframe
    window.__onPaymentSuccess = () => {
      setIsCheckoutSheetOpen(false);
      setIsSuccessModalOpen(true);
    };

    window.__onPaymentFailure = () => {
      setIsCheckoutSheetOpen(false);
      alert('O pagamento não pôde ser processado. Por favor, tente novamente.');
    };

    // Check if the parent window itself has payment_status in URL (fullscreen redirect case)
    const params = new URLSearchParams(window.location.search);
    const status = params.get('payment_status');
    const paymentId = params.get('payment_id') || params.get('collection_id');
    const isIframe = window.self !== window.top;
    
    if (!isIframe && (status === 'success' || status === 'pending')) {
      // Restore state from sessionStorage to reconstruct UI context
      const savedStateRaw = sessionStorage.getItem('applin_checkout_canvas_state');
      if (savedStateRaw) {
        try {
          const parsedState = JSON.parse(savedStateRaw) as unknown;
          if (parsedState && typeof parsedState === 'object') {
            const savedState = parsedState as CheckoutCanvasState;
            if (savedState.email) setEmail(savedState.email);
            if (savedState.resumeId) setResumeId(savedState.resumeId);
            if (savedState.publicEditToken) setPublicEditToken(savedState.publicEditToken);
            if (savedState.previewData) setPreviewData(savedState.previewData);
            if (savedState.analysisData) setAnalysisData(savedState.analysisData);
          }
        } catch (e) {
          console.error('Failed to restore checkout state', e);
        }
        sessionStorage.removeItem('applin_checkout_canvas_state');
      }

      if (paymentId) {
        setIsValidatingPayment(true);
        let attempts = 0;
        const interval = setInterval(async () => {
          attempts++;
          try {
            const { data } = await api.get<PublicPaymentStatusResponse>(`/billing/public-status/${paymentId}`);
            if (data.status === 'APPROVED_CREDITED') {
              clearInterval(interval);
              setIsValidatingPayment(false);
              setIsSuccessModalOpen(true);
            } else if (data.status === 'CREDIT_FAILED') {
              clearInterval(interval);
              setIsValidatingPayment(false);
              alert('Ocorreu um erro no processamento da entrega. Fale com o suporte.');
            }
          } catch (e) {
            console.error('Erro ao verificar status do pagamento:', e);
          }
          if (attempts > 30) {
            clearInterval(interval);
            setIsValidatingPayment(false);
            alert('A validação está demorando. Se já pagou, verifique seu e-mail ou fale com o suporte.');
          }
        }, 2000);
      } else if (status === 'success') {
        setIsSuccessModalOpen(true);
      }

      // Clean up query parameters from the browser address bar
      const newParams = new URLSearchParams(window.location.search);
      newParams.delete('payment_status');
      newParams.delete('payment_id');
      newParams.delete('collection_id');
      newParams.delete('collection_status');
      newParams.delete('status');
      newParams.delete('external_reference');
      newParams.delete('payment_type');
      newParams.delete('merchant_order_id');
      newParams.delete('preference_id');
      const queryStr = newParams.toString();
      router.replace(`/canvas${queryStr ? `?${queryStr}` : ''}`, { scroll: false });
    } else if (!isIframe && status === 'failure') {
      sessionStorage.removeItem('applin_checkout_canvas_state');
      alert('O pagamento não pôde ser processado. Por favor, tente novamente.');
      const newParams = new URLSearchParams(window.location.search);
      newParams.delete('payment_status');
      newParams.delete('payment_id');
      newParams.delete('collection_id');
      newParams.delete('collection_status');
      newParams.delete('status');
      newParams.delete('external_reference');
      newParams.delete('payment_type');
      newParams.delete('merchant_order_id');
      newParams.delete('preference_id');
      const queryStr = newParams.toString();
      router.replace(`/canvas${queryStr ? `?${queryStr}` : ''}`, { scroll: false });
    }

    return () => {
      delete window.__onPaymentSuccess;
      delete window.__onPaymentFailure;
    };
  }, [router]);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = emailValido && jobDescription.trim() && (file || rawText.trim());

  const handleGenerate = async () => {
    if (!canSubmit) {
      setError('Preencha o e-mail, envie seu currículo e informe a vaga.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      if (rawText.trim()) formData.append('rawText', rawText);
      formData.append('email', email);
      formData.append('jobDescription', jobDescription);
      formData.append('targetLanguage', targetLanguage);

      // Chamada para o novo endpoint público
      const { data } = await api.post<PublicGenerateResponse>('/resumes/public/generate', formData);
      
      setResumeId(data.resumeId);
      setPreviewData(data.previewData);
      setAnalysisData(data.analysis ?? null);
      setPublicEditToken(data.publicEditToken ?? null);
      
    } catch (err: unknown) {
      const apiError = toApiError(err);
      const originalMessage = apiError.response?.data?.message || apiError.message || '';
      let friendlyMessage = 'Falha ao gerar currículo otimizado. Tente novamente.';
      
      if (
        apiError.response?.status === 429 ||
        originalMessage.includes('ThrottlerException') ||
        originalMessage.toLowerCase().includes('too many requests')
      ) {
        friendlyMessage = 'Você atingiu o limite de gerações gratuitas por hora. Por favor, aguarde alguns minutos antes de tentar novamente.';
      } else if (originalMessage) {
        friendlyMessage = originalMessage;
      }
      setError(friendlyMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (newFile: File | null) => {
    setFile(newFile);
    setFileName(newFile?.name || null);
    if (newFile) setSourceMode('file');
  };

  const handleStartCheckout = async () => {
    if (!email || !resumeId || !publicEditToken) return;
    setIsCheckoutProcessing(true);
    try {
      const data = await billingService.createPublicCheckout(
        email,
        resumeId,
        publicEditToken,
        '/canvas',
      );

      // Save state to sessionStorage before redirecting to prevent losing it on page reload
      if (typeof window !== 'undefined') {
        const stateToSave = {
          email,
          resumeId,
          publicEditToken,
          previewData,
          analysisData,
        };
        sessionStorage.setItem('applin_checkout_canvas_state', JSON.stringify(stateToSave));
        
        // Redirect directly
        window.location.href = data.initPoint;
      }
    } catch (err: unknown) {
      const apiError = toApiError(err);
      alert(apiError.response?.data?.message || 'Erro ao abrir pagamento.');
    } finally {
      setIsCheckoutProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      {/* Left Column: Form or ATS Score */}
      <div className="flex flex-col gap-6">
        {!previewData ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
            <div className="mb-6 space-y-2 rounded-2xl border border-border bg-surface/40 p-6 shadow-sm backdrop-blur-sm">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Mail size={14} />
                Seu e-mail (para receber o currículo final)
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                className={`h-12 border-border/60 bg-white/[0.03] ${!emailValido && email.length > 0 ? 'border-red-500/50' : ''}`}
              />
            </div>

            <GuidedHeroForm
              jobDescription={jobDescription}
              rawText={rawText}
              sourceMode={sourceMode}
              fileName={fileName}
              targetLanguage={targetLanguage}
              selectedTemplate={selectedTemplate}
              isSubmitting={isGenerating}
              onJobDescriptionChange={setJobDescription}
              onRawTextChange={setRawText}
              onTargetLanguageChange={setTargetLanguage}
              onTemplateChange={setSelectedTemplate}
              onSourceModeChange={setSourceMode}
              onFileChange={handleFileChange}
              onSubmit={handleGenerate}
              submitDisabled={!canSubmit}
              isFlat
            />

            {error && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                <p className="text-sm font-medium text-destructive">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-500 w-full space-y-6">
            {analysisData ? (
              <div className="rounded-2xl border border-brand/20 bg-gradient-to-b from-brand/10 to-surface/50 p-6 shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Sparkles className="text-brand" size={20} />
                    Resultado da Otimização
                  </h2>
                </div>
                
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Sua análise ATS completa e as palavras-chave identificadas estão prontas.
                    Seu currículo foi reescrito destacando seus pontos fortes para esta vaga.
                  </p>
                  
                  <div className="h-32 relative bg-surface/40 rounded-xl border border-border p-4 overflow-hidden blur-[2px] opacity-60">
                    <div className="h-4 bg-muted/50 rounded w-3/4 mb-3" />
                    <div className="h-4 bg-muted/50 rounded w-1/2 mb-3" />
                    <div className="h-4 bg-muted/50 rounded w-5/6 mb-3" />
                    <div className="h-4 bg-muted/50 rounded w-2/3" />
                  </div>
                  
                  <div className="absolute inset-0 top-24 flex items-center justify-center pointer-events-none">
                    <span className="bg-background/80 backdrop-blur-md px-4 py-2 rounded-full border border-border text-sm font-semibold shadow-xl">
                      Relatório completo bloqueado
                    </span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <Button
                    variant="brand"
                    size="lg"
                    className="w-full h-12 text-sm font-bold shadow-lg"
                    onClick={() => setIsPaywallOpen(true)}
                  >
                    Pagar e Receber no E-mail
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => setIsEditModalOpen(true)}
                  >
                    Editar Informações
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center">
                <p className="text-muted-foreground">Processando análise...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Preview */}
      <div className="rounded-xl border border-border bg-white/[0.01] p-0.5 sm:p-2 sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto">
        {!previewData && !isGenerating ? (
          <div className="flex aspect-[1/1.414] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/50 bg-muted/10 p-8 text-center text-muted-foreground">
            <Sparkles size={48} className="mb-4 opacity-20" />
            <p className="font-medium">Seu currículo otimizado aparecerá aqui</p>
            <p className="mt-2 text-sm opacity-70">
              Preencha o formulário e clique em gerar para ver a mágica acontecer.
            </p>
          </div>
        ) : isGenerating ? (
          <div className="flex aspect-[1/1.414] w-full flex-col items-center justify-center rounded-lg border border-border bg-surface/50 p-8 text-center">
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-brand" />
            <h3 className="text-lg font-bold text-foreground">Otimizando currículo</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs">
              A IA está analisando sua vaga e reescrevendo suas experiências para o melhor alinhamento ATS.
            </p>
          </div>
        ) : (
          <ResumePreviewCanvas
            resumeId={resumeId}
            resumeData={previewData}
            selectedTemplate={selectedTemplate}
            isPublic
          />
        )}
      </div>

      {isEditModalOpen && previewData && (
        <EditResumeModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={previewData}
          onSave={async (updatedData) => {
            setPreviewData(updatedData);
            // Salvar no backend também, se necessário, ou apenas local para a sessão atual
            if (resumeId && publicEditToken) {
              await api.patch(
                `/resumes/public/${resumeId}`,
                { data: updatedData },
                { headers: { 'x-resume-edit-token': publicEditToken } },
              );
            }
          }}
          title="Revisar Currículo"
          saveLabel="Aplicar Alterações"
        />
      )}

      {/* Simples Paywall Modal */}
      {isPaywallOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h2 className="text-2xl font-bold mb-2">Desbloquear Currículo</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Por apenas <strong className="text-foreground">{formatCurrency(microSaasPrice)}</strong> você receberá imediatamente no e-mail <strong>{email}</strong>:
            </p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                Currículo em PDF em alta resolução
              </li>
              <li className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                Versão editável em DOCX (Word)
              </li>
              <li className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                Relatório completo de aderência (ATS Score)
              </li>
            </ul>
            <div className="space-y-3">
              <Button variant="brand" disabled={isCheckoutProcessing} className="w-full h-12 font-bold text-sm" onClick={handleStartCheckout}>
                {isCheckoutProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Pagar com Pix ou Cartão
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setIsPaywallOpen(false)}>
                Voltar para edição
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Sheet */}
      <IntegratedCheckoutSheet
        open={isCheckoutSheetOpen}
        onOpenChange={setIsCheckoutSheetOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />

      {/* Validating Payment Overlay */}
      {isValidatingPayment && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 text-center flex flex-col items-center">
            <Loader2 className="h-12 w-12 text-brand animate-spin mb-6" />
            <h2 className="text-xl font-bold mb-2">Validando Pagamento...</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Identificamos seu pagamento Pix/Cartão. Estamos preparando e gerando seu currículo oficial e análise ATS.
            </p>
            <p className="text-xs text-brand animate-pulse">
              Isso leva apenas alguns instantes. Não feche esta tela.
            </p>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 mb-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Acesso Liberado! 🎉</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Seu pagamento foi confirmado com sucesso. O currículo otimizado, a versão em Word (.docx) e o relatório ATS completo foram enviados para:
            </p>
            <div className="bg-white/5 border border-border/50 rounded-xl p-3 mb-8 font-medium text-foreground">
              {email}
            </div>
            <div className="space-y-3">
              <Button
                variant="brand"
                className="w-full h-12 font-bold text-sm"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                }}
              >
                Voltar para o Editor
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
