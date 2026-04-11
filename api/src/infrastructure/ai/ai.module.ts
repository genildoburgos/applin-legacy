import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { ExtractionAgentService } from './extraction-agent/extraction-agent.service';
import { OptimizationAgentService } from './optimization-agent.service';
import { PdfTextExtractorService } from './pdf-text-extractor.service';

@Module({
  providers: [
    AiGatewayService,
    ExtractionAgentService,
    OptimizationAgentService,
    PdfTextExtractorService,
  ],
  exports: [
    AiGatewayService,
    ExtractionAgentService,
    OptimizationAgentService,
    PdfTextExtractorService,
  ],
})
export class AiModule {}
