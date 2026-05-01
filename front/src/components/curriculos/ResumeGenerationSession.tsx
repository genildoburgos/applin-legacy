'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import AuthInterruptionModal from '@/components/curriculos/AuthInterruptionModal';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { buildDraftFileMeta } from '@/lib/draftStorage';

export default function ResumeGenerationSession() {
  const flow = useCurriculosFlowStore();
  const auth = useAuthStore();
  const router = useRouter();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && Boolean(flow.file || flow.rawText.trim());
  }, [flow.file, flow.jobDescription, flow.rawText]);

  const startFlow = async () => {
    if (!canSubmit) {
      flow.setError('Informe a vaga e envie seu currículo em PDF/DOCX ou cole o texto para continuar.');
      return;
    }

    flow.setError(null);
    flow.setFsmState('ANALYZING');
    flow.persistDraft();

    if (!auth.user) {
      flow.setFsmState('AUTH_PENDING');
      flow.setShouldResumeAfterAuth(true, null);
      flow.persistDraft();
      setIsAuthModalOpen(true);
      return;
    }

    // Se já está autenticado, vai para o app para gerar
    router.push('/app');
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      flow.setFileState(null, null);
      flow.persistDraft();
      return;
    }
    const meta = await buildDraftFileMeta(flow.draftId, file);
    flow.setFileState(file, meta);
    flow.setDraftFields({ sourceMode: 'file' });
    flow.persistDraft();
  };

  const handleSourceModeChange = (mode: 'file' | 'rawText') => {
    flow.setDraftFields({ sourceMode: mode });
    flow.persistDraft();
  };

  const handleRawTextChange = (text: string) => {
    flow.setDraftFields({ rawText: text });
    flow.persistDraft();
  };

  const handleEmailLogin = async (email: string, senha: string) => {
    await auth.login({ email, senha });
    flow.setShouldResumeAfterAuth(true, 'email');
    flow.persistDraft();
    router.push('/app');
  };

  useEffect(() => {
    setMounted(true);
    void flow.hydrateFromStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!mounted) {
    return (
      <section className="relative overflow-hidden border-b border-border bg-background pb-10 pt-32 min-h-[600px]">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <div className="h-32" />
          <div className="h-10 w-64 bg-muted animate-pulse rounded mx-auto mb-6" />
          <div className="h-6 w-96 bg-muted animate-pulse rounded mx-auto" />
        </div>
      </section>
    );
  }

  return (
    <>
      <section id="gerar" className="relative overflow-hidden border-b border-border bg-background pb-10 pt-32">
        <div className="pointer-events-none absolute left-[-10%] top-[-15%] h-[420px] w-[420px] rounded-full bg-brand/5 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[45%_55%]">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="flex flex-col items-start text-left"
              >
                <h1 className="mb-6 max-w-[14ch] text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:max-w-none md:text-5xl lg:text-6xl">
                  Adapte seu currículo para <span className="text-brand">qualquer vaga</span> em segundos.
                </h1>

                <p className="mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                  Cole a vaga, envie seu currículo e deixe a IA fazer o resto.
                </p>
                <div className="flex w-full flex-col items-start gap-4">
                  {/* <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-brand" />
                    Não precisa reescrever tudo do zero
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-brand" />
                    Preview fiel antes de exportar
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-brand" />
                    Edição antes do PDF final
                  </div> */}

                  <div className="flex w-full flex-col items-center gap-6 pt-6 sm:w-auto sm:flex-row">
                    <Link
                      href="#como-funciona"
                      className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground/60 transition-colors duration-300 hover:text-foreground"
                    >
                      Veja como funciona <span className="text-lg leading-none">↓</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="flex flex-col items-center lg:items-end">
              <GuidedHeroForm
                jobDescription={flow.jobDescription}
                rawText={flow.rawText}
                sourceMode={flow.sourceMode}
                fileName={flow.sourceFileMeta?.name ?? null}
                targetLanguage={flow.targetLanguage}
                isPaidUser={auth.isPaidUser}
                isSubmitting={flow.fsmState === 'ANALYZING'}
                onJobDescriptionChange={(value) => {
                  flow.setDraftFields({ jobDescription: value });
                  flow.persistDraft();
                }}
                onRawTextChange={handleRawTextChange}
                onTargetLanguageChange={(value) => {
                  flow.setDraftFields({ targetLanguage: value });
                  flow.persistDraft();
                }}
                onSourceModeChange={handleSourceModeChange}
                onFileChange={handleFileChange}
                onSubmit={() => void startFlow()}
              />

              {flow.error ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 w-full max-w-[560px] rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-center gap-3"
                >
                  <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                  <p className="text-xs font-medium text-destructive">
                    {flow.error}
                  </p>
                </motion.div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <AuthInterruptionModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        onEmailLogin={handleEmailLogin}
      />
    </>
  );
}
