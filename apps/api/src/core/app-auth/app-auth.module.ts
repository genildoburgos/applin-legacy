import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AppAuthController } from './app-auth.controller';
import { AppAuthMailDelivery } from './app-auth-mail.delivery';
import { AppAuthService } from './app-auth.service';
import { AppAuthGuard } from './guard/app-auth.guard';
import { APP_AUTH_DELIVERY } from './ports/app-auth-delivery.port';
import { KitsModule } from '../kits/kits.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AccountLinkingService } from './account-linking.service';
import { AccountDeletionService } from './account-deletion.service';
import { forwardRef } from '@nestjs/common';

@Module({
  imports: [DynamoDBModule, MailModule, forwardRef(() => KitsModule), AwsModule],
  controllers: [AppAuthController],
  providers: [
    AppAuthService,
    AppAuthGuard,
    AppAuthMailDelivery,
    AccountLinkingService,
    AccountDeletionService,
    { provide: APP_AUTH_DELIVERY, useExisting: AppAuthMailDelivery },
  ],
  exports: [AppAuthService, AppAuthGuard],
})
export class AppAuthModule {}
