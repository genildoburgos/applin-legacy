'use client';

import { ChangeEvent, DragEvent, useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Target, FileUp, Sparkles, ChevronRight, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  isSubmitting: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onSourceModeChange: (mode: 'file' | 'rawText') => void;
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
  const [jobMode, setJobMode] = useState<'link' | 'text'>('text');
  const [hasManuallyToggledJob, setHasManuallyToggledJob] = useState(false);

  const isStep1Complete = jobDescription.trim().length > 5;
  const isStep2Complete = sourceMode === 'rawText' ? rawText.trim().length > 50 : !!fileName;
  const canSubmit = isStep1Complete && isStep2Complete;

  // Auto-detection logic (desativada para simplificar cognitivamente)
  /*
  useEffect(() => {
    if (hasManuallyToggledJob || jobDescription.trim().length === 0) return;

    const trimmed = jobDescription.trim();
    const isUrl = /^(https?:\/\/|www\.)[^\s]+$/i.test(trimmed) || (!trimmed.includes('\n') && trimmed.includes('.') && trimmed.length < 150);
    
    if (isUrl && jobMode !== 'link') {
      setJobMode('link');
    } else if (!isUrl && jobMode !== 'text' && (trimmed.length > 150 || trimmed.includes('\n'))) {
      setJobMode('text');
    }
  }, [jobDescription, jobMode, hasManuallyToggledJob]);
  */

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

              {/* Opções comentadas para simplificar
              <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tight">
                <button 
                  onClick={() => { setJobMode('link'); setHasManuallyToggledJob(true); }}
                  className={jobMode === 'link' ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Link
                </button>
                <button 
                  onClick={() => { setJobMode('text'); setHasManuallyToggledJob(true); }}
                  className={jobMode === 'text' ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Texto
                </button>
              </div>
              */}
            </div>

            <AnimatePresence mode="wait">
              {jobMode === 'link' ? (
                <motion.div key="link" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Input
                    id="formulario-geracao"
                    value={jobDescription}
                    onChange={(e) => onJobDescriptionChange(e.target.value)}
                    placeholder="Cole o link da vaga"
                    className="scroll-mt-32 h-12 border-border bg-background focus:ring-brand/10 target:ring-2 target:ring-brand target:border-brand transition-all"
                  />
                </motion.div>
              ) : (
                <motion.div key="text" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Textarea
                    id="formulario-geracao"
                    value={jobDescription}
                    onChange={(e) => onJobDescriptionChange(e.target.value)}
                    placeholder="Cole a descrição da vaga"
                    className="scroll-mt-32 min-h-[120px] resize-none border-border bg-background focus:ring-brand/10 target:ring-2 target:ring-brand target:border-brand transition-all"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* CURRÍCULO */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <FileUp size={14} className={isStep2Complete ? 'text-emerald-500' : 'text-brand'} />
                2. Envie seu currículo
              </label>

              {/* Opções comentadas para simplificar
              <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tight">
                <button 
                  onClick={() => onSourceModeChange('file')}
                  className={sourceMode === 'file' || !sourceMode ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Arquivo
                </button>
                <button 
                  onClick={() => onSourceModeChange('rawText')}
                  className={sourceMode === 'rawText' ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Texto
                </button>
              </div>
              */}
            </div>

            <AnimatePresence mode="wait">
              {sourceMode === 'rawText' ? (
                <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder="Cole o texto do seu currículo"
                    className="min-h-[120px] resize-none border-border bg-background focus:ring-brand/10 transition-all"
                  />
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

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
              <Sparkles size={12} className="text-brand" />
              <span>Você verá uma prévia antes de exportar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
