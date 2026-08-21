import {
  ACCEPTED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from './constants';

/**
 * Validates email format: exactly one @, at least one char before @,
 * and domain portion (after @) contains at least one dot.
 */
export function validateEmail(value: string): boolean {
  if (!value) return false;
  const atIndex = value.indexOf('@');
  if (atIndex < 1) return false;
  // Ensure exactly one @
  if (value.indexOf('@', atIndex + 1) !== -1) return false;
  const domain = value.slice(atIndex + 1);
  if (!domain || domain.indexOf('.') === -1) return false;
  return true;
}

/**
 * Validates that trimmed text length is within [min, max].
 */
export function validateTextLength(
  value: string,
  min: number,
  max: number,
): boolean {
  const trimmed = value.trim();
  return trimmed.length >= min && trimmed.length <= max;
}

/**
 * Validates job description (50–10000 chars trimmed).
 */
export function validateJobDescription(value: string): boolean {
  return validateTextLength(value, 50, 10_000);
}

/**
 * Validates resume text (100–50000 chars trimmed).
 */
export function validateResumeText(value: string): boolean {
  return validateTextLength(value, 100, 50_000);
}

/**
 * Validates file upload: must be PDF or DOCX and ≤ 5MB.
 */
export function validateFile(mimeType: string, sizeBytes: number): boolean {
  const isValidType = (ACCEPTED_MIME_TYPES as readonly string[]).includes(mimeType);
  const isValidSize = sizeBytes > 0 && sizeBytes <= MAX_FILE_SIZE_BYTES;
  return isValidType && isValidSize;
}
