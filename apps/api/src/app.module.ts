import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AiModule } from './infrastructure/ai/ai.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DynamoDBModule } from './infrastructure/database/dynamodb.module';
import { AuthModule } from './core/auth/auth.module';
import { AwsModule } from './infrastructure/aws/s3/aws.module';
import { RendererModule } from './infrastructure/renderer/renderer.module';
import { ResumesModule } from './core/resumes/resumes.module';
import { BillingModule } from './core/billing/billing.module';
import { AppConfigModule } from './core/app-config/app-config.module';
import { HealthModule } from './core/health/health.module';
import { MonitoringModule } from './core/monitoring/monitoring.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppThrottlerGuard } from './common/guards/app-throttler.guard';
import { OperationalEventsModule } from './common/operational-events/operational-events.module';
import { HttpLoggingInterceptor } from './common/interceptors/http-logging.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { FeedbackModule } from './core/feedback/feedback.module';
import { EmailCampaignsModule } from './core/email-campaigns/email-campaigns.module';
import { LeadsModule } from './core/leads/leads.module';
import { AppAuthModule } from './core/app-auth/app-auth.module';
import { KitsModule } from './core/kits/kits.module';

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
    DynamoDBModule,
    AuthModule,
    AppAuthModule,
    KitsModule,
    AwsModule,
    RendererModule,
    ResumesModule,
    BillingModule,
    AppConfigModule,
    HealthModule,
    MonitoringModule,
    OperationalEventsModule,
    FeedbackModule,
    EmailCampaignsModule,
    LeadsModule,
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
