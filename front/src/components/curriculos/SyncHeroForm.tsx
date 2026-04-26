'use client';

import { ChangeEvent, DragEvent, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';

interface SyncHeroFormProps {
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  fileName: string | null;
  onJobDescriptionChange: (value: string) => void;
  onLanguageChange: (value: 'pt' | 'en' | 'es') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function SyncHeroForm({
  jobDescription,
  targetLanguage,
  fileName,
  onJobDescriptionChange,
  onLanguageChange,
  onFileChange,
  onSubmit,
  isSubmitting,
}: SyncHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);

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
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-foreground">Comece pelo currículo que você já tem.</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Envie PDF, DOCX ou cole a vaga que você quer disputar para gerar uma versão adaptada.
        </p>
      </div>

      <div className="grid gap-4">
        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          1. Descrição ou link da vaga
        </label>
        <Textarea
          value={jobDescription}
          onChange={(event) => onJobDescriptionChange(event.target.value)}
          className="min-h-28 border-border bg-background text-foreground placeholder:text-muted-foreground"
          placeholder="Cole aqui a descrição completa ou o link da vaga"
        />

        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          2. Upload do currículo (PDF/DOCX)
        </label>
        <label
          className={`flex min-h-24 cursor-pointer items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition ${
            isDragging
              ? 'border-brand bg-brand/5'
              : 'border-border bg-background hover:border-brand/40'
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
            onChange={handleFileInput}
            className="hidden"
          />
          <span className="text-sm text-muted-foreground">
            {fileName ? `Arquivo selecionado: ${fileName}` : 'Arraste e solte aqui ou clique para selecionar'}
          </span>
        </label>

        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          3. Idioma de saída
        </label>
        <div className="flex gap-2">
          {(['pt', 'en', 'es'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                targetLanguage === lang
                  ? 'border-brand bg-brand text-brand-foreground shadow-sm'
                  : 'border-border bg-background text-muted-foreground hover:border-muted-foreground'
              }`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="mt-2 h-11 rounded-lg bg-brand px-4 text-sm font-bold tracking-wide text-brand-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'GERANDO...' : 'GERAR CURRÍCULO ADAPTADO \u2192'}
        </button>
      </div>
    </section>
  );
}
