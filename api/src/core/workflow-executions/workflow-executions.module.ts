import { forwardRef, Module } from '@nestjs/common';
import { DynamoDBModule } from '../database/dynamodb.module';
import { ResumesModule } from '../resumes/resumes.module';
import { WorkflowExecutionsController } from './workflow-executions.controller';
import { WorkflowExecutionsService } from './workflow-executions.service';

@Module({
  imports: [DynamoDBModule, forwardRef(() => ResumesModule)],
  controllers: [WorkflowExecutionsController],
  providers: [WorkflowExecutionsService],
  exports: [WorkflowExecutionsService],
})
export class WorkflowExecutionsModule {}
