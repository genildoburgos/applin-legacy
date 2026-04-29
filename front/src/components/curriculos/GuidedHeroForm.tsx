'use client';

import { ChangeEvent, DragEvent, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Target, FileUp, Sparkles, ChevronRight, FileText, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  isSubmitting: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onSourceModeChange?: (mode: 'file' | 'rawText') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  isSubmitting,
  onJobDescriptionChange,
  onRawTextChange,
  onSourceModeChange,
  onFileChange,
  onSubmit,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [jobMode] = useState<'link' | 'text'>('text');

  const jobLength = jobDescription.trim().length;
  const isJobShort = jobLength > 0 && jobLength < 50;
  const isStep1Complete = jobLength >= 50;

  const rawTextLength = rawText.trim().length;
  const isRawTextShort = sourceMode === 'rawText' && rawTextLength > 0 && rawTextLength < 50;
  const isStep2Complete = sourceMode === 'rawText' ? rawTextLength >= 50 : !!fileName;

  const canSubmit = isStep1Complete && isStep2Complete;

  let buttonDisabledReason = '';
  if (!isStep1Complete) buttonDisabledReason = 'Preencha a descrição da vaga (min. 50 caracteres)';
  else if (!isStep2Complete) buttonDisabledReason = 'Envie ou cole seu currículo base';

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onFileChange(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    onFileChange(file);
  };

  return (
    <div className="w-full max-w-[560px] rounded-2xl border border-border bg-card shadow-2xl shadow-brand/5">
      <div className="p-6 md:p-8">
        <div className="space-y-7">
          {/* VAGA */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <Target size={14} className={isStep1Complete ? 'text-emerald-500' : 'text-brand'} />
                1. Cole a descrição da vaga
              </label>
            </div>

            <AnimatePresence mode="wait">
              {jobMode === 'link' ? (
                <motion.div key="link" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Input
                    id="formulario-geracao"
                    value={jobDescription}
                    onChange={(e) => onJobDescriptionChange(e.target.value)}
                    placeholder="Cole o link da vaga"
                    className={`scroll-mt-32 h-12 border-border bg-background focus:ring-brand/10 target:ring-2 target:ring-brand transition-all ${isJobShort ? 'border-red-500 focus:border-red-500' : 'target:border-brand'}`}
                  />
                </motion.div>
              ) : (
                <motion.div key="text" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Textarea
                    id="formulario-geracao"
                    value={jobDescription}
                    onChange={(e) => onJobDescriptionChange(e.target.value)}
                    placeholder="Cole a descrição da vaga (recomendado copiar tudo)"
                    className={`scroll-mt-32 min-h-[120px] resize-none border-border bg-background focus:ring-brand/10 target:ring-2 target:ring-brand transition-all ${isJobShort ? 'border-red-500 focus:border-red-500 ring-red-500/20' : 'target:border-brand'}`}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex justify-between items-start mt-1 text-[10px] font-medium">
              <span className={isJobShort ? 'text-red-500 flex items-center gap-1' : 'text-transparent'}>
                {isJobShort && <><AlertCircle size={10} /> Descrição muito curta</>}
              </span>
              <span className={jobLength >= 50 ? 'text-emerald-500' : 'text-muted-foreground'}>
                {jobLength} caracteres {jobLength < 50 && '(min. 50)'}
              </span>
            </div>
          </div>

          {/* CURRÍCULO */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <FileUp size={14} className={isStep2Complete ? 'text-emerald-500' : 'text-brand'} />
                2. Envie seu currículo
              </label>

              <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tight">
                <button 
                  onClick={() => onSourceModeChange?.('file')}
                  className={sourceMode === 'file' || !sourceMode ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Arquivo
                </button>
                <button 
                  onClick={() => onSourceModeChange?.('rawText')}
                  className={sourceMode === 'rawText' ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Texto
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {sourceMode === 'rawText' ? (
                <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder="Cole o texto do seu currículo atual"
                    className={`min-h-[120px] resize-none border-border bg-background focus:ring-brand/10 transition-all ${isRawTextShort ? 'border-red-500 focus:border-red-500 ring-red-500/20' : ''}`}
                  />
                  <div className="flex justify-between items-start mt-1 text-[10px] font-medium">
                    <span className={isRawTextShort ? 'text-red-500 flex items-center gap-1' : 'text-transparent'}>
                      {isRawTextShort && <><AlertCircle size={10} /> Texto muito curto</>}
                    </span>
                    <span className={rawTextLength >= 50 ? 'text-emerald-500' : 'text-muted-foreground'}>
                      {rawTextLength} caracteres {rawTextLength < 50 && '(min. 50)'}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.label
                  key="cv-file"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className={`flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all ${isDragging ? 'border-brand bg-brand/5' : 'border-border bg-muted/20 hover:border-brand/40'
                    }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileInput} className="hidden" />
                  <div className="text-center p-4">
                    {fileName ? (
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="text-brand" size={24} />
                        <p className="text-sm font-bold text-foreground max-w-[220px] truncate">{fileName}</p>
                        <p className="text-[10px] font-bold text-emerald-500 uppercase">Arquivo pronto</p>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-foreground">
                          Arraste ou clique para adicionar
                        </p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">PDF ou DOCX</p>
                      </>
                    )}
                  </div>
                </motion.label>
              )}
            </AnimatePresence>
          </div>

          {/* AÇÃO */}
          <div className="pt-2">
            <Button
              onClick={onSubmit}
              disabled={!canSubmit || isSubmitting}
              className="h-16 w-full rounded-xl text-sm font-black uppercase tracking-widest shadow-xl transition-all"
              variant={canSubmit ? 'brand' : 'outline'}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span>Processando...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>Adaptar meu currículo para essa vaga</span>
                  <ChevronRight size={18} />
                </div>
              )}
            </Button>
            
            {!canSubmit && !isSubmitting && (
              <div className="mt-3 flex items-center justify-center text-[11px] font-medium text-red-500/80">
                <AlertCircle size={12} className="mr-1" />
                <span>{buttonDisabledReason}</span>
              </div>
            )}

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
              <Sparkles size={12} className="text-brand" />
              <span>Você verá uma prévia antes de exportar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
