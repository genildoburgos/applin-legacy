import { beforeEach, describe, expect, it } from 'vitest';
import { CANVAS_STATE_KEY, INPUT_PAYLOAD_KEY, type CanvasPersistedState } from '@/features/canvas/domain';
import {
  clearCanvasResultSession,
  loadCanvasResultState,
  saveCanvasResultState,
  saveGeneratedCanvasResult,
  saveRecoveredCanvasResult,
  updateCanvasResultState,
} from './canvas-session.service';

const freshState = (): CanvasPersistedState => ({
  email: 'user@example.com',
  resumeId: 'resume_123',
  publicEditToken: 'token_123',
  previewData: { name: 'User', template_key: 'harvard' },
  analysisData: null,
  selectedTemplate: 'harvard',
  targetLanguage: 'pt',
  jobDescription: 'Vaga de analista',
  savedAt: Date.now(),
});

describe('canvas-session.service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads a valid result state and removes an expired state', () => {
    saveCanvasResultState(freshState());
    expect(loadCanvasResultState()?.resumeId).toBe('resume_123');

    localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify({
      ...freshState(),
      savedAt: Date.now() - 25 * 60 * 60 * 1000,
    }));

    expect(loadCanvasResultState()).toBeNull();
    expect(localStorage.getItem(CANVAS_STATE_KEY)).toBeNull();
  });

  it('persists generated and recovered states using the same local session format', () => {
    localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify({ stale: true }));

    const generated = saveGeneratedCanvasResult({
      email: 'user@example.com',
      rawText: 'curriculo',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Vaga',
      selectedTemplate: 'modern',
      targetLanguage: 'en',
      savedAt: Date.now(),
    }, {
      resumeId: 'resume_generated',
      previewData: { name: 'User' },
      analysis: null,
      publicEditToken: 'token_generated',
    });

    expect(generated.selectedTemplate).toBe('modern');
    expect(localStorage.getItem(INPUT_PAYLOAD_KEY)).toBeNull();
    expect(loadCanvasResultState()?.resumeId).toBe('resume_generated');

    const recovered = saveRecoveredCanvasResult({
      resumeId: 'resume_recovered',
      candidateId: 'candidate_123',
      email: 'user@example.com',
      previewData: { template_key: 'executive' },
      analysis: null,
      jobDescription: 'Vaga recuperada',
      targetLanguage: 'es',
    }, 'token_recovered');

    expect(recovered.selectedTemplate).toBe('executive');
    expect(loadCanvasResultState()?.publicEditToken).toBe('token_recovered');
  });

  it('updates and clears the current result session', () => {
    saveCanvasResultState(freshState());

    updateCanvasResultState((state) => ({
      ...state,
      targetLanguage: 'en',
    }));

    expect(loadCanvasResultState()?.targetLanguage).toBe('en');

    clearCanvasResultSession();
    expect(localStorage.getItem(CANVAS_STATE_KEY)).toBeNull();
  });
});
