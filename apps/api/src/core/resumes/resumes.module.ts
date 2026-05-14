import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfilesModule } from '../candidate-profiles/candidate-profiles.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { UsersModule } from '../users/users.module';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';
import { AnalysisService } from './analysis.service';

@Module({
  imports: [
    AiModule,
    AuthModule,
    DynamoDBModule,
    AwsModule,
    UsersModule,
    forwardRef(() => RendererModule),
    forwardRef(() => CandidateProfilesModule),
  ],
  controllers: [ResumesController],
  providers: [
    ResumesService,
    AnalysisService,
  ],
  exports: [ResumesService, AnalysisService],
})
export class ResumesModule { }
