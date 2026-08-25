import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  FULLSCREEN_DEFAULT_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
} from './resumePreview.constants';
import { useResumePreviewState } from './useResumePreviewState';

describe('useResumePreviewState', () => {
  it('clamps regular and fullscreen zoom controls', () => {
    const { result } = renderHook(() => useResumePreviewState());

    act(() => {
      Array.from({ length: 20 }).forEach(() => result.current.handleZoom('out'));
    });
    expect(result.current.zoom).toBe(MIN_ZOOM);

    act(() => {
      Array.from({ length: 20 }).forEach(() => result.current.handleZoom('in'));
    });
    expect(result.current.zoom).toBe(MAX_ZOOM);

    act(() => {
      result.current.openFullscreenPreview();
    });
    expect(result.current.isFullscreenOpen).toBe(true);
    expect(result.current.fullscreenZoom).toBe(FULLSCREEN_DEFAULT_ZOOM);
  });
});
