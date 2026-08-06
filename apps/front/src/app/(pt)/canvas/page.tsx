import type { Metadata } from 'next';
import CanvasFlow from '@/components/canvas/CanvasFlow';
import { CanvasShell } from '@/features/canvas/shell';

export const metadata: Metadata = {
  title: 'Otimize seu Currículo com IA | Applin',
  description: 'Gere um currículo otimizado para ATS em segundos. Cole a vaga, envie seu currículo e receba PDF + DOCX + Relatório de compatibilidade.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function CanvasPage() {
  return (
    <CanvasShell>
      <CanvasFlow />
    </CanvasShell>
  );
}
