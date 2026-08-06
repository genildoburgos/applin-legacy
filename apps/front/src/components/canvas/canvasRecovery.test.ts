import { describe, expect, it, vi } from 'vitest';
import {
  CANVAS_STATE_KEY,
  PUBLIC_RECOVERY_EXPIRED_MESSAGE,
  clearPersistedCanvasRecoveryState,
  isExpiredPublicRecoveryError,
  stripRecoveryParams,
  persistInputPayload,
  readInputPayload,
  clearInputPayload,
  CANVAS_DRAFT_KEY,
  saveCanvasFormDraft,
  loadCanvasFormDraft,
  clearDraftExtractionState,
  clearCanvasFormDraft,
  saveDraftFile,
  loadDraftFile,
  clearDraftFile,
} from './canvasRecovery';
import { INPUT_PAYLOAD_KEY, type InputPayload } from './resultTypes';

describe('canvasRecovery', () => {
  it('detects expired public recovery errors by HTTP 410', () => {
    expect(
      isExpiredPublicRecoveryError({ response: { status: 410 } }),
    ).toBe(true);
    expect(
      isExpiredPublicRecoveryError({ response: { status: 403 } }),
    ).toBe(false);
    expect(isExpiredPublicRecoveryError(null)).toBe(false);
  });

  it('strips recovery params and preserves remaining query params', () => {
    expect(stripRecoveryParams('?resumeId=res_1&token=abc&utm_source=meta')).toBe(
      '/canvas?utm_source=meta',
    );
    expect(stripRecoveryParams('?resumeId=res_1&token=abc')).toBe('/canvas');
  });

  it('clears persisted canvas recovery state', () => {
    const storage = {
      removeItem: vi.fn(),
    };

    clearPersistedCanvasRecoveryState(storage);

    expect(storage.removeItem).toHaveBeenCalledWith(CANVAS_STATE_KEY);
  });

  it('exports a stable expired message for the canvas flow', () => {
    expect(PUBLIC_RECOVERY_EXPIRED_MESSAGE).toContain('expirou');
  });

  it('persists, reads and clears input payload correctly', () => {
    const payload: InputPayload = {
      email: 'test@example.com',
      rawText: 'Resume text',
      fileBase64: 'data:text/plain;base64,dGVzdA==',
      fileName: 'test.txt',
      fileMimeType: 'text/plain',
      jobDescription: 'Job description',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now(),
    };

    persistInputPayload(payload);
    const read = readInputPayload();
    expect(read).toEqual(payload);

    clearInputPayload();
    expect(readInputPayload()).toBeNull();
  });

  it('reads null if payload is expired', () => {
    const expiredPayload: InputPayload = {
      email: 'test@example.com',
      rawText: 'Resume text',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Job description',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now() - 11 * 60 * 1000, // 11 minutes ago (TTL is 10 min)
    };

    persistInputPayload(expiredPayload);
    expect(readInputPayload()).toBeNull();
  });

  it('rejects invalid input payloads without throwing', () => {
    localStorage.setItem(CANVAS_DRAFT_KEY, 'not-used');
    localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify({
      email: 'test@example.com',
      savedAt: Date.now(),
    }));

    expect(readInputPayload()).toBeNull();
    expect(localStorage.getItem(INPUT_PAYLOAD_KEY)).toBeNull();
  });

  it('saves, loads and clears form draft correctly', () => {
    const draft = {
      email: 'draft@example.com',
      jobDescription: 'Frontend Dev Job',
      selectedTemplate: 'modern',
      selectedLanguage: 'en',
      sourceMode: 'rawText',
      rawText: 'Resume raw content text',
      extractionId: 'ext-1',
      extractionToken: 'token-1',
      extractionStatus: 'processing' as const,
      extractionSourceHash: 'hash-1',
    };

    saveCanvasFormDraft(draft);
    
    const loaded = loadCanvasFormDraft();
    expect(loaded).toBeDefined();
    expect(loaded?.email).toBe(draft.email);
    expect(loaded?.jobDescription).toBe(draft.jobDescription);
    expect(loaded?.selectedTemplate).toBe(draft.selectedTemplate);
    expect(loaded?.selectedLanguage).toBe(draft.selectedLanguage);
    expect(loaded?.sourceMode).toBe(draft.sourceMode);
    expect(loaded?.rawText).toBe(draft.rawText);
    expect(loaded?.extractionId).toBe(draft.extractionId);
    expect(loaded?.extractionToken).toBe(draft.extractionToken);
    expect(loaded?.extractionStatus).toBe(draft.extractionStatus);
    expect(loaded?.extractionSourceHash).toBe(draft.extractionSourceHash);
    expect(loaded?.savedAt).toBeLessThanOrEqual(Date.now());

    clearCanvasFormDraft();
    expect(loadCanvasFormDraft()).toBeNull();
  });

  it('clears only temporary extraction fields from the form draft', () => {
    saveCanvasFormDraft({
      email: 'draft@example.com',
      jobDescription: 'Frontend Dev Job',
      selectedTemplate: 'modern',
      selectedLanguage: 'en',
      sourceMode: 'file',
      rawText: '',
      extractionId: 'ext-1',
      extractionToken: 'token-1',
      extractionStatus: 'completed',
      extractionSourceHash: 'hash-1',
    });

    clearDraftExtractionState();

    const loaded = loadCanvasFormDraft();
    expect(loaded?.email).toBe('draft@example.com');
    expect(loaded?.extractionId).toBeUndefined();
    expect(loaded?.extractionToken).toBeUndefined();
    expect(loaded?.extractionStatus).toBeUndefined();
    expect(loaded?.extractionSourceHash).toBeUndefined();
  });

  it('returns null if form draft is expired', () => {
    const expiredDraft = {
      email: 'expired@example.com',
      jobDescription: 'Expired Job',
      selectedTemplate: 'harvard',
      selectedLanguage: 'pt',
      sourceMode: null,
      rawText: '',
      savedAt: Date.now() - 8 * 24 * 60 * 60 * 1000, // 8 days ago (TTL is 7 days)
    };

    localStorage.setItem(CANVAS_DRAFT_KEY, JSON.stringify(expiredDraft));
    expect(loadCanvasFormDraft()).toBeNull();
  });

  it('rejects invalid form drafts without throwing', () => {
    localStorage.setItem(CANVAS_DRAFT_KEY, JSON.stringify({
      email: 'draft@example.com',
      savedAt: Date.now(),
    }));

    expect(loadCanvasFormDraft()).toBeNull();
    expect(localStorage.getItem(CANVAS_DRAFT_KEY)).toBeNull();
  });

  it('silently catches localstorage access errors', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('LocalStorage blocked');
    });
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('LocalStorage blocked');
    });

    expect(() => saveCanvasFormDraft({
      email: 'err@example.com',
      jobDescription: 'Error Job',
      selectedTemplate: 'harvard',
      selectedLanguage: 'pt',
      sourceMode: null,
      rawText: '',
    })).not.toThrow();

    expect(loadCanvasFormDraft()).toBeNull();

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });

  it('manages files in indexedDB when indexedDB is available', async () => {
    const fakeFile = new File(['test'], 'resume.pdf', { type: 'application/pdf' });
    
    const fakeStore = {
      put: vi.fn().mockImplementation(() => {
        const req = { onerror: null, onsuccess: null } as unknown as IDBRequest<IDBValidKey>;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
      get: vi.fn().mockImplementation(() => {
        const req = {
          result: {
            blob: new Blob(['test'], { type: 'application/pdf' }),
            name: 'resume.pdf',
            type: 'application/pdf',
            lastModified: fakeFile.lastModified,
          },
          onerror: null,
          onsuccess: null,
        } as unknown as IDBRequest;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
      delete: vi.fn().mockImplementation(() => {
        const req = { onerror: null, onsuccess: null } as unknown as IDBRequest<undefined>;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
    };

    const fakeTx = {
      objectStore: vi.fn().mockReturnValue(fakeStore),
    };

    const fakeDb = {
      transaction: vi.fn().mockReturnValue(fakeTx),
      objectStoreNames: {
        contains: vi.fn().mockReturnValue(true),
      },
    };

    const originalIndexedDB = global.indexedDB;
    global.indexedDB = {
      open: vi.fn().mockImplementation(() => {
        const req = { result: fakeDb, onerror: null, onsuccess: null } as unknown as IDBOpenDBRequest;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
    } as unknown as IDBFactory;

    // Test saving
    await saveDraftFile(fakeFile);
    expect(fakeStore.put).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'resume.pdf',
        type: 'application/pdf',
        lastModified: fakeFile.lastModified,
      }),
      'resume-file'
    );

    // Test loading
    const loaded = await loadDraftFile();
    expect(loaded).toBeDefined();
    expect(loaded?.name).toBe(fakeFile.name);
    expect(loaded?.type).toBe(fakeFile.type);
    expect(loaded?.lastModified).toBe(fakeFile.lastModified);

    // Test clearing
    await clearDraftFile();
    expect(fakeStore.delete).toHaveBeenCalledWith('resume-file');

    global.indexedDB = originalIndexedDB;
  });

  it('loads files stored as ArrayBuffer in indexedDB', async () => {
    const fakeFile = new File(['test'], 'resume.pdf', { type: 'application/pdf' });
    const buffer = new Uint8Array([116, 101, 115, 116]).buffer;
    
    const fakeStore = {
      get: vi.fn().mockImplementation(() => {
        const req = {
          result: {
            arrayBuffer: buffer,
            name: 'resume.pdf',
            type: 'application/pdf',
            lastModified: fakeFile.lastModified,
          },
          onerror: null,
          onsuccess: null,
        } as unknown as IDBRequest;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
    };

    const fakeTx = {
      objectStore: vi.fn().mockReturnValue(fakeStore),
    };

    const fakeDb = {
      transaction: vi.fn().mockReturnValue(fakeTx),
      objectStoreNames: {
        contains: vi.fn().mockReturnValue(true),
      },
    };

    const originalIndexedDB = global.indexedDB;
    global.indexedDB = {
      open: vi.fn().mockImplementation(() => {
        const req = { result: fakeDb, onerror: null, onsuccess: null } as unknown as IDBOpenDBRequest;
        setTimeout(() => {
          if (req.onsuccess) {
            (req.onsuccess as unknown as () => void)();
          }
        }, 0);
        return req;
      }),
    } as unknown as IDBFactory;

    const loaded = await loadDraftFile();
    expect(loaded).toBeDefined();
    expect(loaded?.name).toBe('resume.pdf');
    expect(loaded?.type).toBe('application/pdf');
    expect(loaded?.lastModified).toBe(fakeFile.lastModified);

    global.indexedDB = originalIndexedDB;
  });
});
