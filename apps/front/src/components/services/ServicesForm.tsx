'use client';

import { useCallback, useState } from 'react';
import { FileText, Upload, CheckCircle2 } from 'lucide-react';
import { useBillingRegion } from '@/hooks/useBillingRegion';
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

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ResumeSource = 'file' | 'text';
type ServicesLanguage = 'pt' | 'en' | 'es';
type ServicesTemplate = 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';

export default function ServicesForm() {
  const billingRegion = useBillingRegion();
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = useCallback((nextFile: File | undefined) => {
    setFileError(null);
    if (!nextFile) {
      setFile(null);
      return;
    }

    const extension = nextFile.name.slice(nextFile.name.lastIndexOf('.')).toLowerCase();
    if (nextFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setFileError('O arquivo precisa ter no máximo 5 MB.');
      return;
    }
    if (!ALLOWED_EXTENSIONS.includes(extension) || !ALLOWED_MIME_TYPES.includes(nextFile.type)) {
      setFile(null);
      setFileError('Envie um arquivo PDF, DOC ou DOCX.');
      return;
    }
    setFile(nextFile);
    setRawText('');
  }, []);

  const validate = useCallback((): boolean => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Informe um e-mail válido para receber seus materiais.');
      return false;
    }
    if (source === 'file' && !file) {
      setError('Envie seu currículo para continuar.');
      return false;
    }
    if (source === 'text' && rawText.trim().length < 40) {
      setError('Cole pelo menos 40 caracteres do seu currículo.');
      return false;
    }
    if (!profession.trim()) {
      setError('Informe a profissão ou área desejada.');
      return false;
    }
    if (hasJob && jobDescription.trim().length < 10) {
      setError('Cole a descrição da vaga ou escolha “não tenho uma vaga agora”.');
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

      trackEvent('checkout_started', { planId, origin: 'servicos', billingRegion });

      const checkout = await billingService.createPublicCheckout(
        email,
        draft.draftId,
        draft.publicEditToken,
        '/pagamento/retorno',
        undefined,
        undefined,
        undefined,
        undefined,
        billingRegion,
        targetLanguage,
        attribution,
        undefined,
        undefined,
        planId,
      );

      window.location.assign(checkout.initPoint);
    } catch (requestError) {
      console.error('Failed to prepare services checkout', requestError);
      setError('Não foi possível preparar o pagamento. Confira os dados e tente novamente.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Serviços Applin</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Prepare seus materiais para a próxima oportunidade</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Envie suas informações uma única vez. Escolha o serviço, faça o pagamento e receba os materiais no seu e-mail.
        </p>
      </div>

      <form className="mt-8 space-y-6" onSubmit={(event) => { event.preventDefault(); handleOpenPlans(); }}>
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">1</span>
            <div><h2 className="text-lg font-bold">Seus dados</h2><p className="text-xs text-muted-foreground">Usaremos o e-mail para enviar e recuperar sua entrega.</p></div>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <Label htmlFor="services-email">Seu e-mail</Label>
              <Input id="services-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@email.com" className="mt-2 h-11" autoComplete="email" />
            </div>
            <div>
              <Label>Seu currículo</Label>
              <div className="mt-2 flex rounded-xl border border-border bg-muted/30 p-1 text-sm">
                <button type="button" className={`flex-1 rounded-lg px-3 py-2 font-semibold ${source === 'file' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`} onClick={() => setSource('file')}>Enviar arquivo</button>
                <button type="button" className={`flex-1 rounded-lg px-3 py-2 font-semibold ${source === 'text' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`} onClick={() => setSource('text')}>Colar texto</button>
              </div>
              {source === 'file' ? (
                <label htmlFor="services-file" className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-border p-4 transition hover:border-brand">
                  <Upload className="h-5 w-5 text-brand" aria-hidden="true" />
                  <span className="min-w-0 text-sm"><span className="block font-semibold">{file ? file.name : 'Escolha seu currículo'}</span><span className="block text-xs text-muted-foreground">PDF, DOC ou DOCX · até 5 MB</span></span>
                  <input id="services-file" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={(event) => handleFileChange(event.target.files?.[0])} />
                </label>
              ) : (
                <Textarea value={rawText} onChange={(event) => setRawText(event.target.value)} placeholder="Cole aqui o texto do seu currículo" className="mt-3 min-h-44" />
              )}
              {fileError && <p className="mt-2 text-xs font-semibold text-destructive">{fileError}</p>}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">2</span><div><h2 className="text-lg font-bold">Vaga desejada</h2><p className="text-xs text-muted-foreground">A descrição ajuda a direcionar os materiais para a oportunidade.</p></div></div>
          <div className="mt-6 space-y-4">
            <div><Label htmlFor="services-profession">Profissão ou área desejada</Label><Input id="services-profession" value={profession} onChange={(event) => setProfession(event.target.value)} placeholder="Ex.: Assistente administrativo" className="mt-2 h-11" /></div>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/70 p-3 text-sm"><input type="checkbox" checked={!hasJob} onChange={(event) => setHasJob(!event.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" /><span><span className="block font-semibold">Não tenho uma vaga agora</span><span className="block text-xs text-muted-foreground">Vamos usar sua profissão como direção.</span></span></label>
            {hasJob && <Textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Cole aqui a descrição da vaga" className="min-h-36" />}
          </div>
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">3</span><div><h2 className="text-lg font-bold">Preferências</h2><p className="text-xs text-muted-foreground">Você poderá escolher o serviço logo depois.</p></div></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="services-language">Idioma dos materiais</Label><select id="services-language" value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value as ServicesLanguage)} className="mt-2 h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm"><option value="pt">Português</option><option value="en">Inglês</option><option value="es">Espanhol</option></select></div>
            <div><Label htmlFor="services-template">Modelo do currículo</Label><select id="services-template" value={selectedTemplate} onChange={(event) => setSelectedTemplate(event.target.value as ServicesTemplate)} className="mt-2 h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm"><option value="harvard">Harvard</option><option value="minimalist">Minimalista</option><option value="professional">Profissional</option><option value="linkedin">LinkedIn</option><option value="modern">Moderno</option></select></div>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-center text-sm font-semibold text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="h-12 w-full rounded-xl text-sm font-bold sm:mx-auto sm:flex sm:max-w-sm">Ver serviços e contratar</Button>
        <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />Pagamento único. A entrega será enviada para o seu e-mail.</p>
      </form>

      <ServicePlanModal open={plansOpen} hasJob={hasJob} isSubmitting={isSubmitting} onOpenChange={setPlansOpen} onSelect={(planId) => void handlePlanSelect(planId)} />
      <p className="mt-8 text-center text-xs text-muted-foreground"><FileText className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Você não precisa criar uma senha para contratar.</p>
    </div>
  );
}
