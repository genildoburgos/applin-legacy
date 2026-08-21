'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, FileText, Sparkles, Shield, Check, RefreshCw } from 'lucide-react';
import { useKitCandidaturaFlow } from '../../hooks/useKitCandidaturaFlow';
import { validateEmail } from '../../lib/validation';
import { EMAIL_MAX_LENGTH } from '../../lib/constants';

export function KitHeroAragon() {
  const {
    email,
    emailError,
    showResumePrompt,
    setEmail,
    handleEmailSubmit,
    handleResumeExisting,
    handleStartNew,
  } = useKitCandidaturaFlow();

  const [activePreviewTab, setActivePreviewTab] = useState<'cv' | 'letter' | 'interview'>('cv');
  const isValid = validateEmail(email);

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      handleEmailSubmit(email);
    }
  };

  return (
    <section
      id="kit-start"
      className="relative overflow-hidden bg-[#06101e] pt-12 pb-16 md:pt-18 md:pb-24 px-6 border-b border-slate-800/80"
    >
      {/* Background Hero Image with Opacity & Gradient Overlay (Enhanced exposure) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/profissionais-de-negócios-feliz-em-pé-em.webp"
          alt="Profissionais de diversas áreas e carreiras"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_20%] opacity-45 filter brightness-110 contrast-115"
        />
        {/* Dark Navy & Ambient Gradient Overlay to preserve text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06101e]/92 via-[#06101e]/65 to-[#06101e]/85" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06101e] via-transparent to-[#06101e]/60" />
      </div>

      {/* Ambient background glow effects */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-[#f5b700]/15 via-[#38bdf8]/10 to-transparent blur-3xl opacity-70 z-0" />
      <div className="pointer-events-none absolute top-1/3 -right-40 w-96 h-96 bg-[#38bdf8]/10 blur-3xl rounded-full z-0" />
      <div className="pointer-events-none absolute bottom-0 -left-40 w-96 h-96 bg-[#f5b700]/10 blur-3xl rounded-full z-0" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Headline, Value Proposition and Email Capture */}
          <div className="flex flex-col items-start text-left lg:col-span-7">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f5b700]/30 bg-[#f5b700]/10 px-3.5 py-1.5 text-xs font-semibold text-[#f5b700] shadow-[0_0_15px_rgba(245,183,0,0.15)] mb-6">
              <Sparkles className="h-3.5 w-3.5 text-[#f5b700]" />
              <span>Inteligência Artificial Especialista em Triagem ATS & RH</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-[1.15]">
              Seu Currículo e Candidatura Prontos para{' '}
              <span className="bg-gradient-to-r from-[#f5b700] via-[#ffd04a] to-[#f5b700] bg-clip-text text-transparent">
                Vencer a Triagem de RH
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
              Gere em minutos seu <strong>currículo formatado para robôs ATS (Gupy, Catho)</strong>, 
              carta de apresentação profissional e roteiro para entrevistas. Tudo sem precisar entender de IA ou formatação complexa.
            </p>

            {/* Email Capture Card */}
            <div className="mt-8 w-full max-w-xl rounded-2xl border border-white/10 bg-[#0d1e36]/80 p-5 backdrop-blur-xl shadow-2xl">
              {showResumePrompt ? (
                <div className="rounded-xl border border-[#f5b700]/30 bg-[#f5b700]/10 p-4">
                  <p className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-[#f5b700] animate-spin" />
                    Você possui um rascunho em andamento.
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    Deseja continuar de onde parou ou iniciar uma nova candidatura?
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleResumeExisting}
                      className="rounded-xl bg-[#f5b700] px-4 py-2 text-xs font-bold text-[#06101e] hover:bg-[#fbbf24] transition-all cursor-pointer shadow-md"
                    >
                      Continuar rascunho
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="rounded-xl border border-slate-600 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      Iniciar novo
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmitForm} className="space-y-3">
                  <label
                    htmlFor="start-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-300"
                  >
                    Informe seu e-mail para começar
                  </label>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <input
                        id="start-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={EMAIL_MAX_LENGTH}
                        placeholder="exemplo@seuemail.com"
                        autoComplete="email"
                        className="w-full h-12 rounded-xl border border-slate-700 bg-[#06101e]/90 px-4 text-sm text-white placeholder:text-slate-400 focus:border-[#f5b700] focus:outline-none focus:ring-2 focus:ring-[#f5b700]/30 transition-all shadow-inner"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!isValid}
                      className="h-12 whitespace-nowrap rounded-xl bg-[#f5b700] px-6 text-sm font-bold text-[#06101e] shadow-[0_0_20px_rgba(245,183,0,0.3)] transition-all hover:bg-[#fbbf24] hover:shadow-[0_0_25px_rgba(245,183,0,0.45)] active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Gerar meu Kit</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {emailError && (
                    <p className="text-xs text-rose-400 font-medium">{emailError}</p>
                  )}

                  <p className="text-xs text-slate-400">
                    Seus materiais finais serão enviados em <strong>PDF</strong> e <strong>Word (.docx)</strong> diretamente para este e-mail.
                  </p>
                </form>
              )}
            </div>

            {/* Trust bullet points */}
            <div className="mt-6 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-300 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#f5b700]" />
                <span>Sem necessidade de cadastro prévio</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#f5b700]" />
                <span>Formatado para Gupy, Catho & ATS</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-400" />
                <span>Privacidade 100% protegida</span>
              </div>
            </div>
          </div>

          {/* Right Column: Aragon-Style Interactive Preview Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0d1e36]/90 p-5 shadow-2xl backdrop-blur-2xl">
              {/* Header of Mockup */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                    Kit de Candidatura Gerado
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-2xs font-bold text-emerald-400">
                  Score ATS: 96%
                </span>
              </div>

              {/* Navigation Tabs for Preview */}
              <div className="flex rounded-lg bg-[#06101e] p-1 mb-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActivePreviewTab('cv')}
                  className={`flex-1 py-1.5 px-2 rounded-md transition-all text-center ${
                    activePreviewTab === 'cv'
                      ? 'bg-[#f5b700] text-[#06101e] font-bold shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Currículo ATS
                </button>
                <button
                  type="button"
                  onClick={() => setActivePreviewTab('letter')}
                  className={`flex-1 py-1.5 px-2 rounded-md transition-all text-center ${
                    activePreviewTab === 'letter'
                      ? 'bg-[#f5b700] text-[#06101e] font-bold shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Carta & Mensagem
                </button>
                <button
                  type="button"
                  onClick={() => setActivePreviewTab('interview')}
                  className={`flex-1 py-1.5 px-2 rounded-md transition-all text-center ${
                    activePreviewTab === 'interview'
                      ? 'bg-[#f5b700] text-[#06101e] font-bold shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Entrevista
                </button>
              </div>

              {/* Content Preview Tab 1: CV */}
              {activePreviewTab === 'cv' && (
                <div className="space-y-3 rounded-xl border border-white/5 bg-[#06101e]/80 p-4 font-sans text-xs">
                  <div className="border-b border-slate-800 pb-2">
                    <p className="font-bold text-slate-100 text-sm">CARLOS SILVA</p>
                    <p className="text-2xs text-[#f5b700] font-mono">Analista de Operações & Logística | CLT</p>
                  </div>

                  <div>
                    <p className="font-bold text-slate-200 text-2xs uppercase tracking-wider">
                      Resumo Profissional Otimizado (ATS)
                    </p>
                    <p className="mt-1 text-slate-300 leading-relaxed text-2xs">
                      Profissional com 6 anos de experiência em gestão de rotinas operacionais, redução de custos e liderança de equipes. Domínio de ERPs e metodologia 5S.
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-950/40 border border-emerald-800/40 p-2.5">
                    <p className="text-2xs font-semibold text-emerald-300 flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-emerald-400 shrink-0" />
                      Palavras-chave da vaga incorporadas com precisão
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-2xs text-slate-400 pt-1">
                    <span>Formatos de exportação:</span>
                    <span className="font-bold text-slate-200">PDF + DOCX (Word)</span>
                  </div>
                </div>
              )}

              {/* Content Preview Tab 2: Letter */}
              {activePreviewTab === 'letter' && (
                <div className="space-y-3 rounded-xl border border-white/5 bg-[#06101e]/80 p-4 text-xs">
                  <p className="font-bold text-slate-200 text-2xs uppercase tracking-wider">
                    Carta de Apresentação para a Vaga
                  </p>
                  <p className="text-slate-300 leading-relaxed text-2xs italic">
                    &quot;Prezado(a) Gestor(a), acompanho a trajetória de crescimento da empresa e identifico total sinergia entre meus resultados operacionais e as metas da posição...&quot;
                  </p>
                  <div className="rounded-lg bg-blue-950/40 border border-blue-800/40 p-2.5">
                    <p className="text-2xs font-semibold text-blue-300">
                      ✓ Mensagem direta para envio rápido no WhatsApp inclusa
                    </p>
                  </div>
                </div>
              )}

              {/* Content Preview Tab 3: Interview */}
              {activePreviewTab === 'interview' && (
                <div className="space-y-3 rounded-xl border border-white/5 bg-[#06101e]/80 p-4 text-xs">
                  <p className="font-bold text-slate-200 text-2xs uppercase tracking-wider">
                    Roteiro para Entrevista de Emprego
                  </p>
                  <div className="space-y-2">
                    <div className="rounded-md bg-slate-900/90 p-2 border border-slate-800">
                      <p className="text-2xs font-bold text-[#f5b700]">Pergunta provável:</p>
                      <p className="text-2xs text-slate-300">&quot;Como você lidou com metas sob pressão?&quot;</p>
                    </div>
                    <div className="rounded-md bg-slate-900/90 p-2 border border-slate-800">
                      <p className="text-2xs font-bold text-emerald-400">Resposta recomendada:</p>
                      <p className="text-2xs text-slate-300">Roteiro baseado em Resultados e Método STAR estruturado.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Tag */}
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-2xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#f5b700]" />
                  <span>3 modelos executivos inclusos</span>
                </span>
                <span className="text-slate-300 font-semibold">Entrega imediata</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
