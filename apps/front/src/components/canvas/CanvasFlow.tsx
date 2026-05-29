'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Sparkles, AlertCircle, Loader2, CheckCircle2, ExternalLink, X, ArrowRight, Copy } from 'lucide-react';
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
  preferenceId?: string;
  orderId?: string;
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

const PENDING_ORDER_KEY = 'applin_pending_order_id';
const CANVAS_STATE_KEY = 'applin_canvas_resume_state';
const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  analysisData: import('@/types').ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  savedAt: number;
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
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  // Tela intermediária: pedido criado, aguardando usuário ir ao MP
  const [readyCheckout, setReadyCheckout] = useState<{ initPoint: string; orderId: string } | null>(null);
  const [copiedOrderLink, setCopiedOrderLink] = useState(false);
  // Indica que o estado foi restaurado do cache (mostra aviso ao usuário)
  const [restoredFromCache, setRestoredFromCache] = useState(false);

  const { config } = useBillingCatalog();
  const microSaasPrice = config?.microSaasPrice ?? 9.90;

  // Restaura currículo gerado do localStorage ao montar (persiste entre F5 e navegações)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Restaura orderId pendente
    const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);
    if (savedOrderId) setPendingOrderId(savedOrderId);

    // Restaura estado do currículo gerado
    try {
      const raw = localStorage.getItem(CANVAS_STATE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as CanvasPersistedState;
      // Verifica expiração de 24h
      if (!parsed.savedAt || Date.now() - parsed.savedAt > CANVAS_STATE_TTL_MS) {
        localStorage.removeItem(CANVAS_STATE_KEY);
        return;
      }
      // Restaura todos os campos
      if (parsed.email) setEmail(parsed.email);
      if (parsed.resumeId) setResumeId(parsed.resumeId);
      if (parsed.publicEditToken) setPublicEditToken(parsed.publicEditToken);
      if (parsed.previewData) setPreviewData(parsed.previewData);
      if (parsed.analysisData) setAnalysisData(parsed.analysisData);
      if (parsed.selectedTemplate) setSelectedTemplate(parsed.selectedTemplate);
      if (parsed.targetLanguage) setTargetLanguage(parsed.targetLanguage);
      setRestoredFromCache(true);
    } catch {
      localStorage.removeItem(CANVAS_STATE_KEY);
    }
  }, []);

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
    
    if (!isIframe && (status === 'success' || status === 'pending' || status === 'failure')) {
      const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);

      // Redireciona para a tela oficial de pedido com status se tiver o ID salvo
      if (savedOrderId) {
        const suffix = status === 'failure' ? '?status=failure' : '';
        router.replace(`/pedido/${savedOrderId}${suffix}`);
        return;
      }

      // Limpa query params do MP da barra de endereços (caso de fallback)
      const newParams = new URLSearchParams(window.location.search);
      ['payment_status','payment_id','collection_id','collection_status','status',
       'external_reference','payment_type','merchant_order_id','preference_id'].forEach(p => newParams.delete(p));
      const queryStr = newParams.toString();
      router.replace(`/canvas${queryStr ? `?${queryStr}` : ''}`, { scroll: false });

      // Fallback: se não tiver orderId (edge case), mostra success modal
      if (status === 'success') {
        sessionStorage.removeItem('applin_checkout_canvas_state');
        setIsSuccessModalOpen(true);
      } else if (status === 'failure') {
        sessionStorage.removeItem('applin_checkout_canvas_state');
        alert('O pagamento não pôde ser processado. Por favor, tente novamente.');
      }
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
      formData.append('selectedTemplate', selectedTemplate);

      // Chamada para o novo endpoint público
      const { data } = await api.post<PublicGenerateResponse>('/resumes/public/generate', formData);
      
      setResumeId(data.resumeId);
      setPreviewData(data.previewData);
      setAnalysisData(data.analysis ?? null);
      setPublicEditToken(data.publicEditToken ?? null);

      // Persiste o estado gerado no localStorage (24h)
      // Impede que o usuário perca o currículo ao trocar de página, dar F5 ou ir ao MP
      try {
        const stateToSave: CanvasPersistedState = {
          email,
          resumeId: data.resumeId,
          publicEditToken: data.publicEditToken ?? '',
          previewData: data.previewData,
          analysisData: data.analysis ?? null,
          selectedTemplate,
          targetLanguage,
          savedAt: Date.now(),
        };
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(stateToSave));
      } catch {
        // localStorage cheio ou indisponível: ignora silenciosamente
      }
      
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

      if (data.orderId && data.initPoint) {
        // Persiste o orderId no localStorage ANTES de qualquer redirect
        localStorage.setItem(PENDING_ORDER_KEY, data.orderId);
        setPendingOrderId(data.orderId);
        // Fecha o paywall e mostra a tela intermediária com o link do pedido
        setIsPaywallOpen(false);
        setReadyCheckout({ initPoint: data.initPoint, orderId: data.orderId });
      } else {
        // Fallback: redireciona direto se a resposta não tiver orderId
        window.location.href = data.initPoint;
      }
    } catch (err: unknown) {
      const apiError = toApiError(err);
      alert(apiError.response?.data?.message || 'Erro ao abrir pagamento.');
    } finally {
      setIsCheckoutProcessing(false);
    }
  };

  const handleGoToMP = () => {
    if (!readyCheckout) return;
    window.location.href = readyCheckout.initPoint;
  };

  const handleCopyOrderLink = async () => {
    if (!readyCheckout) return;
    const link = `${window.location.origin}/pedido/${readyCheckout.orderId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedOrderLink(true);
      setTimeout(() => setCopiedOrderLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDismissPendingOrder = () => {
    localStorage.removeItem(PENDING_ORDER_KEY);
    setPendingOrderId(null);
  };

  // Descarta o currículo gerado e volta para o formulário inicial
  const handleStartOver = () => {
    localStorage.removeItem(CANVAS_STATE_KEY);
    localStorage.removeItem(PENDING_ORDER_KEY);
    setResumeId(null);
    setPreviewData(null);
    setAnalysisData(null);
    setPublicEditToken(null);
    setRestoredFromCache(false);
    setPendingOrderId(null);
    setReadyCheckout(null);
    setIsPaywallOpen(false);
    setEmail('');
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
            {/* Badge de estado restaurado do cache */}
            {restoredFromCache && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-green-500/20 bg-green-500/5 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-green-500 shrink-0" />
                  <span className="text-xs text-green-700 dark:text-green-400">
                    Currículo recuperado · <span className="font-medium">Seus dados foram salvos automaticamente</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0 underline underline-offset-2"
                >
                  Gerar novo
                </button>
              </div>
            )}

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
                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1 underline underline-offset-2"
                  >
                    Descartar e gerar novo currículo
                  </button>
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
      <div className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto">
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
            onTemplateChange={(template) => {
              setSelectedTemplate(template);
              try {
                const saved = localStorage.getItem(CANVAS_STATE_KEY);
                if (saved) {
                  const parsed = JSON.parse(saved);
                  parsed.selectedTemplate = template;
                  localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
                }
              } catch (e) {
                console.error(e);
              }
            }}
            onSaveEdit={async (updatedData) => {
              setPreviewData(updatedData);
              if (resumeId && publicEditToken) {
                try {
                  await api.patch(
                    `/resumes/public/${resumeId}`,
                    { data: updatedData },
                    { headers: { 'x-resume-edit-token': publicEditToken } },
                  );
                  const saved = localStorage.getItem(CANVAS_STATE_KEY);
                  if (saved) {
                    const parsed = JSON.parse(saved);
                    parsed.previewData = updatedData;
                    localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
                  }
                } catch (err: unknown) {
                  console.error('Failed to save edited resume publicly:', err);
                  alert('Erro ao salvar as alterações no servidor. Suas alterações foram aplicadas apenas localmente.');
                }
              }
            }}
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
            if (resumeId && publicEditToken) {
              try {
                await api.patch(
                  `/resumes/public/${resumeId}`,
                  { data: updatedData },
                  { headers: { 'x-resume-edit-token': publicEditToken } },
                );
                const saved = localStorage.getItem(CANVAS_STATE_KEY);
                if (saved) {
                  const parsed = JSON.parse(saved);
                  parsed.previewData = updatedData;
                  localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
                }
              } catch (err: unknown) {
                console.error('Failed to save edited resume publicly:', err);
                alert('Erro ao salvar as alterações no servidor. Suas alterações foram aplicadas apenas localmente.');
              }
            }
          }}
          title="Revisar Currículo"
          saveLabel="Aplicar Alterações"
        />
      )}

      {/* Paywall Modal — Passo 1: oferta */}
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
                {isCheckoutProcessing ? 'Preparando pagamento...' : 'Pagar com Pix ou Cartão'}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setIsPaywallOpen(false)} disabled={isCheckoutProcessing}>
                Voltar para edição
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tela intermediária — Passo 2: pedido criado, aguardando ir ao MP */}
      {readyCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 mb-3">
                <CheckCircle2 className="h-7 w-7 text-brand" />
              </div>
              <h2 className="text-xl font-bold">Pedido criado!</h2>
              <p className="text-sm text-muted-foreground">
                Você será redirecionado para o Mercado Pago para finalizar o pagamento.
              </p>
            </div>

            {/* Caixa de destaque: link do pedido */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                ⚠️ Importante — Pix
              </p>
              <p className="text-sm text-foreground/80">
                Após pagar o Pix, o Mercado Pago <strong>pode não redirecionar automaticamente</strong>. Use este link para ver seu currículo:
              </p>
              <div className="flex items-center gap-2 rounded-lg bg-background border border-border px-3 py-2">
                <a
                  href={`/pedido/${readyCheckout.orderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-xs font-mono text-brand truncate hover:underline"
                >
                  {typeof window !== 'undefined' ? `${window.location.origin}/pedido/${readyCheckout.orderId}` : `/pedido/${readyCheckout.orderId}`}
                </a>
                <button
                  type="button"
                  onClick={handleCopyOrderLink}
                  className="shrink-0 rounded-md p-1.5 hover:bg-muted transition-colors"
                  title="Copiar link"
                >
                  {copiedOrderLink
                    ? <CheckCircle2 size={14} className="text-green-500" />
                    : <Copy size={14} className="text-muted-foreground" />
                  }
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Salve ou copie este link. Também enviaremos os arquivos para <strong>{email}</strong>.
              </p>
            </div>

            {/* Botão principal */}
            <Button
              variant="brand"
              className="w-full h-12 font-bold text-sm gap-2"
              onClick={handleGoToMP}
            >
              Ir para o Mercado Pago
              <ArrowRight size={16} />
            </Button>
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

      {/* Banner de pedido pendente — aparece se o usuário retornar ao canvas sem ter visitado /pedido */}
      {pendingOrderId && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 backdrop-blur-md px-4 py-3 shadow-xl">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                Você tem um pagamento em andamento
              </p>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                Clique para ver o status e baixar seu currículo.
              </p>
            </div>
            <a
              href={`/pedido/${pendingOrderId}`}
              onClick={handleDismissPendingOrder}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-2 text-xs font-bold text-white transition-colors shrink-0"
            >
              Ver pedido
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={handleDismissPendingOrder}
              className="rounded-lg p-1 text-amber-600/60 hover:text-amber-700 transition-colors shrink-0"
              aria-label="Dispensar"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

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
