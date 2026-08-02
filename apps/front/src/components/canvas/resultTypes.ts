/** localStorage key for temporary input payload */
export const INPUT_PAYLOAD_KEY = 'applin_canvas_input_payload';

/** localStorage key for persisted generation results (existing) */
export const CANVAS_STATE_KEY = 'applin_canvas_resume_state';

/**
 * Serializable representation of the form submission data.
 * Stored in localStorage to survive the page redirect.
 */
export interface InputPayload {
  email: string;
  rawText: string;
  fileBase64: string | null; // File encoded as base64 data URI
  fileName: string | null;
  fileMimeType: string | null;
  jobDescription: string;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  extractionId?: string;
  extractionToken?: string;
  extractionSourceHash?: string;
  savedAt: number; // epoch ms for TTL check
}

/**
 * State machine for the Result_Page lifecycle.
 */
export type ResultPageStatus =
  | 'loading'       // API call in progress, showing skeletons in-place
  | 'revealing'     // Data received, sections animating in sequentially
  | 'complete'      // All sections visible, checkout CTA shown
  | 'error'         // API error occurred
  | 'recovering';   // Loading from recovery URL params

/**
 * Reveal sequence order — fixed, not configurable.
 */
export const REVEAL_ORDER = [
  'score',
  'improvements',
  'keywords',
  'preview',
] as const;

export type RevealSection = (typeof REVEAL_ORDER)[number];

/**
 * Stagger configuration for Framer Motion reveal.
 */
export interface RevealConfig {
  /** Delay in ms between each section reveal */
  staggerDelayMs: number; // 400ms default
  /** Duration of each section's entrance animation */
  animationDurationMs: number; // 500ms default
}

/**
 * Error payload for Result_Page error state.
 */
export interface ResultError {
  type: 'timeout' | 'throttle' | 'generic' | 'session_expired';
  message: string;
  retryAfterMs?: number; // for throttle countdown
}
