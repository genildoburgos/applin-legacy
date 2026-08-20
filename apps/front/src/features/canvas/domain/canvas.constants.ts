export const INPUT_PAYLOAD_KEY = 'applin_canvas_input_payload';
export const CANVAS_STATE_KEY = 'applin_canvas_resume_state';
export const CANVAS_DRAFT_KEY = 'applin-canvas3-draft';

export const ASSISTANT_CONTEXT_KEY = 'applin_assistant_context';
export const ASSISTANT_MESSAGES_KEY = 'applin_assistant_messages';
export const ASSISTANT_STATUS_KEY = 'applin_assistant_status';
export const ASSISTANT_INDEX_KEY = 'applin_assistant_index';

export const CANVAS_INPUT_PAYLOAD_TTL_MS = 10 * 60 * 1000;
export const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000;
export const CANVAS_DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const JOB_LENGTH_VALIDATION_VISIBLE_MS = 3500;
export const MIN_RESUME_OCR_CHARS = 120;
export const RESUME_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const RESUME_ALLOWED_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.png',
  '.jpg',
  '.jpeg',
] as const;

export const RESUME_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
] as const;

export const CANVAS_DRAFT_DB_NAME = 'applin-draft-db';
export const CANVAS_DRAFT_FILE_STORE_NAME = 'files';
export const CANVAS_DRAFT_DB_VERSION = 1;
export const CANVAS_DRAFT_FILE_KEY = 'resume-file';
