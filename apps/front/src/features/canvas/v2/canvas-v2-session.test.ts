import { describe, expect, it } from 'vitest';
import { parseCanvasV2State, serializeCanvasV2State } from './canvas-v2-session';
import type { CanvasV2State } from './canvas-v2.types';

const state: CanvasV2State = {
  version: 1,
  step: 'review',
  goal: 'scratch',
  source: 'scratch',
  profile: { name: 'Ana', email: 'ana@example.com', desiredRole: 'Vendas', summary: '', experience: '' },
  decision: null,
};

describe('Canvas V2 session', () => {
  it('round-trips a serializable wizard state', () => {
    expect(parseCanvasV2State(serializeCanvasV2State(state))).toEqual(state);
  });

  it('rejects malformed or incompatible state', () => {
    expect(parseCanvasV2State('{"version":2}')).toBeNull();
    expect(parseCanvasV2State('invalid')).toBeNull();
  });
});
