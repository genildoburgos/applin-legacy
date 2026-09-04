import { Injectable } from '@nestjs/common';
import { ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import type { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface';
import { RedisService } from './redis.service';

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(
    private readonly redis: RedisService,
    private readonly fallback: ThrottlerStorageService,
  ) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const windowSeconds = Math.max(1, Math.ceil(ttl / 1000));
    const blockSeconds = Math.max(1, Math.ceil(blockDuration / 1000));
    const counterKey = `throttler:${throttlerName}:${key}`;
    const blockKey = `${counterKey}:blocked`;

    const blockTtl = await this.redis.getTtl(blockKey);
    if (blockTtl !== null && blockTtl > 0) {
      const totalHits = (await this.redis.getNumber(counterKey)) ?? limit + 1;
      const timeToExpire = (await this.redis.getTtl(counterKey)) ?? windowSeconds;
      return {
        totalHits,
        timeToExpire: Math.max(1, timeToExpire),
        isBlocked: true,
        timeToBlockExpire: blockTtl,
      };
    }

    const totalHits = await this.redis.increment(counterKey, windowSeconds);
    if (totalHits === null) {
      return this.fallback.increment(key, ttl, limit, blockDuration, throttlerName);
    }

    let isBlocked = false;
    let timeToBlockExpire = 0;
    if (totalHits > limit) {
      await this.redis.setIfAbsent(blockKey, '1', blockSeconds);
      const currentBlockTtl = await this.redis.getTtl(blockKey);
      isBlocked = currentBlockTtl !== null && currentBlockTtl > 0;
      timeToBlockExpire = currentBlockTtl ?? blockSeconds;
    }

    const timeToExpire = (await this.redis.getTtl(counterKey)) ?? windowSeconds;
    return {
      totalHits,
      timeToExpire: Math.max(1, timeToExpire),
      isBlocked,
      timeToBlockExpire,
    };
  }
}
