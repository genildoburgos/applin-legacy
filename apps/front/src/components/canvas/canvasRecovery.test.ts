import { describe, expect, it, vi } from 'vitest';
import {
  CANVAS_STATE_KEY,
  PUBLIC_RECOVERY_EXPIRED_MESSAGE,
  clearPersistedCanvasRecoveryState,
  isExpiredPublicRecoveryError,
  stripRecoveryParams,
  persistInputPayload,
  readInputPayload,
  clearInputPayload,
} from './canvasRecovery';
import { InputPayload } from './resultTypes';

describe('canvasRecovery', () => {
  it('detects expired public recovery errors by HTTP 410', () => {
    expect(
      isExpiredPublicRecoveryError({ response: { status: 410 } }),
    ).toBe(true);
    expect(
      isExpiredPublicRecoveryError({ response: { status: 403 } }),
    ).toBe(false);
    expect(isExpiredPublicRecoveryError(null)).toBe(false);
  });

  it('strips recovery params and preserves remaining query params', () => {
    expect(stripRecoveryParams('?resumeId=res_1&token=abc&utm_source=meta')).toBe(
      '/canvas?utm_source=meta',
    );
    expect(stripRecoveryParams('?resumeId=res_1&token=abc')).toBe('/canvas');
  });

  it('clears persisted canvas recovery state', () => {
    const storage = {
      removeItem: vi.fn(),
    };

    clearPersistedCanvasRecoveryState(storage);

    expect(storage.removeItem).toHaveBeenCalledWith(CANVAS_STATE_KEY);
  });

  it('exports a stable expired message for the canvas flow', () => {
    expect(PUBLIC_RECOVERY_EXPIRED_MESSAGE).toContain('expirou');
  });

  it('persists, reads and clears input payload correctly', () => {
    const payload: InputPayload = {
      email: 'test@example.com',
      rawText: 'Resume text',
      fileBase64: 'data:text/plain;base64,dGVzdA==',
      fileName: 'test.txt',
      fileMimeType: 'text/plain',
      jobDescription: 'Job description',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now(),
    };

    persistInputPayload(payload);
    const read = readInputPayload();
    expect(read).toEqual(payload);

    clearInputPayload();
    expect(readInputPayload()).toBeNull();
  });

  it('reads null if payload is expired', () => {
    const expiredPayload: InputPayload = {
      email: 'test@example.com',
      rawText: 'Resume text',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Job description',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now() - 11 * 60 * 1000, // 11 minutes ago (TTL is 10 min)
    };

    persistInputPayload(expiredPayload);
    expect(readInputPayload()).toBeNull();
  });
});
