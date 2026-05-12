import { useState, useEffect } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { resumesService } from '@/services/resumes.service';

export function useAutoSave() {
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const inlineEdits = useCurriculosFlowStore((s) => s.inlineEdits);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const setError = useCurriculosFlowStore((s) => s.setError);

  const flushInlineEdits = async () => {
    if (!resumeId || !previewData) return;
    if (Object.keys(inlineEdits).length === 0) return;

    setIsAutoSaving(true);
    try {
      const updated = await resumesService.updateResume(resumeId, {
        data: previewData,
      });
      setDraftFields({
        previewData: (updated.data ?? updated.resumeData ?? previewData) as Record<string, unknown>,
        inlineEdits: {},
      });
      persistDraft();
      setLastSavedAt(new Date().toISOString());
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Falha ao salvar edições.';
      setError(message);
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handleApplyEdits = (updates: Record<string, unknown>) => {
    const base = (previewData ?? {}) as Record<string, unknown>;
    const next = { ...base, ...updates };
    setDraftFields({
      previewData: next,
      inlineEdits: { ...inlineEdits, ...updates },
    });
    persistDraft();
  };

  useEffect(() => {
    if (Object.keys(inlineEdits).length === 0 || !resumeId) return;

    const timer = setTimeout(() => {
      void flushInlineEdits();
    }, 5000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inlineEdits, resumeId]);

  return {
    isAutoSaving,
    lastSavedAt,
    flushInlineEdits,
    handleApplyEdits,
  };
}
