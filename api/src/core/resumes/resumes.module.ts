import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfilesModule } from '../candidate-profiles/candidate-profiles.module';
import { DynamoDBModule } from '../database/dynamodb.module';
import { N8nOrchestrationModule } from '../orchestration/n8n-orchestration.module';
import { WorkflowExecutionsModule } from '../workflow-executions/workflow-executions.module';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';

@Module({
  imports: [
    AuthModule,
    DynamoDBModule,
    forwardRef(() => CandidateProfilesModule),
    forwardRef(() => WorkflowExecutionsModule),
    N8nOrchestrationModule,
  ],
  controllers: [ResumesController],
  providers: [ResumesService],
  exports: [ResumesService],
})
export class ResumesModule {}
