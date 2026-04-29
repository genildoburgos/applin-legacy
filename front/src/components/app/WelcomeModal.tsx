'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
      <DialogContent showCloseButton={false} className="max-w-xl overflow-hidden p-0">
        <div className="bg-gradient-to-br from-brand/20 via-background to-amber-100/50 p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground">
              Bem-vindo{nome ? `, ${nome}` : ''}!
            </DialogTitle>
            <DialogDescription className="text-sm leading-6 text-muted-foreground">
              A Applin usa IA para otimizar seu currículo com foco na vaga certa, linguagem estratégica e melhor leitura por ATS.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-4 px-6 pb-2">
          <div className="rounded-lg border border-brand/20 bg-brand/5 p-4">
            <p className="text-sm font-semibold text-foreground">
              Seus 3 créditos gratuitos já estão disponíveis! ⚡
            </p>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              Use-os em até <strong>7 dias</strong> para gerar currículos otimizados. 
              <br />
              (1 crédito = 1 currículo adaptado para uma vaga específica)
            </p>
          </div>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Envie seu currículo base ou cole o conteúdo.</li>
            <li>Adicione a descrição da vaga desejada.</li>
            <li>Receba uma versão otimizada e pronta para exportar em PDF.</li>
          </ul>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border"
              checked={dontShowAgain}
              onChange={(event) => setDontShowAgain(event.target.checked)}
            />
            Não mostrar novamente
          </label>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="brand" className="w-full sm:w-auto" onClick={() => onContinue(dontShowAgain)}>
            Começar agora
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
