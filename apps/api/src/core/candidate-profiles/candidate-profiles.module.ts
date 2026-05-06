import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { CandidateProfilesController } from './candidate-profiles.controller';
import { CandidateProfilesService } from './candidate-profiles.service';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';

@Module({
  imports: [
    AiModule,
    AuthModule,
    DynamoDBModule,
    AwsModule,
    forwardRef(() => RendererModule),
  ],
  controllers: [CandidateProfilesController],
  providers: [CandidateProfilesService],
  exports: [CandidateProfilesService],
})
export class CandidateProfilesModule { }
