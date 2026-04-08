import { Injectable } from '@nestjs/common';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../resumes/resumes.service';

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
      candidateProfile,
      resumes,
    };
  }
}
