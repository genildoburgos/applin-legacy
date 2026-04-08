import { UserRole } from '../core/users/entities/user-role.enum';

declare namespace Express {
  export interface User {
    id: string;
    email?: string;
    nome?: string;
    role?: UserRole;
  }
}
