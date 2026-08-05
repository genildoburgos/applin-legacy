import { INPUT_PAYLOAD_KEY, InputPayload } from './resultTypes';

export const CANVAS_STATE_KEY = 'applin_canvas_resume_state';
export const PUBLIC_RECOVERY_EXPIRED_MESSAGE =
  'Esta versao otimizada expirou e precisa ser gerada novamente para continuar.';

interface StatusErrorShape {
  response?: {
    status?: number;
  };
}

export function isExpiredPublicRecoveryError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  return (error as StatusErrorShape).response?.status === 410;
}

export function stripRecoveryParams(search: string): string {
  const params = new URLSearchParams(search);
  params.delete('resumeId');
  params.delete('token');

  const nextQuery = params.toString();
  return `/canvas${nextQuery ? `?${nextQuery}` : ''}`;
}

export function clearPersistedCanvasRecoveryState(
  storage: Pick<Storage, 'removeItem'>,
): void {
  storage.removeItem(CANVAS_STATE_KEY);
}

// Write (on Canvas_Form submit)
export function persistInputPayload(payload: InputPayload): void {
  localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify(payload));
}

// Read (on Result_Page mount)
export function readInputPayload(): InputPayload | null {
  const raw = localStorage.getItem(INPUT_PAYLOAD_KEY);
  if (!raw) return null;
  const parsed: InputPayload = JSON.parse(raw);
  // TTL check: 10 minutes max (input should be consumed quickly)
  const TTL_MS = 10 * 60 * 1000;
  if (Date.now() - parsed.savedAt > TTL_MS) {
    localStorage.removeItem(INPUT_PAYLOAD_KEY);
    return null;
  }
  return parsed;
}

export const CANVAS_DRAFT_KEY = 'applin-form-draft';
const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface CanvasFormDraft {
  jobDescription: string;
  email: string;
  selectedTemplate: string;
  selectedLanguage: string;
  selectedLanguageManual?: boolean;
  sourceMode: string | null;
  rawText: string;
  extractionId?: string;
  extractionToken?: string;
  extractionStatus?: 'idle' | 'processing' | 'completed' | 'failed';
  extractionSourceHash?: string;
  canvasStep?: string;
  savedAt: number;
}

export function saveCanvasFormDraft(draft: Omit<CanvasFormDraft, 'savedAt'>): void {
  try {
    if (typeof window === 'undefined') return;
    const data: CanvasFormDraft = {
      ...draft,
      savedAt: Date.now(),
    };
    localStorage.setItem(CANVAS_DRAFT_KEY, JSON.stringify(data));
  } catch {
    // Treat LocalStorage errors silently
  }
}

export function loadCanvasFormDraft(): CanvasFormDraft | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(CANVAS_DRAFT_KEY);
    if (!raw) return null;
    const parsed: CanvasFormDraft = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if (!parsed.savedAt || Date.now() - parsed.savedAt > DRAFT_TTL_MS) {
      localStorage.removeItem(CANVAS_DRAFT_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const DB_NAME = 'applin-draft-db';
const STORE_NAME = 'files';
const DB_VERSION = 1;

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

export async function saveDraftFile(file: File): Promise<void> {
  try {
    const db = await getDB();
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error || new Error('Failed to read file as array buffer'));
      reader.readAsArrayBuffer(file);
    });

    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({
        arrayBuffer,
        name: file.name,
        type: file.type,
        lastModified: file.lastModified,
      }, 'resume-file');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Treat IndexedDB errors silently
  }
}

interface DraftFileRecord {
  arrayBuffer?: ArrayBuffer;
  blob?: Blob;
  name: string;
  type: string;
  lastModified?: number;
}

export async function loadDraftFile(): Promise<File | null> {
  try {
    const db = await getDB();
    const result = await new Promise<DraftFileRecord | File | Blob | null>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('resume-file');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve((request.result as DraftFileRecord | File | Blob) || null);
    });

    if (!result) return null;

    // Handle legacy database states gracefully (backward compatibility)
    if (typeof window !== 'undefined') {
      if (window.File && result instanceof window.File) {
        return result;
      }
      if (window.Blob && result instanceof window.Blob) {
        return new File([result], 'resume.pdf', { type: result.type });
      }
    }

    if (result && typeof result === 'object') {
      const record = result as DraftFileRecord;
      if (record.arrayBuffer) {
        return new File([record.arrayBuffer], record.name, {
          type: record.type,
          lastModified: record.lastModified || Date.now(),
        });
      }
      if (record.blob) {
        return new File([record.blob], record.name, {
          type: record.type,
          lastModified: record.lastModified || Date.now(),
        });
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function clearDraftFile(): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete('resume-file');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Treat IndexedDB errors silently
  }
}

export function clearCanvasFormDraft(): void {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CANVAS_DRAFT_KEY);
    clearDraftFile();
  } catch {
    // Treat LocalStorage/IndexedDB errors silently
  }
}

export function clearDraftExtractionState(): void {
  try {
    if (typeof window === 'undefined') return;
    const draft = loadCanvasFormDraft();
    if (!draft) return;
    delete draft.extractionId;
    delete draft.extractionToken;
    delete draft.extractionStatus;
    delete draft.extractionSourceHash;
    const rest = draft;
    localStorage.setItem(CANVAS_DRAFT_KEY, JSON.stringify(rest));
  } catch {
    // Treat LocalStorage errors silently
  }
}

// Cleanup (after successful generation)
export function clearInputPayload(): void {
  localStorage.removeItem(INPUT_PAYLOAD_KEY);
}
