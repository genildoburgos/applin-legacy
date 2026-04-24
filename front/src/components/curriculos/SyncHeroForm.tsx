'use client';

import { ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface SyncHeroFormProps {
  jobDescription: string;
  rawText: string;
  targetLanguage: 'pt' | 'en' | 'es';
  fileName: string | null;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onLanguageChange: (value: 'pt' | 'en' | 'es') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function SyncHeroForm({
  jobDescription,
  rawText,
  targetLanguage,
  fileName,
  onJobDescriptionChange,
  onRawTextChange,
  onLanguageChange,
  onFileChange,
  onSubmit,
  isSubmitting,
}: SyncHeroFormProps) {
  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onFileChange(file);
  };

  return (
    <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white">Otimização ATS orientada por vaga</h2>
        <p className="mt-1 text-sm text-slate-400">
          Envie seu currículo e a descrição da vaga para iniciar a sincronização.
        </p>
      </div>

      <div className="grid gap-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Descrição da vaga
        </label>
        <Textarea
          value={jobDescription}
          onChange={(event) => onJobDescriptionChange(event.target.value)}
          className="min-h-28 border-slate-700 bg-slate-900 text-slate-100"
          placeholder="Cole aqui a vaga alvo"
        />

        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Currículo (PDF/DOCX)
        </label>
        <Input
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
          onChange={handleFileInput}
          className="border-slate-700 bg-slate-900 text-slate-100"
        />
        {fileName ? <p className="text-xs text-slate-400">Arquivo selecionado: {fileName}</p> : null}

        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Ou texto bruto do currículo
        </label>
        <Textarea
          value={rawText}
          onChange={(event) => onRawTextChange(event.target.value)}
          className="min-h-24 border-slate-700 bg-slate-900 text-slate-100"
          placeholder="Opcional caso você envie um arquivo"
        />

        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Idioma de saída
        </label>
        <div className="flex gap-2">
          {(['pt', 'en', 'es'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                targetLanguage === lang
                  ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <Button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="mt-2 h-10 bg-amber-400 font-semibold text-black hover:bg-amber-300"
        >
          {isSubmitting ? 'Analisando...' : 'Otimizar meu currículo agora'}
        </Button>
      </div>
    </section>
  );
}
