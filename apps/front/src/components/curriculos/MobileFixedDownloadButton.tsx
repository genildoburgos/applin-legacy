'use client';

import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';

interface MobileFixedDownloadButtonProps {
  onDownloadPdf: () => void;
  onFlushSave?: () => Promise<void> | void;
  isExporting: boolean;
}

export default function MobileFixedDownloadButton({
  onDownloadPdf,
  onFlushSave,
  isExporting,
}: MobileFixedDownloadButtonProps) {
  const handleDownloadPdf = async () => {
    await onFlushSave?.();
    onDownloadPdf();
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur lg:hidden">
      <Button
        variant="brand"
        size="default"
        onClick={() => void handleDownloadPdf()}
        disabled={isExporting}
        className="h-11 w-full rounded-xl text-sm font-semibold shadow-md shadow-brand/20"
      >
        {isExporting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Baixar currículo em PDF
      </Button>
    </div>
  );
}
