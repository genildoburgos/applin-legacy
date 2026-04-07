import { Injectable } from '@nestjs/common';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { ResumesService } from '../resumes/resumes.service';
import { WorkflowExecutionsService } from '../workflow-executions/workflow-executions.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly resumesService: ResumesService,
    private readonly workflowExecutionsService: WorkflowExecutionsService,
  ) {}

  async getUserDashboard(userId: string) {
    const candidateProfile = await this.candidateProfilesService.getByUserId(userId);
    if (!candidateProfile) {
      return {
        candidateProfile: null,
        resumes: [],
        workflowExecutions: [],
      };
    }

    const [resumes, workflowExecutions] = await Promise.all([
      this.resumesService.findByCandidateId(candidateProfile.id),
      this.workflowExecutionsService.findByCandidateId(candidateProfile.id),
    ]);

    return {
      candidateProfile,
      resumes,
      workflowExecutions,
    };
  }
}
