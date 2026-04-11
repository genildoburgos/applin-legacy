import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfilesModule } from '../candidate-profiles/candidate-profiles.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { UsersModule } from '../users/users.module';
import { GotenbergPdfService } from './pdf/gotenberg-pdf.service';
import { ResumeHtmlRendererService } from './pdf/resume-html-renderer.service';
import { ResumePdfService } from './pdf/resume-pdf.service';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';

@Module({
  imports: [
    AiModule,
    AwsModule,
    AuthModule,
    DynamoDBModule,
    UsersModule,
    forwardRef(() => CandidateProfilesModule),
  ],
  controllers: [ResumesController],
  providers: [
    ResumesService,
    ResumeHtmlRendererService,
    GotenbergPdfService,
    ResumePdfService,
  ],
  exports: [ResumesService],
})
export class ResumesModule {}
