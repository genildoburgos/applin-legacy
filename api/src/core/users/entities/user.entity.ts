import { UserRole } from './user-role.enum';

export class User {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  isEmailConfirmed: boolean;
  credits?: number;
  creditsExpiry?: string;
  isPaidUser?: boolean;
}
