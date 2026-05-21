'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface WelcomeModalProps {
  open: boolean;
  nome?: string;
  onContinue: (dontShowAgain: boolean) => void;
}

export function WelcomeModal({ open, nome, onContinue }: WelcomeModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(true);

  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] max-w-[95vw] gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <div className="overflow-y-auto">
          <div className="relative bg-gradient-to-br from-brand/20 via-background to-accent-cyan/20 px-4 py-5 sm:px-6 sm:py-6">
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={() => onContinue(dontShowAgain)}
              aria-label="Fechar modal de boas-vindas"
            >
              <X className="h-4 w-4" />
            </Button>

            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground sm:text-2xl">
                Bem-vindo{nome ? `, ${nome}` : ''}!
              </DialogTitle>

              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                A Applin usa IA para otimizar seu currículo com foco na vaga certa, linguagem estratégica e melhor
                compatibilidade com robô do RH.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-4 px-4 py-4 sm:px-6">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Envie seu currículo base ou cole o conteúdo.</li>
              <li>Adicione a descrição da vaga desejada.</li>
              <li>Receba uma versão otimizada, editável e pronta para exportar em PDF.</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border bg-muted/40 px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex h-10 items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={dontShowAgain}
                onChange={(event) => setDontShowAgain(event.target.checked)}
              />
              Não mostrar novamente
            </label>

            <Button
              variant="brand"
              className="h-10 shrink-0"
              onClick={() => onContinue(dontShowAgain)}
            >
              Começar agora
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}