export interface AppAuthChallengeEntity {
  id: string;
  email: string;
  codeHash: string;
  attempts: number;
  expiresAt: number;
  ttl: number;
  createdAt: number;
  verifiedAt?: number;
}
