import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';
import { AnalysisService } from './analysis.service';
import { CandidateProfilesService } from './candidate-profiles.service';
import { ResumeExtractionsService } from './resume-extractions.service';

@Module({
  imports: [
    AiModule,
    DynamoDBModule,
    AwsModule,
    forwardRef(() => RendererModule),
  ],
  controllers: [ResumesController],
  providers: [
    ResumesService,
    AnalysisService,
    CandidateProfilesService,
    ResumeExtractionsService,
  ],
  exports: [
    ResumesService,
    AnalysisService,
    CandidateProfilesService,
    ResumeExtractionsService,
  ],
})
export class ResumesModule {}
