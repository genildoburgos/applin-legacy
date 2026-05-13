import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { AnalysisAgentService } from './analysis-agent/analysis-agent.service';
import { ExtractionAgentService } from './extraction-agent/extraction-agent.service';
import { OptimizationAgentService } from './optimization-agent/optimization-agent.service';

@Module({
  providers: [
    AiGatewayService,
    AnalysisAgentService,
    ExtractionAgentService,
    OptimizationAgentService,
  ],
  exports: [
    AiGatewayService,
    AnalysisAgentService,
    ExtractionAgentService,
    OptimizationAgentService,
  ],
})
export class AiModule {}
