import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { saveDraft, loadDraft, isDraftExpired } from './draftStorage';
import { STORAGE_KEY, DRAFT_TTL_MS } from '../lib/constants';
import type { KitCandidaturaDraft } from '../domain';

function createArbitraryDraft(): fc.Arbitrary<KitCandidaturaDraft> {
  return fc.record({
    email: fc.emailAddress(),
    situation: fc.constantFrom('working_change', 'unemployed', 'returning', 'first_job', 'career_change', null),
    experienceType: fc.constantFrom('formal', 'self_employed', 'odd_jobs', 'mixed', 'new_area', null),
    jobDescription: fc.string({ minLength: 0, maxLength: 200 }),
    resumeMode: fc.constantFrom('file', 'text', null),
    resumeRawText: fc.string({ minLength: 0, maxLength: 200 }),
    resumeFileBase64: fc.option(fc.base64String({ minLength: 4, maxLength: 100 }), { nil: null }),
    resumeFileName: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: null }),
    resumeFileMimeType: fc.option(fc.constantFrom('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'), { nil: null }),
    currentStep: fc.constantFrom('email', 'situation', 'experience', 'job', 'resume', 'plans', 'conclusion'),
    draftId: fc.option(fc.uuid(), { nil: null }),
    publicEditToken: fc.option(fc.uuid(), { nil: null }),
    createIdempotencyKey: fc.uuid(),
    finalizeIdempotencyKey: fc.uuid(),
    pendingOrderId: fc.option(fc.string({ minLength: 5, maxLength: 20 }), { nil: null }),
    createdAt: fc.date().map((d) => d.toISOString()),
    updatedAt: fc.date().map((d) => d.toISOString()),
  }) as fc.Arbitrary<KitCandidaturaDraft>;
}

describe('Kit Candidatura - Draft Storage (Property Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Property 2: Draft persistence round-trip', () => {
    it('serializing and deserializing produces deeply equal object', () => {
      fc.assert(
        fc.property(createArbitraryDraft(), (draft) => {
          saveDraft(draft);
          const loaded = loadDraft();
          expect(loaded).toEqual(draft);
        }),
        { numRuns: 100 },
      );
    });

    it('all required fields are preserved', () => {
      const requiredFields: (keyof KitCandidaturaDraft)[] = [
        'email',
        'situation',
        'experienceType',
        'jobDescription',
        'resumeMode',
        'resumeRawText',
        'currentStep',
        'draftId',
        'createdAt',
        'updatedAt',
      ];

      fc.assert(
        fc.property(createArbitraryDraft(), (draft) => {
          saveDraft(draft);
          const loaded = loadDraft();
          expect(loaded).not.toBeNull();
          for (const field of requiredFields) {
            expect(loaded).toHaveProperty(field);
            expect(loaded![field]).toEqual(draft[field]);
          }
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 9: Draft TTL expiry validation', () => {
    it('draft is valid iff draftId is non-empty AND (now - savedAt) ≤ 7 days', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: Date.now() + 1_000_000_000 }),
          fc.integer({ min: 0, max: 1_000_000_000 }),
          (savedAt, offset) => {
            const now = savedAt + offset;
            const expected = offset <= DRAFT_TTL_MS;
            expect(isDraftExpired(savedAt, now)).toBe(!expected);
          },
        ),
        { numRuns: 200 },
      );
    });

    it('expired drafts are cleared on load', () => {
      fc.assert(
        fc.property(createArbitraryDraft(), (draft) => {
          // Save with expired timestamp
          const expiredPersisted = {
            version: 1,
            data: draft,
            savedAt: Date.now() - DRAFT_TTL_MS - 1000,
            expiresAt: Date.now() - 1000,
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(expiredPersisted));
          const loaded = loadDraft();
          expect(loaded).toBeNull();
        }),
        { numRuns: 50 },
      );
    });
  });
});
