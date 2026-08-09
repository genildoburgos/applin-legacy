import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AppAuthController } from './app-auth.controller';
import { AppAuthGuard } from './app-auth.guard';
import { AppAuthService } from './app-auth.service';
import { APP_AUTH_DELIVERY, NullAppAuthDelivery } from './app-auth-delivery.port';

@Module({
  imports: [ConfigModule, DynamoDBModule],
  controllers: [AppAuthController],
  providers: [AppAuthService, AppAuthGuard, { provide: APP_AUTH_DELIVERY, useClass: NullAppAuthDelivery }],
  exports: [AppAuthService, AppAuthGuard],
})
export class AppAuthModule {}
