'use client';

import { useEffect, useState } from 'react';
import { MOCK_JOBS } from '@/lib/mockJobs';
import type { TargetLanguage } from '@/features/canvas/domain';
import type { CanvasJobMode, CanvasSourceMode } from './canvas-flow.types';
import {
  clearDraftFile,
  loadCanvasFormDraft,
  loadDraftFile,
  saveCanvasFormDraft,
  saveDraftFile,
} from '@/components/canvas/canvasRecovery';

interface CanvasDraftSnapshot {
  jobDescription: string;
  email: string;
  selectedTemplate: string;
  targetLanguage: TargetLanguage;
  isLangManual: boolean;
  sourceMode: CanvasSourceMode;
  rawText: string;
  file: File | null;
}

interface CanvasDraftRestorePayload {
  email?: string;
  jobDescription?: string;
  selectedTemplate?: string;
  targetLanguage?: TargetLanguage;
  isLangManual?: boolean;
  sourceMode?: CanvasSourceMode;
  rawText?: string;
  file?: File | null;
  jobMode?: CanvasJobMode;
}

interface UseCanvasDraftParams {
  snapshot: CanvasDraftSnapshot;
  onRestore: (payload: CanvasDraftRestorePayload) => void;
}

function normalizeTargetLanguage(value: string | undefined): TargetLanguage | undefined {
  if (value === 'pt' || value === 'en' || value === 'es') return value;
  return undefined;
}

function normalizeSourceMode(value: string | null | undefined): CanvasSourceMode | undefined {
  if (value === 'file' || value === 'rawText' || value === null) return value;
  return undefined;
}

function inferJobMode(jobDescription: string): CanvasJobMode | undefined {
  if (!jobDescription) return undefined;

  const isExample = MOCK_JOBS.some(
    (job) =>
      job.description.pt === jobDescription ||
      job.description.en === jobDescription ||
      job.description.es === jobDescription,
  );

  return isExample ? 'example' : undefined;
}

export function useCanvasDraft({ snapshot, onRestore }: UseCanvasDraftParams): boolean {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initDraft = async () => {
      try {
        const draft = loadCanvasFormDraft();
        if (!draft) return;

        const sourceMode = normalizeSourceMode(draft.sourceMode);
        const restoredFile = sourceMode === 'file' ? await loadDraftFile() : null;

        onRestore({
          email: draft.email || undefined,
          jobDescription: draft.jobDescription || undefined,
          selectedTemplate: draft.selectedTemplate || undefined,
          targetLanguage: normalizeTargetLanguage(draft.selectedLanguage),
          isLangManual: draft.selectedLanguageManual,
          sourceMode,
          rawText: draft.rawText || undefined,
          file: restoredFile,
          jobMode: inferJobMode(draft.jobDescription),
        });
      } catch {
        // Draft recovery is best-effort; the flow must remain usable.
      } finally {
        setMounted(true);
      }
    };

    void initDraft();
  }, [onRestore]);

  useEffect(() => {
    if (!mounted) return;

    saveCanvasFormDraft({
      jobDescription: snapshot.jobDescription,
      email: snapshot.email,
      selectedTemplate: snapshot.selectedTemplate,
      selectedLanguage: snapshot.targetLanguage,
      selectedLanguageManual: snapshot.isLangManual,
      sourceMode: snapshot.sourceMode,
      rawText: snapshot.rawText,
    });
  }, [
    snapshot.email,
    snapshot.isLangManual,
    snapshot.jobDescription,
    snapshot.rawText,
    snapshot.selectedTemplate,
    snapshot.sourceMode,
    snapshot.targetLanguage,
    mounted,
  ]);

  useEffect(() => {
    if (!mounted) return;
    if (snapshot.file) {
      saveDraftFile(snapshot.file);
      return;
    }
    clearDraftFile();
  }, [snapshot.file, mounted]);

  return mounted;
}
