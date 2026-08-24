'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  FileText,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Eye,
  Lock,
  Clock,
  Mail,
  Sparkles,
  Check,
} from 'lucide-react';
import { getAttributionSnapshot } from '@/lib/attribution';
import { billingService } from '@/services/billing.service';
import { publicDraftService } from '@/services/public-draft.service';
import { trackEvent } from '@/lib/analytics';
import type { PlanId } from '@/lib/billing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ServicePlanModal } from './ServicePlanModal';
import { ServicePreviewModal } from './ServicePreviewModal';
import SkeletonPreview from '@/components/curriculos/preview/SkeletonPreview';
import {
  loadServicesFormDraft,
  loadDraftFile,
  saveServicesFormDraft,
  saveDraftFile,
} from '@/lib/recovery/formRecovery';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ResumeSource = 'file' | 'text';
type ServicesLanguage = 'pt' | 'en' | 'es';
type ServicesTemplate = 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';

const TESTIMONIALS = [
  {
    name: 'Genildo Burgos',
    role: 'Criador do Applin',
    text: 'Criei a Applin para resolver a necessidade de adaptar o currículo com precisão para cada vaga. É a mesma ferramenta que utilizo em todas as minhas candidaturas.',
    image: '/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png',
  },
  {
    name: 'Gabriel Silva',
    role: 'Desenvolvedor de Software',
    text: 'A ferramenta organizou meus cursos, projetos e atividades acadêmicas em um formato profissional e legível para sistemas de recrutamento.',
    image: '/testimonials/prova-applin/gabriel-silva-desenvolvedor-de-software.jpeg',
  },
  {
    name: 'Dimas Casemiro',
    role: 'Desenvolvedor Backend',
    text: 'O texto do meu currículo ficou perfeitamente alinhado às exigências da vaga. Me deu muito mais segurança para enviar o material.',
    image: '/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg',
  },
  {
    name: 'Vitor Silvestre',
    role: 'Estagiário de Engenharia de Dados',
    text: 'Percebi os termos essenciais que faltavam no meu currículo. O relatório indicou exatamente o que priorizar no resumo e nas experiências.',
    image: '/testimonials/prova-applin/vitor-silvestre-estagiagio-engenharia-de-dados.jpeg',
  },
  {
    name: 'Paula Andreza',
    role: 'Engenheira de Alimentos',
    text: 'Eu estava em transição de carreira e meu currículo tinha focos genéricos. A Applin me ajudou a conectar minha trajetória anterior com os requisitos da nova vaga.',
    image: '/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg',
  },
  {
    name: 'Patricia Paz',
    role: 'Professora de Educação Física',
    text: 'Consegui organizar minhas aulas, projetos e qualificações em uma estrutura extremamente clara e profissional. Foi fundamental na minha candidatura.',
    image: '/testimonials/prova-applin/Patricia-Paz-Professora-Educação-Fisica.jpg',
  },
  {
    name: 'Camila Rocha',
    role: 'Assistente Administrativo',
    text: 'Quem usa a Gupy sabe a frustração que é enviar dezenas de currículos e só receber reprovação automática. O jogo mudou quando usei o Applin para ajustar as palavras-chave exigidas. Passei da triagem e me ligaram para a entrevista!',
    image: '/testimonials/camila-r.webp',
  },
  {
    name: 'Mariana V.',
    role: 'Transição de Carreira',
    text: 'Eu estava perdida tentando mudar de área e meu currículo antigo não chamava atenção. Com o Applin, consegui mostrar o que eu já sabia fazer de um jeito que a nova área pedia!',
    image: '/testimonials/marina-v.jpg',
  },
  {
    name: 'André F.',
    role: 'Engenheiro de Processos',
    text: 'O relatório de compatibilidade apontou pontos fracos que eu nem imaginava no meu currículo. Corrigi a formatação e as palavras-chave e recebi retorno em 3 dias.',
    image: '/testimonials/andre-f.webp',
  },
  {
    name: 'Lucas M.',
    role: 'Analista de Suporte TI',
    text: 'A formatação ATS Safe em coluna única garantiu que meu currículo fosse lido sem erros nos portais de vaga. Excelente resultado.',
    image: '/testimonials/lucas-m.webp',
  },
  {
    name: 'Juliana A.',
    role: 'Coordenadora de RH',
    text: 'Como profissional de RH, sei como os sistemas de triagem filtram candidatos. O Applin gera uma estrutura impecável que passa com facilidade no filtro inicial.',
    image: '/testimonials/juliana-a.webp',
  },
  {
    name: 'Caroline N.',
    role: 'Especialista em Marketing',
    text: 'A adaptação rápida para cada vaga me economizou horas de trabalho. Recomendo para quem quer candidaturas mais estratégicas.',
    image: '/testimonials/caroline-n.webp',
  },
];

export default function ServicesForm() {
  const [email, setEmail] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [source, setSource] = useState<ResumeSource>('file');
  const [jobDescription, setJobDescription] = useState('');
  const [hasJob, setHasJob] = useState(true);
  const [profession, setProfession] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<ServicesLanguage>('pt');
  const [selectedTemplate, setSelectedTemplate] = useState<ServicesTemplate>('harvard');
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [plansOpen, setPlansOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);

  // Restore draft state automatically
  useEffect(() => {
    setMounted(true);
    async function restoreDraft() {
      const draft = loadServicesFormDraft();
      if (draft) {
        if (draft.email) setEmail(draft.email);
        if (draft.profession) setProfession(draft.profession);
        if (draft.jobDescription) setJobDescription(draft.jobDescription);
        if (typeof draft.hasJob === 'boolean') setHasJob(draft.hasJob);
        if (draft.selectedLanguage && ['pt', 'en', 'es'].includes(draft.selectedLanguage)) {
          setTargetLanguage(draft.selectedLanguage as ServicesLanguage);
        }
        if (
          draft.selectedTemplate &&
          ['harvard', 'minimalist', 'professional', 'linkedin', 'modern'].includes(draft.selectedTemplate)
        ) {
          setSelectedTemplate(draft.selectedTemplate as ServicesTemplate);
        }
        if (draft.rawText) {
          setRawText(draft.rawText);
          setSource('text');
        }
      }

      const restoredFile = await loadDraftFile();
      if (restoredFile) {
        setFile(restoredFile);
        setSource('file');
      }
    }
    void restoreDraft();
  }, []);

  // Save form draft on changes
  useEffect(() => {
    if (!mounted) return;
    saveServicesFormDraft({
      email,
      profession,
      jobDescription,
      hasJob,
      selectedLanguage: targetLanguage,
      selectedTemplate,
      rawText,
      sourceMode: source === 'file' ? 'upload' : 'text',
    });
  }, [email, profession, jobDescription, hasJob, targetLanguage, selectedTemplate, rawText, source, mounted]);

  const handleFileChange = useCallback(
    (nextFile: File | undefined) => {
      setFileError(null);
      if (!nextFile) {
        setFile(null);
        return;
      }

      const extension = nextFile.name.slice(nextFile.name.lastIndexOf('.')).toLowerCase();
      const isImage = extension === '.png' || extension === '.jpg' || extension === '.jpeg' || nextFile.type.startsWith('image/');

      if (nextFile.size > MAX_FILE_SIZE) {
        setFile(null);
        setFileError('O arquivo excede o limite de 5 MB.');
        return;
      }
      if (!ALLOWED_EXTENSIONS.includes(extension) && !ALLOWED_MIME_TYPES.includes(nextFile.type) && !isImage) {
        setFile(null);
        setFileError('Formato inválido. Envie um arquivo PDF, Word (DOC/DOCX) ou Imagem (PNG/JPG).');
        return;
      }

      setFile(nextFile);
      void saveDraftFile(nextFile);

      if (isImage) {
        setIsOcrProcessing(true);
        import('@/services/ocr.service')
          .then(({ ocrService }) => ocrService.extractText(nextFile, targetLanguage))
          .then((extractedText) => {
            if (extractedText && extractedText.trim().length > 10) {
              setRawText(extractedText.trim());
            }
          })
          .catch((ocrErr) => {
            console.warn('Silent OCR fallback note:', ocrErr);
          })
          .finally(() => {
            setIsOcrProcessing(false);
          });
      }
    },
    [targetLanguage]
  );

  const validate = useCallback((): boolean => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Informe um endereço de e-mail válido.');
      return false;
    }
    if (source === 'file' && !file) {
      setError('Selecione o arquivo do seu currículo.');
      return false;
    }
    if (source === 'text' && rawText.trim().length < 40) {
      setError('Cole o conteúdo do seu currículo (mínimo de 40 caracteres).');
      return false;
    }
    if (!profession.trim()) {
      setError('Informe a sua profissão ou área de atuação.');
      return false;
    }
    if (hasJob && jobDescription.trim().length < 10) {
      setError('Cole a descrição da vaga desejada ou marque a opção informando que não possui a vaga agora.');
      return false;
    }
    setError(null);
    return true;
  }, [email, file, hasJob, jobDescription, profession, rawText, source]);

  const handleOpenPlans = () => {
    if (validate()) setPlansOpen(true);
  };

  const handlePlanSelect = async (planId: PlanId) => {
    if (isSubmitting || !validate()) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const attribution = getAttributionSnapshot();
      const draft = await publicDraftService.create({
        email,
        file: source === 'file' ? file : null,
        rawText: source === 'text' ? rawText : undefined,
        jobDescription: hasJob ? jobDescription : '',
        profession,
        targetLanguage,
        selectedTemplate,
        hasJob,
        attribution,
      });

      trackEvent('checkout_started', { planId, origin: 'servicos' });

      const checkout = await billingService.createPublicCheckout({
        email,
        resumeId: draft.draftId,
        publicEditToken: draft.publicEditToken,
        returnUrl: '/pagamento/retorno',
        uiLanguage: targetLanguage,
        attribution,
        planId,
      });

      window.location.assign(checkout.initPoint);
    } catch (requestError) {
      console.error('Failed to prepare services checkout', requestError);
      setError('Não foi possível iniciar o pagamento. Por favor, verifique os dados e tente novamente.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      {/* Header */}
      <div className="space-y-2 text-left sm:text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
          Solicitação de Serviço para Currículo
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl sm:mx-auto">
          Preencha as informações do seu currículo e da vaga desejada. Veja a prévia em tempo real e escolha o Kit de Candidatura ideal para receber no seu e-mail.
        </p>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Form (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <form
            className="space-y-6 rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-7"
            onSubmit={(event) => {
              event.preventDefault();
              handleOpenPlans();
            }}
          >
            {/* Section 1: Contact */}
            <div className="space-y-4 border-b border-border/60 pb-6">
              <h2 className="text-base font-bold text-foreground">1. Identificação e Contato</h2>

              <div>
                <Label htmlFor="services-email" className="text-xs font-semibold text-foreground">
                  Endereço de e-mail <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="services-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="seu.email@dominio.com"
                  className="mt-1.5 h-11 text-sm"
                  autoComplete="email"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Seus materiais em PDF, Word (.DOCX) e o Relatório de Compatibilidade serão entregues neste e-mail.
                </p>
              </div>
            </div>

            {/* Section 2: Current Resume File/Text */}
            <div className="space-y-4 border-b border-border/60 pb-6">
              <h2 className="text-base font-bold text-foreground">2. Currículo Atual</h2>

              <div className="flex rounded-lg border border-border bg-muted/40 p-1 text-xs font-medium">
                <button
                  type="button"
                  className={`flex-1 rounded-md py-2 transition ${
                    source === 'file' ? 'bg-card font-bold shadow-xs text-foreground' : 'text-muted-foreground'
                  }`}
                  onClick={() => setSource('file')}
                >
                  Enviar arquivo (PDF, Word ou Imagem)
                </button>
                <button
                  type="button"
                  className={`flex-1 rounded-md py-2 transition ${
                    source === 'text' ? 'bg-card font-bold shadow-xs text-foreground' : 'text-muted-foreground'
                  }`}
                  onClick={() => setSource('text')}
                >
                  Colar texto do currículo
                </button>
              </div>

              {source === 'file' ? (
                <div>
                  <label
                    htmlFor="services-file"
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-border p-4 transition hover:border-brand hover:bg-surface/50"
                  >
                    <div className="flex items-center gap-3">
                      <Upload className="h-5 w-5 text-muted-foreground shrink-0" />
                      <div className="text-xs">
                        <span className="block font-semibold text-foreground">
                          {file ? file.name : 'Clique para selecionar o arquivo do seu currículo'}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          Formatos aceitos: PDF, DOC, DOCX ou Imagem PNG/JPG (até 5 MB)
                        </span>
                      </div>
                    </div>
                    {file && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                  </label>
                  <input
                    id="services-file"
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
                    className="sr-only"
                    onChange={(event) => handleFileChange(event.target.files?.[0])}
                  />
                  {fileError && <p className="mt-1.5 text-xs font-semibold text-destructive">{fileError}</p>}
                  {isOcrProcessing && (
                    <p className="mt-1.5 text-xs font-medium text-brand animate-pulse">
                      ⚡ Lendo texto da imagem do currículo via OCR...
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <Textarea
                    value={rawText}
                    onChange={(event) => setRawText(event.target.value)}
                    placeholder="Cole aqui o texto do seu currículo atual..."
                    className="min-h-36 text-sm"
                  />
                </div>
              )}
            </div>

            {/* Section 3: Target Role / Job */}
            <div className="space-y-4 border-b border-border/60 pb-6">
              <h2 className="text-base font-bold text-foreground">3. Objetivo Profissional e Vaga</h2>

              <div>
                <Label htmlFor="services-profession" className="text-xs font-semibold text-foreground">
                  Profissão ou cargo desejado <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="services-profession"
                  value={profession}
                  onChange={(event) => setProfession(event.target.value)}
                  placeholder="Ex.: Assistente Administrativo, Desenvolvedor de Software, Gerente de Vendas"
                  className="mt-1.5 h-11 text-sm"
                />
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={!hasJob}
                    onChange={(event) => setHasJob(!event.target.checked)}
                    className="h-4 w-4 rounded-md accent-brand"
                  />
                  <span className="text-muted-foreground">Não tenho o texto de uma vaga específica no momento</span>
                </label>

                {hasJob && (
                  <div>
                    <Label htmlFor="services-job" className="text-xs font-semibold text-foreground">
                      Descrição completa da vaga <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="services-job"
                      value={jobDescription}
                      onChange={(event) => setJobDescription(event.target.value)}
                      placeholder="Cole aqui os requisitos e responsabilidades informados no anúncio da vaga..."
                      className="mt-1.5 min-h-32 text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: Format & Preferences */}
            <div className="space-y-4 pb-2">
              <h2 className="text-base font-bold text-foreground">4. Preferências do Material</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="services-template" className="text-xs font-semibold text-foreground">
                    Modelo visual do currículo
                  </Label>
                  <select
                    id="services-template"
                    value={selectedTemplate}
                    onChange={(event) => setSelectedTemplate(event.target.value as ServicesTemplate)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm font-medium focus:ring-2 focus:ring-brand/30"
                  >
                    <option value="harvard">Harvard (Padrão ATS Clássico - Recomendado)</option>
                    <option value="minimalist">Minimalista (Design Limpo e Direto)</option>
                    <option value="professional">Profissional (Corporativo e Executivo)</option>
                    <option value="linkedin">LinkedIn (Estrutura Focada em Redes)</option>
                    <option value="modern">Moderno (Design Contemporâneo)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="services-language" className="text-xs font-semibold text-foreground">
                    Idioma dos materiais
                  </Label>
                  <select
                    id="services-language"
                    value={targetLanguage}
                    onChange={(event) => setTargetLanguage(event.target.value as ServicesLanguage)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm font-medium focus:ring-2 focus:ring-brand/30"
                  >
                    <option value="pt">Português (Brasil)</option>
                    <option value="en">Inglês (English)</option>
                    <option value="es">Espanhol (Español)</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs font-semibold text-destructive">
                {error}
              </div>
            )}

            {/* Informative Security & Delivery Summary */}
            <div className="rounded-xl border border-border/80 bg-muted/30 p-4 text-xs space-y-2 text-muted-foreground">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                Informações sobre o serviço e entrega:
              </div>
              <ul className="space-y-1 pl-6 list-disc leading-relaxed">
                <li><strong>Entrega por E-mail:</strong> Seus materiais serão enviados em até 3 minutos após o pagamento.</li>
                <li><strong>Formatos inclusos:</strong> Você receberá o PDF pronto para envio e o arquivo Word (.DOCX) editável.</li>
                <li><strong>Pagamento único:</strong> Transação segura sem criação de assinatura mensal ou taxas ocultas.</li>
                <li><strong>Garantia de 7 dias:</strong> Satisfação garantida ou reembolso integral.</li>
              </ul>
            </div>

            <div className="pt-2 space-y-3">
              <Button type="submit" size="lg" className="h-12 w-full text-sm font-bold">
                Ver serviços e contratar
              </Button>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 font-medium hover:text-foreground transition underline underline-offset-4"
                >
                  <Eye className="h-3.5 w-3.5 text-brand" /> Ver exemplo do relatório e modelos entregues
                </button>
                <span className="flex items-center gap-1 text-[11px]">
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" /> Dados protegidos
                </span>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Live Resume Preview Panel (col-span-5) */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">Prévia em Tempo Real</h3>
                <p className="text-[11px] text-muted-foreground">Leitura dos dados do seu currículo</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600">
                <Sparkles className="h-3 w-3" /> Ao vivo
              </span>
            </div>

            {/* Live Skeleton Preview */}
            <SkeletonPreview
              hasResume={!!file || rawText.trim().length > 10}
              file={file}
              rawText={rawText}
              jobDescription={jobDescription}
            />

            {/* ATS Compatibility Checklist Card */}
            <div className="rounded-xl border border-border/60 bg-surface/50 p-3.5 space-y-2 text-xs">
              <p className="font-bold text-foreground flex items-center gap-1.5 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> O que é verificado no seu material:
              </p>
              <ul className="space-y-1.5 text-[11px] text-muted-foreground">
                <li className="flex items-start gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Estrutura 100% legível para Gupy, LinkedIn e robôs ATS</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Palavras-chave extraídas dos requisitos da vaga</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Arquivos PDF pronto + Word (.DOCX) editável inclusos</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Sober Real Testimonials Section */}
      <section className="space-y-4 pt-4 border-t border-border/60">
        <h2 className="text-lg font-bold text-foreground">Depoimentos de Profissionais</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="rounded-xl border border-border/70 bg-card p-4 space-y-2 text-xs">
              <p className="text-muted-foreground italic">“{item.text}”</p>
              <div className="flex items-center gap-2 border-t border-border/40 pt-2 font-medium">
                <div className="relative h-7 w-7 rounded-full overflow-hidden border border-border shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="28px" />
                </div>
                <div>
                  <span className="block font-bold text-foreground leading-none">{item.name}</span>
                  <span className="block text-[10px] text-muted-foreground">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Plan Selection Modal */}
      <ServicePlanModal
        open={plansOpen}
        hasJob={hasJob}
        isSubmitting={isSubmitting}
        onOpenChange={setPlansOpen}
        onSelect={(planId) => void handlePlanSelect(planId)}
      />

      {/* Demo Preview Modal */}
      <ServicePreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        onSelectServices={() => setPlansOpen(true)}
      />
    </div>
  );
}
