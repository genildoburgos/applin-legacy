import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useResumeExport } from './useResumeExport';

const {
  fetchCreditsMock,
  generatePdfMock,
  getDownloadUrlMock,
  updateResumeMock,
  writeClipboardMock,
  trackEventMock,
  toastSuccessMock,
  setErrorMock,
} = vi.hoisted(() => ({
  fetchCreditsMock: vi.fn(async () => undefined),
  generatePdfMock: vi.fn(async () => ({ status: 'ready' })),
  getDownloadUrlMock: vi.fn(),
  updateResumeMock: vi.fn(async () => ({ data: { name: 'Updated' } })),
  writeClipboardMock: vi.fn(async () => undefined),
  trackEventMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  setErrorMock: vi.fn(),
}));

const flowState = {
  selectedTemplate: 'minimalist',
  previewData: { name: 'Test' } as Record<string, unknown> | null,
  inlineEdits: {} as Record<string, unknown>,
  setDraftFields: vi.fn(),
  persistDraft: vi.fn(),
  setError: setErrorMock,
};

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: { fetchCredits: () => Promise<void> }) => unknown) =>
    selector({ fetchCredits: fetchCreditsMock }),
}));

vi.mock('@/store/curriculosFlowStore', () => {
  const hook = (selector: (state: typeof flowState) => unknown) => selector(flowState);
  Object.assign(hook, {
    getState: () => flowState,
  });
  return { useCurriculosFlowStore: hook };
});

vi.mock('@/services/resumes.service', () => ({
  resumesService: {
    generatePdf: generatePdfMock,
    getDownloadUrl: getDownloadUrlMock,
    updateResume: updateResumeMock,
  },
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: trackEventMock,
}));

vi.mock('@/lib/apiError', () => ({
  mapApiErrorToUi: () => ({ message: 'export_error' }),
}));

vi.mock('@/store/toastStore', () => ({
  toast: {
    success: toastSuccessMock,
  },
}));

describe('useResumeExport', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    flowState.selectedTemplate = 'minimalist';
    flowState.previewData = { name: 'Test' };
    flowState.inlineEdits = {};
    flowState.setDraftFields.mockReset();
    flowState.persistDraft.mockReset();

    Object.assign(navigator, {
      clipboard: {
        writeText: writeClipboardMock,
      },
    });

    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  it('regenerates PDF with new template after template switch (A -> B)', async () => {
    getDownloadUrlMock
      .mockResolvedValueOnce({ url: 'https://download/a.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/a.pdf' })
      .mockResolvedValueOnce({ url: 'https://download/b.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/b.pdf' });

    const { result, rerender } = renderHook(() => useResumeExport('resume-1'));

    await act(async () => {
      await result.current.handlePrepareExportLink();
    });

    flowState.selectedTemplate = 'harvard';
    rerender();

    await act(async () => {
      await result.current.handleDirectDownload('toolbar');
    });

    expect(generatePdfMock).toHaveBeenNthCalledWith(1, 'resume-1', { templateId: 'minimalist' });
    expect(generatePdfMock).toHaveBeenNthCalledWith(2, 'resume-1', { templateId: 'harvard' });
  });

  it('copies link from the newly selected template', async () => {
    getDownloadUrlMock
      .mockResolvedValueOnce({ url: 'https://download/minimalist.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/minimalist.pdf' })
      .mockResolvedValueOnce({ url: 'https://download/professional.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/professional.pdf' });

    const { result, rerender } = renderHook(() => useResumeExport('resume-1'));

    await act(async () => {
      await result.current.handlePrepareExportLink();
    });

    flowState.selectedTemplate = 'professional';
    rerender();

    await act(async () => {
      await result.current.handleCopyLink();
    });

    expect(generatePdfMock).toHaveBeenLastCalledWith('resume-1', { templateId: 'professional' });
    expect(writeClipboardMock).toHaveBeenCalledWith('https://share/professional.pdf');
  });

  it('reuses prepared URL when template and data are unchanged', async () => {
    getDownloadUrlMock
      .mockResolvedValueOnce({ url: 'https://download/current.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/current.pdf' });

    const { result } = renderHook(() => useResumeExport('resume-1'));

    await act(async () => {
      await result.current.handlePrepareExportLink();
    });

    await act(async () => {
      await result.current.handleDirectDownload('toolbar');
    });

    expect(generatePdfMock).toHaveBeenCalledTimes(1);
    expect(getDownloadUrlMock).toHaveBeenCalledTimes(2);
  });

  it('invalidates prepared export when inline edits are pending', async () => {
    getDownloadUrlMock
      .mockResolvedValueOnce({ url: 'https://download/v1.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/v1.pdf' })
      .mockResolvedValueOnce({ url: 'https://download/v2.pdf' })
      .mockResolvedValueOnce({ url: 'https://share/v2.pdf' });

    const { result, rerender } = renderHook(() => useResumeExport('resume-1'));

    await act(async () => {
      await result.current.handlePrepareExportLink();
    });

    flowState.inlineEdits = { summary: 'changed' };
    rerender();

    await act(async () => {
      await result.current.handleDirectDownload('toolbar');
    });

    expect(updateResumeMock).toHaveBeenCalledTimes(1);
    expect(generatePdfMock).toHaveBeenCalledTimes(2);
  });
});
