import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisThrottlerStorage } from './redis-throttler.storage';
import { ThrottlerStorageService } from '@nestjs/throttler';
import { RedisLockService } from './redis-lock.service';

@Global()
@Module({
  providers: [RedisService, ThrottlerStorageService, RedisThrottlerStorage, RedisLockService],
  exports: [RedisService, RedisThrottlerStorage, RedisLockService],
})
export class RedisModule {}
