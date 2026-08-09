export interface AppAccountEntity {
  id: string;
  emailHash: string;
  emailNormalizedForDelivery: string;
  emailVerifiedAt?: number;
  candidateProfileId?: string;
  createdAt: number;
  updatedAt: number;
  lastLoginAt?: number;
}
