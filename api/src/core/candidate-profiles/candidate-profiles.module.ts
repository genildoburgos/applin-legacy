import { Module } from '@nestjs/common';
import { AiModule } from '../../ai/ai.module';
import { AwsModule } from '../../aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../database/dynamodb.module';
import { CandidateProfilesController } from './candidate-profiles.controller';
import { CandidateProfilesService } from './candidate-profiles.service';

@Module({
  imports: [
    AiModule,
    AuthModule,
    DynamoDBModule,
    AwsModule,
  ],
  controllers: [CandidateProfilesController],
  providers: [CandidateProfilesService],
  exports: [CandidateProfilesService],
})
export class CandidateProfilesModule {}
