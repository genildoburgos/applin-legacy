import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';
import { EmailCampaignsModule } from '../email-campaigns/email-campaigns.module';
import { ResumesController } from './resumes.controller';
import { AdminCandidatesController } from './admin-candidates.controller';
import { ResumesService } from './resumes.service';
import { AnalysisService } from './analysis.service';
import { CandidateProfilesService } from './candidate-profiles.service';
import { ResumeExtractionsService } from './resume-extractions.service';
import { PublicResumeRecoveryService } from './public-resume-recovery.service';

@Module({
  imports: [
    AiModule,
    DynamoDBModule,
    AwsModule,
    forwardRef(() => RendererModule),
    AuthModule,
    forwardRef(() => EmailCampaignsModule),
  ],
  controllers: [ResumesController, AdminCandidatesController],
  providers: [
    ResumesService,
    AnalysisService,
    CandidateProfilesService,
    ResumeExtractionsService,
    PublicResumeRecoveryService,
  ],
  exports: [
    ResumesService,
    AnalysisService,
    CandidateProfilesService,
    ResumeExtractionsService,
  ],
})
export class ResumesModule {}
