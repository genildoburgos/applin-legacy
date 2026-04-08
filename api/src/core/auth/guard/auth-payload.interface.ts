import { UserRole } from '../../users/entities/user-role.enum';

export interface AuthPayload {
  sub: string; // user id
  username: string;
  nome?: string;
  role: UserRole;
}