import { forwardRef, Module } from '@nestjs/common';
import { AwsModule } from '../../aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../database/dynamodb.module';
import { N8nOrchestrationModule } from '../orchestration/n8n-orchestration.module';
import { WorkflowExecutionsModule } from '../workflow-executions/workflow-executions.module';
import { CandidateProfilesController } from './candidate-profiles.controller';
import { CandidateProfilesService } from './candidate-profiles.service';

@Module({
  imports: [
    AuthModule,
    DynamoDBModule,
    AwsModule,
    forwardRef(() => WorkflowExecutionsModule),
    N8nOrchestrationModule,
  ],
  controllers: [CandidateProfilesController],
  providers: [CandidateProfilesService],
  exports: [CandidateProfilesService],
})
export class CandidateProfilesModule {}
