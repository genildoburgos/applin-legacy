export const FORM_DRAFT_KEY = 'applin_services_form_draft';
export const LEGACY_CANVAS_DRAFT_KEY = 'applin-canvas3-draft';

export const DRAFT_DB_NAME = 'applin-draft-db';
export const DRAFT_DB_VERSION = 1;
export const DRAFT_FILE_STORE_NAME = 'files';
export const DRAFT_FILE_KEY = 'resume-file';

export interface ServicesFormDraft {
  email?: string;
  profession?: string;
  jobDescription?: string;
  hasJob?: boolean;
  selectedLanguage?: string;
  selectedTemplate?: string;
  rawText?: string;
  sourceMode?: 'upload' | 'text' | 'file';
  savedAt?: number;
}

export function saveServicesFormDraft(draft: Omit<ServicesFormDraft, 'savedAt'>): void {
  try {
    if (typeof window === 'undefined') return;
    const data: ServicesFormDraft = {
      ...draft,
      savedAt: Date.now(),
    };
    const json = JSON.stringify(data);
    localStorage.setItem(FORM_DRAFT_KEY, json);
    localStorage.setItem(LEGACY_CANVAS_DRAFT_KEY, json);
  } catch {
    // Silent fail for storage restrictions
  }
}

export function loadServicesFormDraft(): ServicesFormDraft | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(FORM_DRAFT_KEY) || localStorage.getItem(LEGACY_CANVAS_DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as ServicesFormDraft;
    if (typeof parsed !== 'object' || parsed === null) {
      localStorage.removeItem(FORM_DRAFT_KEY);
      localStorage.removeItem(LEGACY_CANVAS_DRAFT_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function clearServicesFormDraft(): void {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(FORM_DRAFT_KEY);
    localStorage.removeItem(LEGACY_CANVAS_DRAFT_KEY);
    void clearDraftFile();
  } catch {
    // Silent fail
  }
}

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(DRAFT_DB_NAME, DRAFT_DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAFT_FILE_STORE_NAME)) {
        db.createObjectStore(DRAFT_FILE_STORE_NAME);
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
      const transaction = db.transaction(DRAFT_FILE_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(DRAFT_FILE_STORE_NAME);
      const request = store.put(
        {
          arrayBuffer,
          name: file.name,
          type: file.type,
          lastModified: file.lastModified,
        },
        DRAFT_FILE_KEY
      );
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Silent fail for IndexedDB storage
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
      const transaction = db.transaction(DRAFT_FILE_STORE_NAME, 'readonly');
      const store = transaction.objectStore(DRAFT_FILE_STORE_NAME);
      const request = store.get(DRAFT_FILE_KEY);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve((request.result as DraftFileRecord | File | Blob) || null);
    });

    if (!result) return null;

    if (typeof window !== 'undefined') {
      if (window.File && result instanceof window.File) {
        return result;
      }
      if (window.Blob && result instanceof window.Blob) {
        return new File([result], 'curriculo.pdf', { type: result.type });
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
      const transaction = db.transaction(DRAFT_FILE_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(DRAFT_FILE_STORE_NAME);
      const request = store.delete(DRAFT_FILE_KEY);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Silent fail
  }
}
