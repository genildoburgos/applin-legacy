import type { CanvasV2State } from './canvas-v2.types';

export const CANVAS_V2_SESSION_KEY = 'applin_canvas_v2_state';

export function serializeCanvasV2State(state: CanvasV2State): string {
  return JSON.stringify(state);
}

export function parseCanvasV2State(value: string | null): CanvasV2State | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return null;
    const state = parsed as Partial<CanvasV2State>;
    if (state.version !== 1 || !state.step || !state.profile) return null;
    return state as CanvasV2State;
  } catch {
    return null;
  }
}
