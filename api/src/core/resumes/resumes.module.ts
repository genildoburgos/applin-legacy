import { forwardRef, Module } from '@nestjs/common';
import { AiModule } from '../../ai/ai.module';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfilesModule } from '../candidate-profiles/candidate-profiles.module';
import { DynamoDBModule } from '../database/dynamodb.module';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';

@Module({
  imports: [
    AiModule,
    AuthModule,
    DynamoDBModule,
    forwardRef(() => CandidateProfilesModule),
  ],
  controllers: [ResumesController],
  providers: [ResumesService],
  exports: [ResumesService],
})
export class ResumesModule {}
