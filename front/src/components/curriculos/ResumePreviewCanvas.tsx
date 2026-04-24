'use client';

import { useMemo } from 'react';
import { ResumeData } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

interface ResumePreviewCanvasProps {
  resumeData: ResumeData | null;
  selectedTemplate: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';
  onTemplateChange: (template: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern') => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
}

export default function ResumePreviewCanvas({
  resumeData,
  selectedTemplate,
  onTemplateChange,
  onApplyEdits,
}: ResumePreviewCanvasProps) {
  const parsed = useMemo(() => {
    const safe = (resumeData ?? {}) as Record<string, unknown>;
    const summary = typeof safe.summary === 'string' ? safe.summary : '';
    const headline = typeof safe.headline === 'string' ? safe.headline : '';
    const skills = Array.isArray(safe.skills) ? safe.skills.join(', ') : '';
    return { summary, headline, skills };
  }, [resumeData]);

  if (!resumeData) {
    return (
      <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
        <p className="text-sm text-slate-400">O preview aparece após a geração.</p>
      </section>
    );
  }

  return (
    <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Preview funcional</h3>
        <select
          value={selectedTemplate}
          onChange={(event) => onTemplateChange(event.target.value as ResumePreviewCanvasProps['selectedTemplate'])}
          className="h-8 rounded-sm border border-slate-700 bg-slate-900 px-2 text-xs uppercase tracking-wider text-slate-200"
        >
          <option value="harvard">Harvard</option>
          <option value="minimalist">Minimalist</option>
          <option value="professional">Professional</option>
          <option value="linkedin">LinkedIn</option>
          <option value="modern">Modern</option>
        </select>
      </div>

      <div className="grid gap-2">
        <label className="text-xs uppercase tracking-wider text-slate-400">Headline</label>
        <Input
          value={parsed.headline}
          onChange={(event) => onApplyEdits({ headline: event.target.value })}
          className="border-slate-700 bg-slate-900 text-slate-100"
        />
        <label className="text-xs uppercase tracking-wider text-slate-400">Resumo</label>
        <Textarea
          value={parsed.summary}
          onChange={(event) => onApplyEdits({ summary: event.target.value })}
          className="min-h-20 border-slate-700 bg-slate-900 text-slate-100"
        />
        <label className="text-xs uppercase tracking-wider text-slate-400">Skills (csv)</label>
        <Input
          value={parsed.skills}
          onChange={(event) =>
            onApplyEdits({
              skills: event.target.value
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
            })
          }
          className="border-slate-700 bg-slate-900 text-slate-100"
        />
      </div>

      <div className="mt-4 rounded-sm border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-200">
        <p className="font-semibold">{parsed.headline || 'Seu headline aparecerá aqui.'}</p>
        <p className="mt-2 whitespace-pre-wrap text-slate-300">{parsed.summary || 'Resumo gerado pela IA.'}</p>
      </div>

      <div className="mt-3">
        <Button
          type="button"
          variant="outline"
          className="border-slate-700 text-slate-200 hover:bg-slate-800"
        >
          Edição inline sem reprocessar IA
        </Button>
      </div>
    </section>
  );
}
