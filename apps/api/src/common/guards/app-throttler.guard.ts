import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // 1. Consider user identity only when already populated by an authenticated guard
    if (req.adminUser?.username) {
      return `admin:${req.adminUser.username}`;
    }
    if (req.user?.id) {
      return `user:${req.user.id}`;
    }
    if (req.user?.email) {
      return `user:${req.user.email}`;
    }

    // 2. For public routes, prioritize cf-connecting-ip and fallback to req.ip as tracker. Prefixed with "ip:"
    const cfConnectingIp = req.headers['cf-connecting-ip'];
    if (typeof cfConnectingIp === 'string') {
      return `ip:${cfConnectingIp}`;
    }

    const clientIp = req.ip ?? 'unknown';
    return `ip:${clientIp}`;
  }
}
