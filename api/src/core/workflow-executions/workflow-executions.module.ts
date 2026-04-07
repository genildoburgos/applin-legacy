import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../database/dynamodb.module';
import { WorkflowExecutionsController } from './workflow-executions.controller';
import { WorkflowExecutionsService } from './workflow-executions.service';

@Module({
  imports: [DynamoDBModule],
  controllers: [WorkflowExecutionsController],
  providers: [WorkflowExecutionsService],
  exports: [WorkflowExecutionsService],
})
export class WorkflowExecutionsModule {}
