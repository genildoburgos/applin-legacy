import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller';
import { AdminLeadsController } from './admin-leads.controller';
import { LeadsService } from './leads.service';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DynamoDBModule, MailModule, AwsModule, AuthModule],
  controllers: [LeadsController, AdminLeadsController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}
