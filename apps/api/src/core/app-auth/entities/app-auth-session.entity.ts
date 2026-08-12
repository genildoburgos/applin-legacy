export interface AppAuthSessionEntity {
  id: string;
  accountId: string;
  tokenHash: string;
  expiresAt: number;
  ttl: number;
  createdAt: number;
  revokedAt?: number;
}
