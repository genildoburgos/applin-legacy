import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { S3Service } from '../../aws/s3/s3.service';
import { CandidateProfilesService } from '../../../core/candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../../../core/resumes/resumes.service';

@Injectable()
export class FilesService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly resumesService: ResumesService,
  ) {}

  async getPresignedUrl(
    userId: string,
    fileId: string,
  ): Promise<{ url: string }> {
    const resume = await this.resumesService.findOne(fileId);
    const isReady =
      (resume.pdfStatus === 'ready' || resume.pdfStatus == null) &&
      Boolean(resume.pdfKey);
    if (!isReady || !resume.pdfKey) {
      throw new NotFoundException(`Generated file not ready for resume "${fileId}"`);
    }

    const profile = await this.candidateProfilesService.getById(resume.candidateId);
    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException('Not allowed to access this file');
    }

    const url = await this.s3Service.getPresignedDownloadUrl(resume.pdfKey);
    return { url };
  }
}
