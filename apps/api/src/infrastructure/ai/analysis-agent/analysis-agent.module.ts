import { Module } from '@nestjs/common';
import { AnalysisAgentService } from './analysis-agent.service';

@Module({
  providers: [AnalysisAgentService],
  exports: [AnalysisAgentService],
})
export class AnalysisAgentModule {}
