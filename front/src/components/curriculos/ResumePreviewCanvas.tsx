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
      <section className="rounded-xl border border-border bg-muted/30 p-5">
        <p className="text-sm text-muted-foreground">O preview aparece após a geração.</p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">Preview fiel do currículo</h3>
        <select
          value={selectedTemplate}
          onChange={(event) =>
            onTemplateChange(event.target.value as ResumePreviewCanvasProps['selectedTemplate'])
          }
          className="h-8 rounded-lg border border-border bg-background px-2 text-xs uppercase tracking-wider text-foreground outline-none focus:ring-1 focus:ring-brand"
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
          className={`rounded-lg px-2 py-1 ${
            isSaving ? 'bg-brand/10 text-brand font-medium' : 'bg-muted text-muted-foreground'
          }`}
        >
          {isSaving ? 'Salvando...' : hasUnsavedEdits ? 'Alterações pendentes' : 'Salvo'}
        </span>
        {lastSavedAt ? (
          <span className="text-muted-foreground">
            Último salvamento: {new Date(lastSavedAt).toLocaleTimeString()}
          </span>
        ) : null}
      </div>

      <div className="mb-4 overflow-hidden rounded-lg border border-border bg-white">
        {isPreviewLoading ? (
          <div className="flex h-[540px] items-center justify-center text-sm text-muted-foreground bg-muted/20">
            Renderizando preview fiel...
          </div>
        ) : previewHtml ? (
          <iframe
            title="Resume Preview"
            srcDoc={previewHtml}
            className="h-[540px] w-full bg-white"
            sandbox="allow-same-origin"
          />
        ) : (
          <div className="flex h-[540px] items-center justify-center text-sm text-muted-foreground bg-muted/20">
            Preview indisponível.
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome</label>
        <Input
          value={name}
          onChange={(event) => onApplyEdits({ name: event.target.value })}
          className="border-border bg-background text-foreground"
        />
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Titulo</label>
        <Input
          value={title}
          onChange={(event) => onApplyEdits({ title: event.target.value })}
          className="border-border bg-background text-foreground"
        />
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Resumo</label>
        <Textarea
          value={summary}
          onChange={(event) => onApplyEdits({ summary: event.target.value })}
          className="min-h-24 border-border bg-background text-foreground"
        />
      </div>

      <div className="mt-4 rounded-lg border border-border bg-muted/30 p-3">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Edicao avancada (JSON)
        </label>
        <Textarea
          value={jsonDraft}
          onChange={(event) => setJsonDraft(event.target.value)}
          className="mt-2 min-h-32 border-border bg-background text-xs text-foreground"
        />
        <Button
          type="button"
          onClick={applyJsonDraft}
          variant="outline"
          className="mt-2 text-foreground"
        >
          Aplicar JSON no draft local
        </Button>
      </div>

      {previewError ? <p className="mt-3 text-sm text-red-600">{previewError}</p> : null}
    </section>
  );
}
