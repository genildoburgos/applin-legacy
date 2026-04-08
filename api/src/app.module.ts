import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { UsersModule } from './core/users/users.module';
import { ConfigModule } from '@nestjs/config';
import { DynamoDBModule } from './core/database/dynamodb.module';
import { AuthModule } from './core/auth/auth.module';
import { AwsModule } from './aws/s3/aws.module';
import { ImagesModule } from './storage/images/images.module';
import { CandidateProfilesModule } from './core/candidate-profiles/candidate-profiles.module';
import { ResumesModule } from './core/resumes/resumes.module';
import { WorkflowExecutionsModule } from './core/workflow-executions/workflow-executions.module';
import { FilesModule } from './storage/files/files.module';
import { DashboardModule } from './core/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AiModule,
    UsersModule,
    DynamoDBModule,
    AuthModule,
    AwsModule,
    ImagesModule,
    CandidateProfilesModule,
    ResumesModule,
    WorkflowExecutionsModule,
    FilesModule,
    DashboardModule,
  ],
})
export class AppModule {}
