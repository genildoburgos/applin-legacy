export interface AppAuthChallengeEntity {
  id: string;
  emailHash: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  usedAt?: number;
  createdAt: number;
  nextAllowedAt?: number;
}
