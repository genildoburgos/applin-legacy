import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadCanvasFormDraft,
  loadDraftFile,
  saveCanvasFormDraft,
  saveDraftFile,
} from '@/components/canvas/canvasRecovery';
import { useCanvasDraft } from './useCanvasDraft';

vi.mock('@/components/canvas/canvasRecovery', () => ({
  clearDraftFile: vi.fn(),
  loadCanvasFormDraft: vi.fn(),
  loadDraftFile: vi.fn(),
  saveCanvasFormDraft: vi.fn(),
  saveDraftFile: vi.fn(),
}));

describe('useCanvasDraft', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(loadCanvasFormDraft).mockReturnValue(null);
    vi.mocked(loadDraftFile).mockResolvedValue(null);
  });

  it('restores draft data and persisted file', async () => {
    const onRestore = vi.fn();
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });

    vi.mocked(loadCanvasFormDraft).mockReturnValue({
      email: 'user@example.com',
      jobDescription: 'Job description',
      selectedTemplate: 'harvard',
      selectedLanguage: 'pt',
      selectedLanguageManual: true,
      sourceMode: 'file',
      rawText: '',
      savedAt: Date.now(),
    });
    vi.mocked(loadDraftFile).mockResolvedValue(file);

    const { result } = renderHook(() => useCanvasDraft({
      snapshot: {
        jobDescription: '',
        email: '',
        selectedTemplate: 'harvard',
        targetLanguage: 'pt',
        isLangManual: false,
        sourceMode: null,
        rawText: '',
        file: null,
      },
      onRestore,
    }));

    await waitFor(() => {
      expect(result.current).toBe(true);
    });

    expect(onRestore).toHaveBeenCalledWith(expect.objectContaining({
      email: 'user@example.com',
      file,
      sourceMode: 'file',
      targetLanguage: 'pt',
    }));
  });

  it('persists form snapshot and file after mount', async () => {
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });

    const { result, rerender } = renderHook(
      ({ currentFile }) => useCanvasDraft({
        snapshot: {
          jobDescription: 'Job description',
          email: 'user@example.com',
          selectedTemplate: 'harvard',
          targetLanguage: 'pt',
          isLangManual: true,
          sourceMode: 'file',
          rawText: '',
          file: currentFile,
        },
        onRestore: vi.fn(),
      }),
      { initialProps: { currentFile: null as File | null } },
    );

    await waitFor(() => {
      expect(result.current).toBe(true);
    });

    rerender({ currentFile: file });

    await waitFor(() => {
      expect(saveCanvasFormDraft).toHaveBeenCalledWith(expect.objectContaining({
        email: 'user@example.com',
        sourceMode: 'file',
      }));
      expect(saveDraftFile).toHaveBeenCalledWith(file);
    });
  });
});
