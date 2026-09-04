import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AiModule } from './infrastructure/ai/ai.module';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DynamoDBModule } from './infrastructure/database/dynamodb.module';
import { AwsModule } from './infrastructure/aws/s3/aws.module';
import { RendererModule } from './infrastructure/renderer/renderer.module';
import { BillingModule } from './core/billing/billing.module';
import { ConfigModule } from './core/config/config.module';
import { HealthModule } from './core/health/health.module';
import { MonitoringModule } from './core/monitoring/monitoring.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppThrottlerGuard } from './common/guards/app-throttler.guard';
import { OperationalEventsModule } from './common/operational-events/operational-events.module';
import { HttpLoggingInterceptor } from './core/monitoring/http-logging.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ServicesModule } from './core/services/services.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { RedisService } from './infrastructure/redis/redis.service';
import { RedisThrottlerStorage } from './infrastructure/redis/redis-throttler.storage';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
    }),
    RedisModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRootAsync({
      imports: [RedisModule],
      inject: [RedisService, RedisThrottlerStorage],
      useFactory: (redis: RedisService, storage: RedisThrottlerStorage) => ({
        throttlers: [{ ttl: 60000, limit: 120 }],
        storage,
      }),
    }),
    AiModule,
    DynamoDBModule,
    ServicesModule,
    AwsModule,
    RendererModule,
    BillingModule,
    ConfigModule,
    HealthModule,
    MonitoringModule,
    OperationalEventsModule,
  ],
  providers: [
    HttpLoggingInterceptor,
    GlobalExceptionFilter,
    {
      provide: APP_GUARD,
      useClass: AppThrottlerGuard,
    },
  ],
})
export class AppModule {}
