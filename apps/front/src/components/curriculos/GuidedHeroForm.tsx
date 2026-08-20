'use client';

import type { ReactNode } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { CanvasStep, LegacyCanvasStep } from '@/features/canvas/domain';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  isNewResume?: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  emailNode?: ReactNode;
  onSkipJob?: () => void;
  onSourceModeChange?: (mode: 'file' | 'rawText' | null) => void;
  visibleStep?: CanvasStep | LegacyCanvasStep;
  showJobLengthValidation?: boolean;
  extractionStatus?: 'idle' | 'processing' | 'completed' | 'failed';
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  isNewResume = false,
  onJobDescriptionChange,
  onRawTextChange,
  onFileChange,
  emailNode,
  onSkipJob,
  onSourceModeChange,
  visibleStep,
}: GuidedHeroFormProps) {
  const isResumeStep = visibleStep === 'resume';
  const isJobStep = visibleStep === 'job';
  const isEmailStep = visibleStep === 'email_generation';

  return (
    <div className="w-full space-y-5">
      {isResumeStep && sourceMode === null && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" onClick={() => onSourceModeChange?.('file')}>
            Enviar arquivo PDF / Word
          </Button>
          <Button type="button" variant="outline" onClick={() => onSourceModeChange?.('rawText')}>
            Colar texto do currículo
          </Button>
        </div>
      )}

      {isResumeStep && sourceMode === 'rawText' && (
        <Textarea value={rawText} onChange={(event) => onRawTextChange(event.target.value)} placeholder={isNewResume ? 'Conte suas experiências, atividades e habilidades.' : 'Cole aqui o texto do seu currículo.'} />
      )}

      {isResumeStep && sourceMode === 'file' && (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <span>{fileName ?? 'Selecione seu currículo em PDF ou Word'}</span>
          <Input type="file" accept=".pdf,.doc,.docx" className="max-w-xs" onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} />
        </label>
      )}

      {isJobStep && (
        <div className="space-y-3 text-center">
          <Textarea value={jobDescription} onChange={(event) => onJobDescriptionChange(event.target.value)} placeholder="Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos." className="min-h-36 sm:min-h-40 rounded-2xl p-4 text-sm leading-relaxed" />
          {onSkipJob && <button type="button" onClick={onSkipJob} className="min-h-[44px] text-xs font-semibold text-muted-foreground underline hover:text-foreground transition-colors">pular esta etapa</button>}
        </div>
      )}

      {isEmailStep && emailNode}
    </div>
  );
}
