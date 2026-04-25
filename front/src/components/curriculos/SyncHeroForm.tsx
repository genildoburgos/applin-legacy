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
    <section className="rounded-sm border border-slate-700 bg-[#111821] p-5 shadow-[0_20px_60px_-30px_rgba(234,179,8,0.45)] md:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-100">Sincronize seu currículo com a vaga-alvo</h2>
        <p className="mt-1 text-sm font-medium text-slate-400">
          Cole a vaga, envie seu arquivo e gere uma versão otimizada para ATS em minutos.
        </p>
      </div>

      <div className="grid gap-4">
        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-300">
          1. Descrição ou link da vaga
        </label>
        <Textarea
          value={jobDescription}
          onChange={(event) => onJobDescriptionChange(event.target.value)}
          className="min-h-28 border-slate-700 bg-[#0A0F14] text-slate-100 placeholder:text-slate-500"
          placeholder="Cole aqui a descrição completa ou o link da vaga"
        />

        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-300">
          2. Upload do currículo (PDF/DOCX)
        </label>
        <label
          className={`flex min-h-24 cursor-pointer items-center justify-center rounded-sm border border-dashed px-4 py-5 text-center transition ${
            isDragging
              ? 'border-[#EAB308] bg-[#EAB308]/10'
              : 'border-slate-600 bg-[#0A0F14] hover:border-slate-400'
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
          <span className="text-sm text-slate-300">
            {fileName ? `Arquivo selecionado: ${fileName}` : 'Arraste e solte aqui ou clique para selecionar'}
          </span>
        </label>

        <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-300">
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
                  ? 'border-[#EAB308] bg-[#EAB308] text-black'
                  : 'border-slate-600 bg-[#0A0F14] text-slate-300 hover:border-slate-300'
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
          className="mt-2 h-11 rounded-sm bg-[#EAB308] px-4 text-sm font-extrabold tracking-wide text-black transition hover:bg-[#FACC15] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'SINCRONIZANDO...' : 'SINCRONIZAR E OTIMIZAR \u2192'}
        </button>
      </div>
    </section>
  );
}
