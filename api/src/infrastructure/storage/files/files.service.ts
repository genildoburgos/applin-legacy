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
    source: 'resume' | 'candidate-profile' = 'resume',
  ): Promise<{ url: string }> {
    if (source === 'candidate-profile') {
      const profile = await this.candidateProfilesService.getByUserId(userId);

      if (!profile || !profile.originalPdfKey) {
        throw new NotFoundException(`File not found for id "${fileId}"`);
      }

      if (profile.userId !== userId) {
        throw new ForbiddenException('Not allowed to access this file');
      }

      const url = await this.s3Service.getPresignedDownloadUrl(profile.originalPdfKey);
      return { url };
    }

    const resume = await this.resumesService.findOne(fileId);
    if (!resume.pdfKey) {
      throw new NotFoundException(`Generated file not found for resume "${fileId}"`);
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
