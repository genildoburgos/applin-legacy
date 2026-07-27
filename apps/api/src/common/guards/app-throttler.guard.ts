import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // 1. Check if req.adminUser or req.user is already set
    if (req.adminUser?.username) {
      return `admin:${req.adminUser.username}`;
    }
    if (req.user?.id) {
      return `user:${req.user.id}`;
    }
    if (req.user?.email) {
      return `user:${req.user.email}`;
    }

    // 2. Decode JWT bearer token if present to identify authenticated admin/user
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      if (token) {
        try {
          const decoded = jwt.decode(token);
          if (decoded && typeof decoded === 'object' && decoded.sub) {
            return `user:${decoded.sub}`;
          }
        } catch {
          // Ignore decoding errors
        }
      }
    }

    // 3. Fallback to client IP, checking Cloudflare or reverse proxy headers first
    const cfConnectingIp = req.headers['cf-connecting-ip'];
    if (typeof cfConnectingIp === 'string') {
      return cfConnectingIp;
    }

    const xForwardedFor = req.headers['x-forwarded-for'];
    if (typeof xForwardedFor === 'string') {
      const ips = xForwardedFor.split(',').map((ip) => ip.trim());
      if (ips[0]) {
        return ips[0];
      }
    }

    return req.ip ?? 'unknown';
  }
}
