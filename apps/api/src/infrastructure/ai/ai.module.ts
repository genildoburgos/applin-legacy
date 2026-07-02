import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';

import { ExtractionAgentService } from './extraction-agent/extraction-agent.service';
import { OptimizationAgentService } from './optimization-agent/optimization-agent.service';

@Module({
  providers: [
    AiGatewayService,
    ExtractionAgentService,
    OptimizationAgentService,
  ],
  exports: [
    AiGatewayService,
    ExtractionAgentService,
    OptimizationAgentService,
  ],
})
export class AiModule {}
