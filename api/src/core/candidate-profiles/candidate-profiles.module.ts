import { Module } from '@nestjs/common';
import { AwsModule } from '../../aws/s3/aws.module';
import { DynamoDBModule } from '../database/dynamodb.module';
import { N8nOrchestrationModule } from '../orchestration/n8n-orchestration.module';
import { WorkflowExecutionsModule } from '../workflow-executions/workflow-executions.module';
import { CandidateProfilesController } from './candidate-profiles.controller';
import { CandidateProfilesService } from './candidate-profiles.service';

@Module({
  imports: [
    DynamoDBModule,
    AwsModule,
    WorkflowExecutionsModule,
    N8nOrchestrationModule,
  ],
  controllers: [CandidateProfilesController],
  providers: [CandidateProfilesService],
  exports: [CandidateProfilesService],
})
export class CandidateProfilesModule {}
