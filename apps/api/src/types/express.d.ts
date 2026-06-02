declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      adminUser?: {
        username: string;
      };
    }
  }
}

export {};
