'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function ConfirmGenerationModal({
  isOpen,
  onClose,
  onConfirm,
  isPaidUser,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPaidUser: boolean | null;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirmar geração</DialogTitle>
          <DialogDescription>
            {isPaidUser === false ? (
              <span>A geração deste currículo consumirá <strong>1 crédito gratuito</strong> do seu saldo promocional. Deseja continuar?</span>
            ) : (
              <span>A geração deste currículo consumirá <strong>1 crédito</strong> do seu saldo. Deseja continuar?</span>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="brand" onClick={onConfirm}>
            Gerar Currículo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export type FeatureLockReason = 'language' | 'template';

export function FeatureLockModal({
  reason,
  onClose,
  onGoToPlans,
}: {
  reason: FeatureLockReason | null;
  onClose: () => void;
  onGoToPlans: () => void;
}) {
  const isOpen = reason !== null;
  const isLanguageLock = reason === 'language';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isLanguageLock ? 'Idioma premium bloqueado no plano free' : 'Modelo premium bloqueado no plano free'}
          </DialogTitle>
          <DialogDescription>
            {isLanguageLock
              ? 'No plano free, a geração está disponível apenas em português. Com créditos pagos, você libera inglês e espanhol.'
              : 'No plano free, a exportação em PDF é liberada apenas no modelo Harvard. Com créditos pagos, você desbloqueia todos os modelos do MVP.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Continuar no fluxo
          </Button>
          <Button variant="brand" onClick={onGoToPlans}>
            Ver planos e desbloquear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
