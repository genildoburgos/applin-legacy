import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Resume } from '@/types';
import { AlertCircle } from 'lucide-react';

interface DeleteConfirmationModalProps {
  resume: Resume | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  isLoading: boolean;
}

export function DeleteConfirmationModal({
  resume,
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: DeleteConfirmationModalProps) {
  if (!resume) return null;

  const title =
    resume.jobTitle ||
    (((resume.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
      ?.label as string) ||
    'este curriculo';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-full bg-red-50 p-3 text-red-600">
            <AlertCircle size={24} />
          </div>
          <DialogTitle className="text-xl font-bold">Excluir curriculo?</DialogTitle>
          <DialogDescription className="text-balance">
            Voce esta prestes a excluir permanentemente o curriculo{' '}
            <span className="font-semibold text-foreground">{title}</span>. Esta acao nao pode ser desfeita.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 gap-2 sm:justify-center">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-8 font-semibold sm:flex-none"
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-8 font-semibold shadow-md shadow-red-100 sm:flex-none"
          >
            {isLoading ? 'Excluindo...' : 'Excluir curriculo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
