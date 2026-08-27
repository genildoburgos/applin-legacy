'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLeadCapture } from '@/hooks/useLeadCapture';
import { Mail, Phone, Loader2, Gift } from 'lucide-react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';

interface LeadCaptureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: string;
}

export default function LeadCaptureModal({
  open,
  onOpenChange,
  variant,
}: LeadCaptureModalProps) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border/80 bg-background p-6 shadow-2xl rounded-2xl">
        <DialogHeader className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-2">
            <Gift className="h-6 w-6" />
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
            {t('capture.modalTitle', { defaultValue: 'Baixar Template Grátis' })}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-1">
            {t('capture.modalDescription', { defaultValue: 'Preencha seus dados para receber o modelo de currículo otimizado direto no seu e-mail e WhatsApp.' })}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-3">
            <label htmlFor="modal-email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 ml-1">
              {t('capture.emailLabel', { defaultValue: 'E-mail' })}
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
              <input
                id="modal-email"
                type="email"
                required
                placeholder={t('capture.modalEmailPlaceholder', { defaultValue: 'nome@exemplo.com' })}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-hidden ring-offset-background transition-all placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-3">
            <label htmlFor="modal-phone" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 ml-1">
              {t('capture.phoneLabel', { defaultValue: 'WhatsApp' })}
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
              <input
                id="modal-phone"
                type="tel"
                required
                placeholder={t('capture.phonePlaceholder', { defaultValue: '(11) 99999-9999' })}
                value={phone}
                onChange={handlePhoneChange}
                className="h-11 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-hidden ring-offset-background transition-all placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-destructive animate-in fade-in-50">
              {error}
            </p>
          )}

          {info && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-800 dark:text-blue-300 leading-relaxed animate-in fade-in-50">
              {info}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 text-sm font-semibold rounded-xl mt-2 flex items-center justify-center gap-2 hover:brightness-95 transition-all shadow-md shadow-primary/10"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                {t('capture.modalSubmitting', { defaultValue: 'Enviando template...' })}
              </>
            ) : (
              t('capture.modalSubmit', { defaultValue: 'Enviar e Baixar Template' })
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
