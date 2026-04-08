import { Injectable } from '@nestjs/common';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../resumes/resumes.service';
import { CandidateProfileEntity } from '../candidate-profiles/entities/candidate-profile.entity';
import { ResumeEntity } from '../resumes/entities/resume.entity';

@Injectable()
export class DashboardService {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly resumesService: ResumesService,
  ) {}

  async getUserDashboard(userId: string) {
    const candidateProfile = await this.candidateProfilesService.getByUserId(userId);
    if (!candidateProfile) {
      return {
        candidateProfile: null,
        resumes: [],
      };
    }

    const resumes = await this.resumesService.findByCandidateId(candidateProfile.id);

    return {
      candidateProfile: this.sanitizeCandidateProfile(candidateProfile),
      resumes: resumes.map((resume) => this.sanitizeResume(resume)),
    };
  }

  private sanitizeCandidateProfile(
    profile: CandidateProfileEntity,
  ): Omit<CandidateProfileEntity, 'originalPdfKey' | 'originalPdfUrl'> {
    const { originalPdfKey, originalPdfUrl, ...safeProfile } = profile;
    return safeProfile;
  }

  private sanitizeResume(
    resume: ResumeEntity,
  ): Omit<ResumeEntity, 'pdfKey' | 'pdfUrl'> {
    const { pdfKey, pdfUrl, ...safeResume } = resume;
    return safeResume;
  }
}
