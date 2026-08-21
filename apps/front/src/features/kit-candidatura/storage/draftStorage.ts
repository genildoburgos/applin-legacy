import type { KitCandidaturaDraft, PersistedKitCandidaturaDraft } from '../domain';
import { STORAGE_KEY, DRAFT_TTL_MS } from '../lib/constants';

function canUseLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__test_ls__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function isDraftExpired(savedAt: number, now: number = Date.now()): boolean {
  return (now - savedAt) > DRAFT_TTL_MS;
}

export function saveDraft(draft: KitCandidaturaDraft): boolean {
  if (!canUseLocalStorage()) return false;

  try {
    const now = Date.now();
    const persisted: PersistedKitCandidaturaDraft = {
      version: 1,
      data: draft,
      savedAt: now,
      expiresAt: now + DRAFT_TTL_MS,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft(): KitCandidaturaDraft | null {
  if (!canUseLocalStorage()) return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const persisted: PersistedKitCandidaturaDraft = JSON.parse(raw);

    if (persisted.version !== 1) {
      clearDraft();
      return null;
    }

    if (Date.now() > persisted.expiresAt) {
      clearDraft();
      return null;
    }

    return persisted.data;
  } catch {
    clearDraft();
    return null;
  }
}

export function clearDraft(): void {
  if (!canUseLocalStorage()) return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Silent failure
  }
}
