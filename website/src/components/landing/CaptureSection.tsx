'use client';

import { useLeadCapture } from '@/hooks/useLeadCapture';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';

interface CaptureSectionProps {
  variant: string;
}

export default function CaptureSection({ variant }: CaptureSectionProps) {
  const { t } = useSafeTranslation();
  const {
    email,
    setEmail,
    phone,
    handlePhoneChange,
    isSubmitting,
    error,
    info,
    handleSubmit,
  } = useLeadCapture({ variant });

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-muted/30 border-y border-border/50">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          {t('capture.badge', { defaultValue: 'Template Otimizado ATS' })}
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
          {t('capture.title', { defaultValue: 'Garanta o seu modelo pronto para preencher' })}
        </h2>
        <p className="mt-4 text-base text-muted-foreground max-w-xl mx-auto">
          {t('capture.description', { defaultValue: 'Insira seus dados abaixo para receber o template em formato DOCX editável diretamente em seu e-mail e WhatsApp.' })}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 max-w-3xl mx-auto space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end justify-center">
            {/* E-mail Input */}
            <div className="flex-1 text-left space-y-3">
              <label htmlFor="section-email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 ml-1">
                {t('capture.emailLabel', { defaultValue: 'E-mail' })}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="section-email"
                  type="email"
                  required
                  placeholder={t('capture.emailPlaceholder', { defaultValue: 'Seu melhor e-mail' })}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-hidden ring-offset-background transition-all placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Phone Input */}
            <div className="flex-1 text-left space-y-3">
              <label htmlFor="section-phone" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 ml-1">
                {t('capture.phoneLabel', { defaultValue: 'WhatsApp' })}
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="section-phone"
                  type="tel"
                  required
                  placeholder={t('capture.phonePlaceholder', { defaultValue: '(11) 99999-9999' })}
                  value={phone}
                  onChange={handlePhoneChange}
                  className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-hidden ring-offset-background transition-all placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 px-8 font-semibold rounded-xl flex items-center justify-center gap-2 hover:brightness-95 transition-all shadow-md shadow-primary/10 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  {t('capture.submitting', { defaultValue: 'Enviando...' })}
                </>
              ) : (
                t('capture.submit', { defaultValue: 'Baixar Template Grátis' })
              )}
            </Button>
          </div>

          {error && (
            <p className="text-xs font-medium text-destructive text-center md:text-left mt-2 animate-in fade-in-50">
              {error}
            </p>
          )}

          {info && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs text-blue-800 dark:text-blue-300 text-center md:text-left mt-2 leading-relaxed animate-in fade-in-50">
              {info}
            </div>
          )}
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          {t('capture.trustLine', { defaultValue: 'Seus dados estão protegidos. Não enviamos spam.' })}
        </div>
      </div>
    </section>
  );
}
