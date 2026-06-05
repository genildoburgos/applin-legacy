import { describe, expect, it, vi } from 'vitest';
import {
  CANVAS_STATE_KEY,
  PUBLIC_RECOVERY_EXPIRED_MESSAGE,
  clearPersistedCanvasRecoveryState,
  isExpiredPublicRecoveryError,
  stripRecoveryParams,
} from './canvasRecovery';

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
});
