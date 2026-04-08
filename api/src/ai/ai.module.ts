import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { ExtractionAgentService } from './extraction-agent.service';
import { PdfTextExtractorService } from './pdf-text-extractor.service';

@Module({
  providers: [
    AiGatewayService,
    ExtractionAgentService,
    PdfTextExtractorService,
  ],
  exports: [
    AiGatewayService,
    ExtractionAgentService,
    PdfTextExtractorService,
  ],
})
export class AiModule {}
