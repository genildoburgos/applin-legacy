import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { RedisService } from './redis.service';

@Injectable()
export class RedisLockService {
  constructor(private readonly redis: RedisService) {}

  async withLock<T>(key: string, ttlSeconds: number, work: () => Promise<T>): Promise<T | undefined> {
    const token = randomUUID();
    const acquired = await this.redis.setIfAbsent(`lock:${key}`, token, ttlSeconds);

    // Redis is an optimization for coordination. Preserve availability when it is down.
    if (acquired === null) return work();
    if (!acquired) return undefined;

    try {
      return await work();
    } finally {
      await this.redis.releaseIfOwner(`lock:${key}`, token);
    }
  }
}
