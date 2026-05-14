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
    <div className="fixed bottom-4 left-4 right-4 z-50 lg:hidden">
      <Button
        variant="brand"
        size="default"
        onClick={() => void handleDownloadPdf()}
        disabled={isExporting}
        className="w-full rounded-xl py-3 text-sm font-bold shadow-lg shadow-brand/25"
      >
        {isExporting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Baixar PDF
      </Button>
    </div>
  );
}
