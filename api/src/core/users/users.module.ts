import { Module, forwardRef } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AuthModule } from 'src/core/auth/auth.module';
import { AwsModule } from 'src/infrastructure/aws/s3/aws.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { UsersCronService } from './users-cron.service';

@Module({
  imports: [forwardRef(() => AuthModule), DynamoDBModule, AwsModule, MailModule],
  controllers: [UsersController],
  providers: [UsersService, UsersCronService],
  exports: [UsersService],
})
export class UsersModule {}
