import type { CanvasV2DraftResponse, CreateCanvasV2DraftRequest } from './canvas-v2.types';
import { api } from '@/lib/api';
import type { CanvasV2StatusResponse } from './canvas-v2.types';

export interface CanvasV2DraftClient {
  createDraft(request: CreateCanvasV2DraftRequest, idempotencyKey: string): Promise<CanvasV2DraftResponse>;
  finalizeDraft(resumeId: string, publicEditToken: string, idempotencyKey: string): Promise<CanvasV2StatusResponse>;
  getStatus(resumeId: string, publicEditToken: string): Promise<CanvasV2StatusResponse>;
}

export function createFixtureCanvasV2Client(): CanvasV2DraftClient {
  return {
    async createDraft(): Promise<CanvasV2DraftResponse> {
      return {
        contractVersion: 'v2',
        resumeId: 'fixture-draft-001',
        publicEditToken: 'fixture-token',
        generationStatus: 'DRAFT',
        fulfillmentStatus: 'NOT_PAID',
      };
    },
    async finalizeDraft(): Promise<CanvasV2StatusResponse> {
      return { contractVersion: 'v2', resumeId: 'fixture-draft-001', generationStatus: 'COMPLETED', fulfillmentStatus: 'NOT_PAID', previewAvailable: true };
    },
    async getStatus(): Promise<CanvasV2StatusResponse> {
      return { contractVersion: 'v2', resumeId: 'fixture-draft-001', generationStatus: 'COMPLETED', fulfillmentStatus: 'NOT_PAID', previewAvailable: true };
    },
  };
}

export function createApiCanvasV2Client(): CanvasV2DraftClient {
  return {
    async createDraft(request, idempotencyKey) {
      const response = await api.post<CanvasV2DraftResponse>('/resumes/public/drafts', request, { headers: { 'Idempotency-Key': idempotencyKey } });
      return response.data;
    },
    async finalizeDraft(resumeId, publicEditToken, idempotencyKey) {
      const response = await api.post<CanvasV2StatusResponse>(`/resumes/public/${encodeURIComponent(resumeId)}/finalize`, { mode: 'FREE' }, {
        headers: { 'x-resume-edit-token': publicEditToken, 'Idempotency-Key': idempotencyKey },
      });
      return response.data;
    },
    async getStatus(resumeId, publicEditToken) {
      const response = await api.get<CanvasV2StatusResponse>(`/resumes/public/${encodeURIComponent(resumeId)}/status`, {
        headers: { 'x-resume-edit-token': publicEditToken },
      });
      return response.data;
    },
  };
}
