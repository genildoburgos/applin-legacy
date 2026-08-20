export const STORAGE_KEY = 'applin-kit-candidatura-draft';

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const POLLING_INTERVAL_MS = 1_000;
export const POLLING_MAX_DURATION_MS = 120_000;
export const POLLING_MAX_ATTEMPTS = 120;

export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const JOB_DESCRIPTION_MIN_LENGTH = 50;
export const JOB_DESCRIPTION_MAX_LENGTH = 10_000;

export const RESUME_TEXT_MIN_LENGTH = 100;
export const RESUME_TEXT_MAX_LENGTH = 50_000;

export const EMAIL_MAX_LENGTH = 254;
