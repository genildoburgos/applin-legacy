import { UserRole } from '../core/users/entities/user-role.enum';

declare global {
  namespace Express {
    interface User {
      id?: string;
      email?: string;
      nome?: string;
      role?: UserRole;
    }

    interface Request {
      requestId?: string;
    }
  }
}

export {};
