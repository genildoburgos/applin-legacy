'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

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
          <div className="bg-gradient-to-br from-brand/20 via-background to-amber-100/50 px-4 py-5 sm:px-6 sm:py-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground sm:text-2xl">
                Bem-vindo{nome ? `, ${nome}` : ''}!
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                A Applin usa IA para otimizar seu curriculo com foco na vaga certa, linguagem estrategica e melhor
                leitura por ATS.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-4 px-4 py-4 sm:px-6">
            <div className="rounded-lg border border-brand/20 bg-brand/5 p-4">
              <p className="text-sm font-semibold text-foreground">Seu credito gratuito de boas-vindas ja esta ativo.</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Voce tem <strong>1 credito gratuito</strong> para usar em ate <strong>7 dias</strong>.
                <br />
                (1 credito = 1 curriculo otimizado para 1 vaga especifica)
              </p>
            </div>

            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Envie seu curriculo base ou cole o conteudo.</li>
              <li>Adicione a descricao da vaga desejada.</li>
              <li>Receba uma versao otimizada e pronta para exportar em PDF.</li>
            </ul>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={dontShowAgain}
                onChange={(event) => setDontShowAgain(event.target.checked)}
              />
              Nao mostrar novamente
            </label>
          </div>
        </div>

        <div className="border-t border-border bg-muted/40 px-4 py-4 sm:px-6">
          <Button variant="brand" className="h-11 w-full sm:w-auto" onClick={() => onContinue(dontShowAgain)}>
            Comecar agora
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
