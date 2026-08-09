import type { CanvasV2DraftResponse, CreateCanvasV2DraftRequest } from './canvas-v2.types';

export interface CanvasV2DraftClient {
  createDraft(request: CreateCanvasV2DraftRequest): Promise<CanvasV2DraftResponse>;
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
  };
}
