import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AiModule } from './infrastructure/ai/ai.module';
import { UsersModule } from './core/users/users.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DynamoDBModule } from './infrastructure/database/dynamodb.module';
import { AuthModule } from './core/auth/auth.module';
import { AwsModule } from './infrastructure/aws/s3/aws.module';
import { RendererModule } from './infrastructure/renderer/renderer.module';
import { CandidateProfilesModule } from './core/candidate-profiles/candidate-profiles.module';
import { ResumesModule } from './core/resumes/resumes.module';
import { DashboardModule } from './core/dashboard/dashboard.module';
import { BillingModule } from './core/billing/billing.module';
import { AppConfigModule } from './core/app-config/app-config.module';
import { HealthModule } from './core/health/health.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TelegramModule } from './infrastructure/telegram/telegram.module';
import { AdminNotificationsModule } from './core/admin-notifications/admin-notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    AiModule,
    UsersModule,
    DynamoDBModule,
    AuthModule,
    AwsModule,
    RendererModule,
    CandidateProfilesModule,
    ResumesModule,
    DashboardModule,
    BillingModule,
    AppConfigModule,
    HealthModule,
    TelegramModule,
    AdminNotificationsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
