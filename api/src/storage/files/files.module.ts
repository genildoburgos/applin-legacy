import { Module } from '@nestjs/common';
import { AwsModule } from '../../aws/s3/aws.module';
import { CandidateProfilesModule } from '../../core/candidate-profiles/candidate-profiles.module';
import { ResumesModule } from '../../core/resumes/resumes.module';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

@Module({
  imports: [AwsModule, CandidateProfilesModule, ResumesModule],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService],
})
export class FilesModule {}
