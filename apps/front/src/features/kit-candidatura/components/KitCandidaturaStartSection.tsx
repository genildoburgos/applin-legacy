'use client';

import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useKitCandidaturaFlow } from '../hooks/useKitCandidaturaFlow';
import { validateEmail } from '../lib/validation';
import { EMAIL_MAX_LENGTH } from '../lib/constants';
import { KitCandidaturaModal } from './KitCandidaturaModal';

export function KitCandidaturaStartSection() {
  const {
    email,
    emailError,
    showResumePrompt,
    setEmail,
    handleEmailSubmit,
    handleResumeExisting,
    handleStartNew,
  } = useKitCandidaturaFlow();

  const isValid = validateEmail(email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleEmailSubmit(email);
  };

  return (
    <>
      <section id="kit-start" className="mx-auto mt-10 mb-8 max-w-7xl px-6">
        <div className="relative grid grid-cols-1 gap-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm md:p-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-10">
          {/* Left column — info */}
          <div className="flex flex-col justify-center gap-5 lg:gap-7">
            <span className="inline-flex w-fit rounded-full bg-brand/10 px-4 py-1 text-sm font-semibold text-brand">
              Kit Candidatura
            </span>

            <div className="space-y-2.5">
              <h2 className="text-3xl font-bold text-brand md:text-4xl">
                Comece seu Kit Candidatura
              </h2>
              <p className="text-base leading-7 text-slate-600 md:text-[1.05rem]">
                Informe seu e-mail para iniciar. Você receberá um currículo otimizado por IA,
                carta de apresentação, mensagens para recrutadores e roteiro de entrevista.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <Shield size={15} className="shrink-0 text-brand" />
                <span>
                  Seus dados são utilizados apenas para gerar o kit. Não compartilhamos com terceiros.
                </span>
              </p>
            </div>
          </div>

          {/* Right column — form */}
          <div className="rounded-3xl border border-slate-200/80 bg-slate-50/85 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] md:p-6 lg:p-7">
            {/* Resume existing session prompt */}
            {showResumePrompt && (
              <div className="rounded-lg border border-brand/30 bg-brand/5 p-4">
                <p className="text-sm font-medium text-slate-900">
                  Você tem um rascunho em andamento. Deseja continuar de onde parou?
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={handleResumeExisting}
                    className="bg-brand text-brand-foreground hover:bg-brand/90"
                    size="sm"
                  >
                    Continuar rascunho
                  </Button>
                  <Button
                    onClick={handleStartNew}
                    variant="outline"
                    size="sm"
                  >
                    Começar novo
                  </Button>
                </div>
              </div>
            )}

            {/* Email form */}
            {!showResumePrompt && (
              <form onSubmit={handleSubmit}>
                <div className="mb-5 md:mb-6">
                  <label
                    htmlFor="start-email"
                    className="mb-2 block text-[0.95rem] font-semibold text-slate-900"
                  >
                    Informe seu e-mail pessoal
                  </label>

                  <Input
                    id="start-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={EMAIL_MAX_LENGTH}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    className="h-12 rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-none placeholder:text-slate-500 hover:border-slate-400 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
                  />

                  {emailError && (
                    <p className="mt-2 text-sm text-destructive">{emailError}</p>
                  )}

                  <p className="mt-2 text-sm leading-5 text-slate-600">
                    Usaremos este e-mail para enviar seu Kit Candidatura completo.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={!isValid}
                  className="h-12 w-full font-bold bg-brand text-brand-foreground shadow-[0_6px_14px_rgba(var(--brand-rgb,217,154,0),0.22)] hover:bg-brand/90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                >
                  Iniciar Kit Candidatura
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Modal rendered at page level */}
      <KitCandidaturaModal />
    </>
  );
}
