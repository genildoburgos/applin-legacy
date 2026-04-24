'use client';

import { useEffect, useState } from 'react';
import { ResumeData } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { resumesService } from '@/services/resumes.service';

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: ResumeData | null;
  selectedTemplate: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';
  onTemplateChange: (template: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern') => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt: string | null;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  onTemplateChange,
  onApplyEdits,
  isSaving,
  hasUnsavedEdits,
  lastSavedAt,
}: ResumePreviewCanvasProps) {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [jsonDraft, setJsonDraft] = useState('');

  const safe = (resumeData ?? {}) as Record<string, unknown>;
  const name = typeof safe.name === 'string' ? safe.name : '';
  const title = typeof safe.title === 'string' ? safe.title : '';
  const summary = typeof safe.summary === 'string' ? safe.summary : '';

  useEffect(() => {
    setJsonDraft(JSON.stringify(resumeData ?? {}, null, 2));
  }, [resumeData]);

  useEffect(() => {
    if (!resumeId || !resumeData) return;

    let cancelled = false;
    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = window.setTimeout(async () => {
      try {
        const response = await resumesService.previewHtml(resumeId, {
          templateId: selectedTemplate,
          resumeData,
        });
        if (!cancelled) {
          setPreviewHtml(response.html);
        }
      } catch (error) {
        if (!cancelled) {
          setPreviewError(
            error instanceof Error ? error.message : 'Falha ao renderizar preview.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsPreviewLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [resumeId, resumeData, selectedTemplate]);

  const applyJsonDraft = () => {
    try {
      const parsed = JSON.parse(jsonDraft);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setPreviewError('JSON precisa ser um objeto valido.');
        return;
      }
      setPreviewError(null);
      onApplyEdits(parsed as Record<string, unknown>);
    } catch {
      setPreviewError('JSON invalido.');
    }
  };

  if (!resumeData) {
    return (
      <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
        <p className="text-sm text-slate-400">O preview aparece apos a geracao.</p>
      </section>
    );
  }

  return (
    <section className="rounded-sm border border-slate-800 bg-slate-950/70 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Preview high-fidelity</h3>
        <select
          value={selectedTemplate}
          onChange={(event) =>
            onTemplateChange(event.target.value as ResumePreviewCanvasProps['selectedTemplate'])
          }
          className="h-8 rounded-sm border border-slate-700 bg-slate-900 px-2 text-xs uppercase tracking-wider text-slate-200"
        >
          <option value="harvard">Harvard</option>
          <option value="minimalist">Minimalist</option>
          <option value="professional">Professional</option>
          <option value="linkedin">LinkedIn</option>
          <option value="modern">Modern</option>
        </select>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`rounded-sm px-2 py-1 ${
            isSaving ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-300'
          }`}
        >
          {isSaving ? 'Saving...' : hasUnsavedEdits ? 'Unsaved edits' : 'Saved'}
        </span>
        {lastSavedAt ? (
          <span className="text-slate-400">
            Last save: {new Date(lastSavedAt).toLocaleTimeString()}
          </span>
        ) : null}
      </div>

      <div className="mb-4 overflow-hidden rounded-sm border border-slate-800 bg-slate-900">
        {isPreviewLoading ? (
          <div className="flex h-[540px] items-center justify-center text-sm text-slate-400">
            Renderizando preview...
          </div>
        ) : previewHtml ? (
          <iframe
            title="Resume Preview"
            srcDoc={previewHtml}
            className="h-[540px] w-full bg-white"
            sandbox="allow-same-origin"
          />
        ) : (
          <div className="flex h-[540px] items-center justify-center text-sm text-slate-400">
            Preview indisponivel.
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <label className="text-xs uppercase tracking-wider text-slate-400">Nome</label>
        <Input
          value={name}
          onChange={(event) => onApplyEdits({ name: event.target.value })}
          className="border-slate-700 bg-slate-900 text-slate-100"
        />
        <label className="text-xs uppercase tracking-wider text-slate-400">Titulo</label>
        <Input
          value={title}
          onChange={(event) => onApplyEdits({ title: event.target.value })}
          className="border-slate-700 bg-slate-900 text-slate-100"
        />
        <label className="text-xs uppercase tracking-wider text-slate-400">Resumo</label>
        <Textarea
          value={summary}
          onChange={(event) => onApplyEdits({ summary: event.target.value })}
          className="min-h-24 border-slate-700 bg-slate-900 text-slate-100"
        />
      </div>

      <div className="mt-4 rounded-sm border border-slate-800 bg-slate-900/60 p-3">
        <label className="text-xs uppercase tracking-wider text-slate-400">
          Edicao avancada (JSON)
        </label>
        <Textarea
          value={jsonDraft}
          onChange={(event) => setJsonDraft(event.target.value)}
          className="mt-2 min-h-32 border-slate-700 bg-slate-900 text-xs text-slate-100"
        />
        <Button
          type="button"
          onClick={applyJsonDraft}
          variant="outline"
          className="mt-2 border-slate-700 text-slate-200 hover:bg-slate-800"
        >
          Aplicar JSON no draft local
        </Button>
      </div>

      {previewError ? <p className="mt-3 text-sm text-red-300">{previewError}</p> : null}
    </section>
  );
}

