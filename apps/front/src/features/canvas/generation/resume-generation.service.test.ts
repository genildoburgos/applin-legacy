import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAttributionSnapshot } from '@/lib/attribution';
import { api } from '@/lib/api';
import { INPUT_PAYLOAD_KEY } from '@/features/canvas/domain';
import {
  classifyResumeGenerationError,
  generatePublicResume,
} from './resume-generation.service';

vi.mock('@/lib/attribution', () => ({
  getAttributionSnapshot: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: { post: vi.fn(), get: vi.fn() },
}));

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

const inputPayload = () => ({
  email: 'user@example.com',
  rawText: 'Currículo em texto com experiência suficiente para análise',
  fileBase64: null,
  fileName: null,
  fileMimeType: null,
  jobDescription: 'Descrição da vaga',
  selectedTemplate: 'harvard',
  targetLanguage: 'pt' as const,
  savedAt: Date.now(),
});

describe('resume-generation.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.mocked(getAttributionSnapshot).mockReturnValue({});
  });

  it('creates, finalizes and resolves a completed draft pipeline', async () => {
    vi.mocked(api.post)
      .mockResolvedValueOnce({
        data: { draftId: 'draft-1', status: 'DRAFT', publicEditToken: 'token-1' },
      })
      .mockResolvedValueOnce({ data: { draftId: 'draft-1', status: 'QUEUED' } });
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        draftId: 'draft-1',
        resumeId: 'draft-1',
        publicEditToken: 'token-1',
        status: 'COMPLETED',
        generationStatus: 'COMPLETED',
        result: {
          resumeId: 'draft-1',
          candidateId: 'candidate-1',
          email: 'user@example.com',
          previewData: { name: 'User' },
          analysis: null,
        },
      },
    });

    const result = await generatePublicResume(inputPayload(), new AbortController().signal);

    expect(result.response).toMatchObject({
      resumeId: 'draft-1',
      publicEditToken: 'token-1',
      previewData: { name: 'User' },
    });
    expect(api.post).toHaveBeenNthCalledWith(
      1,
      '/resumes/public/drafts',
      expect.objectContaining({ idempotencyKey: expect.any(String) }),
      expect.any(Object),
    );
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      '/resumes/public/draft-1/finalize',
      expect.objectContaining({ intent: 'FREE' }),
      expect.any(Object),
    );
  });

  it('reuses persisted identity and idempotency keys after refresh', async () => {
    localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify({
      ...inputPayload(),
      draftId: 'draft-existing',
      publicEditToken: 'token-existing',
      draftStatus: 'PROCESSING',
      generationStatus: 'PROCESSING',
      createIdempotencyKey: 'create-existing',
      finalizeIdempotencyKey: 'finalize-existing',
    }));
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        draftId: 'draft-existing',
        resumeId: 'draft-existing',
        publicEditToken: 'token-existing',
        status: 'COMPLETED',
        generationStatus: 'COMPLETED',
        result: {
          resumeId: 'draft-existing',
          candidateId: 'candidate-1',
          email: 'user@example.com',
          previewData: {},
          analysis: null,
        },
      },
    });

    await generatePublicResume(inputPayload(), new AbortController().signal);

    expect(api.post).not.toHaveBeenCalled();
    expect(api.get).toHaveBeenCalledWith(
      '/resumes/public/draft-existing/recovery',
      expect.objectContaining({
        headers: { 'x-resume-edit-token': 'token-existing' },
      }),
    );
  });

  it('uses one create idempotency key for concurrent double clicks', async () => {
    const createRequests: Array<Record<string, unknown>> = [];
    vi.mocked(api.post).mockImplementation(async (url, body) => {
      if (url === '/resumes/public/drafts') {
        createRequests.push(body as Record<string, unknown>);
        return { data: { draftId: 'draft-1', status: 'DRAFT', publicEditToken: 'token-1' } };
      }
      return { data: { draftId: 'draft-1', status: 'QUEUED' } };
    });
    vi.mocked(api.get).mockResolvedValue({
      data: {
        draftId: 'draft-1', resumeId: 'draft-1', publicEditToken: 'token-1',
        status: 'COMPLETED', generationStatus: 'COMPLETED',
        result: { resumeId: 'draft-1', candidateId: 'candidate-1', email: 'user@example.com', previewData: {}, analysis: null },
      },
    });

    await Promise.all([
      generatePublicResume(inputPayload(), new AbortController().signal),
      generatePublicResume(inputPayload(), new AbortController().signal),
    ]);

    expect(createRequests).toHaveLength(2);
    expect(createRequests[0]?.idempotencyKey).toBe(createRequests[1]?.idempotencyKey);
  });

  it('sends extraction identity for the existing upload flow', async () => {
    vi.mocked(api.post)
      .mockResolvedValueOnce({ data: { draftId: 'draft-upload', status: 'DRAFT', publicEditToken: 'token-upload' } })
      .mockResolvedValueOnce({ data: { status: 'QUEUED' } });
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        draftId: 'draft-upload', resumeId: 'draft-upload', publicEditToken: 'token-upload',
        status: 'COMPLETED', generationStatus: 'COMPLETED',
        result: { resumeId: 'draft-upload', candidateId: 'candidate-1', email: 'user@example.com', previewData: {}, analysis: null },
      },
    });

    await generatePublicResume({
      ...inputPayload(),
      rawText: '',
      fileBase64: 'ZmFrZQ==',
      fileName: 'resume.pdf',
      fileMimeType: 'application/pdf',
      extractionId: 'extraction-1',
      extractionToken: 'extraction-token',
      extractionSourceHash: 'source-hash',
    }, new AbortController().signal);

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      '/resumes/public/drafts',
      expect.objectContaining({
        extractionId: 'extraction-1',
        extractionToken: 'extraction-token',
        extractionSourceHash: 'source-hash',
      }),
      expect.any(Object),
    );
  });

  it('returns a terminal error when persisted generation fails', async () => {
    vi.mocked(api.post)
      .mockResolvedValueOnce({ data: { draftId: 'draft-failed', status: 'DRAFT', publicEditToken: 'token-failed' } })
      .mockResolvedValueOnce({ data: { status: 'QUEUED' } });
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        draftId: 'draft-failed', resumeId: 'draft-failed', publicEditToken: 'token-failed',
        status: 'FAILED', generationStatus: 'FAILED', error: 'GENERATION_FAILED',
      },
    });

    await expect(
      generatePublicResume(inputPayload(), new AbortController().signal),
    ).rejects.toThrow('GENERATION_FAILED');
  });

  it('classifies throttling and generic HTTP errors', () => {
    expect(classifyResumeGenerationError({
      response: { status: 429, data: { message: 'Too many requests' } },
    })).toEqual({
      type: 'throttle',
      message: 'canvas.errorThrottle',
      statusCode: 429,
    });

    expect(classifyResumeGenerationError({
      response: { status: 500, data: { message: 'Falha remota' } },
    })).toEqual({
      type: 'generic',
      message: 'Falha remota',
      statusCode: 500,
    });
  });

  it('sends structured data when the resume is created from scratch', async () => {
    const fromScratchData = {
      personalData: { fullName: 'Maria Silva', city: 'Recife - PE', phone: '', linkedin: '' },
      experiences: [{ role: 'Eletricista autônoma', organization: 'Serviços próprios', period: '2020–2024', activities: 'Instalações e manutenção.' }],
      education: [],
      skills: ['Atendimento ao cliente'],
    };
    vi.mocked(api.post)
      .mockResolvedValueOnce({ data: { draftId: 'draft-scratch', status: 'DRAFT', publicEditToken: 'token-scratch' } })
      .mockResolvedValueOnce({ data: { status: 'QUEUED' } });
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        draftId: 'draft-scratch', resumeId: 'draft-scratch', publicEditToken: 'token-scratch',
        status: 'COMPLETED', generationStatus: 'COMPLETED',
        result: { resumeId: 'draft-scratch', candidateId: 'candidate-1', email: 'user@example.com', previewData: {}, analysis: null },
      },
    });

    await generatePublicResume({
      ...inputPayload(),
      rawText: '',
      fromScratchData,
    }, new AbortController().signal);

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      '/resumes/public/drafts',
      expect.objectContaining({
        sourceType: 'from_scratch',
        structuredResumeData: JSON.stringify(fromScratchData),
      }),
      expect.any(Object),
    );
  });
});
