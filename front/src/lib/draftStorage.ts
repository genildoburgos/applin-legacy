const DRAFT_KEY = 'applin_draft';
const DRAFT_FILE_DB = 'applin_draft_db';
const DRAFT_FILE_STORE = 'draft_files';
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const LARGE_FILE_THRESHOLD_BYTES = 2 * 1024 * 1024;

export type DraftFileStorageMode = 'memory' | 'metadata_only' | 'indexeddb';

export interface DraftFileMeta {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  storageMode: DraftFileStorageMode;
  indexedDbKey: string | null;
}

export interface PersistedDraft {
  version: number;
  draftId: string;
  expiresAt: string;
  savedAt: string;
  fsmState: string;
  candidateId: string | null;
  resumeId: string | null;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  selectedTemplate: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  sourceFileMeta: DraftFileMeta | null;
  previewData: Record<string, unknown> | null;
  inlineEdits: Record<string, unknown>;
  recovery: {
    shouldResumeAfterAuth: boolean;
    returnTo: '/curriculos';
    authSource: 'google' | 'email' | null;
  };
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function openDraftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DRAFT_FILE_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAFT_FILE_STORE)) {
        db.createObjectStore(DRAFT_FILE_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putBlob(key: string, file: File): Promise<void> {
  const db = await openDraftDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, 'readwrite');
    tx.objectStore(DRAFT_FILE_STORE).put(file, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function getBlob(key: string): Promise<Blob | null> {
  const db = await openDraftDb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, 'readonly');
    const req = tx.objectStore(DRAFT_FILE_STORE).get(key);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return blob;
}

async function deleteBlob(key: string): Promise<void> {
  const db = await openDraftDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, 'readwrite');
    tx.objectStore(DRAFT_FILE_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function buildDraftFileMeta(
  draftId: string,
  file: File,
): Promise<DraftFileMeta> {
  if (!isBrowser()) {
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      storageMode: 'memory',
      indexedDbKey: null,
    };
  }

  if (file.size > LARGE_FILE_THRESHOLD_BYTES) {
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      storageMode: 'metadata_only',
      indexedDbKey: null,
    };
  }

  const key = `${draftId}:${file.lastModified}:${file.name}`;
  try {
    await putBlob(key, file);
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      storageMode: 'indexeddb',
      indexedDbKey: key,
    };
  } catch {
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      storageMode: 'metadata_only',
      indexedDbKey: null,
    };
  }
}

export async function recoverDraftFile(meta: DraftFileMeta | null): Promise<File | null> {
  if (!isBrowser() || !meta) return null;
  if (meta.storageMode !== 'indexeddb' || !meta.indexedDbKey) return null;

  try {
    const blob = await getBlob(meta.indexedDbKey);
    if (!blob) return null;
    return new File([blob], meta.name, { type: meta.type, lastModified: meta.lastModified });
  } catch {
    return null;
  }
}

export async function clearDraftFile(meta: DraftFileMeta | null): Promise<void> {
  if (!isBrowser() || !meta?.indexedDbKey) return;
  await deleteBlob(meta.indexedDbKey);
}

export function loadPersistedDraft(): PersistedDraft | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(DRAFT_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as PersistedDraft;
    if (!parsed?.expiresAt || Date.now() > Date.parse(parsed.expiresAt)) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return parsed;
  } catch {
    window.localStorage.removeItem(DRAFT_KEY);
    return null;
  }
}

export function savePersistedDraft(
  payload: Omit<PersistedDraft, 'savedAt' | 'expiresAt' | 'version'>,
): void {
  if (!isBrowser()) return;
  const now = new Date();
  const persisted: PersistedDraft = {
    ...payload,
    version: 2,
    savedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + DEFAULT_TTL_MS).toISOString(),
  };
  window.localStorage.setItem(DRAFT_KEY, JSON.stringify(persisted));
}

export function clearPersistedDraft(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(DRAFT_KEY);
}
