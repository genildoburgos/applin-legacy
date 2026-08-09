import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import { createApiCanvasV2Client } from './canvas-v2.client';

vi.mock('@/lib/api', () => ({ api: { post: vi.fn(), get: vi.fn() } }));

describe('Canvas V2 API client', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends the persisted draft idempotency key and never puts the token in a URL', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: { contractVersion: 'v2', resumeId: 'draft_1', publicEditToken: 'secret-token', generationStatus: 'DRAFT', fulfillmentStatus: 'NOT_PAID' } });
    vi.mocked(api.post).mockResolvedValueOnce({ data: { contractVersion: 'v2', resumeId: 'draft_1', generationStatus: 'COMPLETED', fulfillmentStatus: 'NOT_PAID' } });
    const client = createApiCanvasV2Client();
    const request = { source: { kind: 'scratch' as const, profile: { name: 'Ana', email: 'ana@example.com', desiredRole: 'Vendas', summary: '', experience: '' } }, preferences: { language: 'pt' as const }, contact: { email: 'ana@example.com', consentGiven: true } };
    const draft = await client.createDraft(request, 'draft-key-1');
    await client.finalizeDraft(draft.resumeId, draft.publicEditToken, 'finalize-key-1');
    expect(api.post).toHaveBeenNthCalledWith(1, '/resumes/public/drafts', request, { headers: { 'Idempotency-Key': 'draft-key-1' } });
    expect(api.post).toHaveBeenNthCalledWith(2, '/resumes/public/draft_1/finalize', { mode: 'FREE' }, { headers: { 'x-resume-edit-token': 'secret-token', 'Idempotency-Key': 'finalize-key-1' } });
    expect(vi.mocked(api.post).mock.calls[1][0]).not.toContain('secret-token');
  });
});
