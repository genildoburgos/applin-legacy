import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateEmail, validateTextLength, validateFile } from './validation';
import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from './constants';

describe('Kit Candidatura - Validation (Property Tests)', () => {
  describe('Property 1: Email validation correctness', () => {
    it('returns true for strings with exactly one @, char before @, and dot in domain', () => {
      const validEmail = fc.tuple(
        fc.stringOf(fc.char().filter((c) => c !== '@' && c !== ' '), { minLength: 1, maxLength: 20 }),
        fc.stringOf(fc.char().filter((c) => c !== '@' && c !== ' ' && c !== '.'), { minLength: 1, maxLength: 10 }),
        fc.stringOf(fc.char().filter((c) => c !== '@' && c !== ' ' && c !== '.'), { minLength: 1, maxLength: 10 }),
      ).map(([local, domainPart, tld]) => `${local}@${domainPart}.${tld}`);

      fc.assert(
        fc.property(validEmail, (email) => {
          expect(validateEmail(email)).toBe(true);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false for strings without @', () => {
      const noAt = fc.stringOf(fc.char().filter((c) => c !== '@'), { minLength: 0, maxLength: 50 });

      fc.assert(
        fc.property(noAt, (str) => {
          expect(validateEmail(str)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false for strings with multiple @', () => {
      const multiAt = fc.tuple(
        fc.string({ minLength: 1, maxLength: 10 }),
        fc.string({ minLength: 1, maxLength: 10 }),
        fc.string({ minLength: 1, maxLength: 10 }),
      ).map(([a, b, c]) => `${a}@${b}@${c}`);

      fc.assert(
        fc.property(multiAt, (str) => {
          expect(validateEmail(str)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false when nothing before @', () => {
      const nothingBefore = fc.string({ minLength: 1, maxLength: 20 })
        .filter((s) => !s.includes('@'))
        .map((domain) => `@${domain}.com`);

      fc.assert(
        fc.property(nothingBefore, (str) => {
          expect(validateEmail(str)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false when domain has no dot', () => {
      const noDot = fc.tuple(
        fc.stringOf(fc.char().filter((c) => c !== '@'), { minLength: 1, maxLength: 10 }),
        fc.stringOf(fc.char().filter((c) => c !== '@' && c !== '.'), { minLength: 1, maxLength: 10 }),
      ).map(([local, domain]) => `${local}@${domain}`);

      fc.assert(
        fc.property(noDot, (str) => {
          expect(validateEmail(str)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 5: Text length bounded validation', () => {
    it('returns true iff trimmed length is within [min, max]', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 0, maxLength: 200 }),
          fc.integer({ min: 0, max: 50 }),
          fc.integer({ min: 50, max: 200 }),
          (str, min, max) => {
            const trimmedLen = str.trim().length;
            const expected = trimmedLen >= min && trimmedLen <= max;
            expect(validateTextLength(str, min, max)).toBe(expected);
          },
        ),
        { numRuns: 200 },
      );
    });

    it('strings of only whitespace have trimmed length 0', () => {
      const whitespaceOnly = fc.stringOf(fc.constantFrom(' ', '\t', '\n'), { minLength: 1, maxLength: 50 });

      fc.assert(
        fc.property(whitespaceOnly, (str) => {
          // With min > 0, should fail
          expect(validateTextLength(str, 1, 100)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 6: File upload validation', () => {
    it('returns true only for PDF/DOCX mime types and size ≤ 5MB', () => {
      const validMime = fc.constantFrom(...ACCEPTED_MIME_TYPES);
      const validSize = fc.integer({ min: 1, max: MAX_FILE_SIZE_BYTES });

      fc.assert(
        fc.property(validMime, validSize, (mime, size) => {
          expect(validateFile(mime, size)).toBe(true);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false for invalid mime types regardless of size', () => {
      const invalidMime = fc.string({ minLength: 1, maxLength: 50 }).filter(
        (s) => !(ACCEPTED_MIME_TYPES as readonly string[]).includes(s),
      );
      const anySize = fc.integer({ min: 1, max: MAX_FILE_SIZE_BYTES });

      fc.assert(
        fc.property(invalidMime, anySize, (mime, size) => {
          expect(validateFile(mime, size)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false for size > 5MB regardless of mime type', () => {
      const validMime = fc.constantFrom(...ACCEPTED_MIME_TYPES);
      const tooLarge = fc.integer({ min: MAX_FILE_SIZE_BYTES + 1, max: MAX_FILE_SIZE_BYTES * 3 });

      fc.assert(
        fc.property(validMime, tooLarge, (mime, size) => {
          expect(validateFile(mime, size)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });

    it('returns false for size 0 or negative', () => {
      const validMime = fc.constantFrom(...ACCEPTED_MIME_TYPES);
      const zeroOrNeg = fc.integer({ min: -1000, max: 0 });

      fc.assert(
        fc.property(validMime, zeroOrNeg, (mime, size) => {
          expect(validateFile(mime, size)).toBe(false);
        }),
        { numRuns: 100 },
      );
    });
  });
});
