import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfilesModule } from '../candidate-profiles/candidate-profiles.module';
import { ResumesModule } from '../resumes/resumes.module';
import { WorkflowExecutionsModule } from '../workflow-executions/workflow-executions.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [AuthModule, CandidateProfilesModule, ResumesModule, WorkflowExecutionsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
