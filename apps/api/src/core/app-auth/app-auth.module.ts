import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AppAuthController } from './app-auth.controller';
import { AppAuthMailDelivery } from './app-auth-mail.delivery';
import { AppAuthService } from './app-auth.service';
import { AppAuthGuard } from './guard/app-auth.guard';
import { APP_AUTH_DELIVERY } from './ports/app-auth-delivery.port';

@Module({
  imports: [DynamoDBModule, MailModule],
  controllers: [AppAuthController],
  providers: [
    AppAuthService,
    AppAuthGuard,
    AppAuthMailDelivery,
    { provide: APP_AUTH_DELIVERY, useExisting: AppAuthMailDelivery },
  ],
  exports: [AppAuthService, AppAuthGuard],
})
export class AppAuthModule {}
