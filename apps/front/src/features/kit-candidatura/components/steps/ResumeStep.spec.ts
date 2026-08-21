import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';

describe('Kit Candidatura - Resume Step (Property Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
    useKitCandidaturaStore.getState().resetFlow();
  });

  describe('Property 7: Resume input mode mutual exclusivity', () => {
    it('switching to file mode clears text content', () => {
      const fileAction = fc.record({
        type: fc.constant('file' as const),
        fileName: fc.string({ minLength: 1, maxLength: 20 }).map((s) => `${s}.pdf`),
        base64: fc.base64String({ minLength: 10, maxLength: 50 }),
      });

      const textAction = fc.record({
        type: fc.constant('text' as const),
        text: fc.string({ minLength: 100, maxLength: 200 }),
      });

      const actionSeq = fc.array(fc.oneof(fileAction, textAction), { minLength: 1, maxLength: 15 });

      fc.assert(
        fc.property(actionSeq, (actions) => {
          const store = useKitCandidaturaStore.getState();

          let lastMode: 'file' | 'text' | null = null;

          for (const action of actions) {
            if (action.type === 'file') {
              store.updateDraft({
                resumeMode: 'file',
                resumeFileBase64: (action as { base64: string }).base64,
                resumeFileName: (action as { fileName: string }).fileName,
                resumeFileMimeType: 'application/pdf',
                resumeRawText: '', // Clears text
              });
              lastMode = 'file';
            } else {
              store.updateDraft({
                resumeMode: 'text',
                resumeRawText: (action as { text: string }).text,
                resumeFileBase64: null, // Clears file
                resumeFileName: null,
                resumeFileMimeType: null,
              });
              lastMode = 'text';
            }
          }

          const finalState = useKitCandidaturaStore.getState().draft;

          if (lastMode === 'file') {
            expect(finalState.resumeRawText).toBe('');
            expect(finalState.resumeFileBase64).not.toBeNull();
          } else if (lastMode === 'text') {
            expect(finalState.resumeFileBase64).toBeNull();
            expect(finalState.resumeFileName).toBeNull();
            expect(finalState.resumeRawText.length).toBeGreaterThan(0);
          }

          // At any point, exactly one mode has content
          const hasFile = finalState.resumeFileBase64 !== null;
          const hasText = finalState.resumeRawText.trim().length > 0;
          expect(hasFile && hasText).toBe(false); // Never both
        }),
        { numRuns: 100 },
      );
    });
  });
});
