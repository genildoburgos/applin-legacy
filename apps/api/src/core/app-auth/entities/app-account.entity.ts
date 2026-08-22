export interface AppAccountEntity {
  id: string;
  email: string;
  status: 'ACTIVE' | 'DELETED';
  passwordHash?: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
  linkedFromShadow?: string;
}
