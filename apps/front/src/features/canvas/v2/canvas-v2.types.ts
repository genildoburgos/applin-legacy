export type CanvasV2Goal = 'improve' | 'scratch';
export type CanvasV2Source = 'existing' | 'scratch';
export type CanvasV2Step = 'goal' | 'source' | 'profile' | 'review' | 'offer';
export type CanvasV2Decision = 'FREE' | 'PDF_ONLY' | 'COMPLETE' | null;

export interface CanvasV2Profile {
  name: string;
  email: string;
  desiredRole: string;
  summary: string;
  experience: string;
}

export interface CanvasV2State {
  version: 1;
  step: CanvasV2Step;
  goal: CanvasV2Goal | null;
  source: CanvasV2Source | null;
  profile: CanvasV2Profile;
  decision: CanvasV2Decision;
}

export interface CreateCanvasV2DraftRequest {
  source: { kind: CanvasV2Source; profile: CanvasV2Profile };
  job?: { targetRole?: string; description?: string; specific?: boolean };
  preferences: { language: 'pt' | 'en' | 'es'; templateId?: string };
  contact: { email: string; consentGiven: boolean };
}

export interface CanvasV2DraftResponse {
  contractVersion: 'v2';
  resumeId: string;
  publicEditToken: string;
  generationStatus: 'DRAFT';
  fulfillmentStatus: 'NOT_PAID';
}
