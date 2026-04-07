import { Module } from '@nestjs/common';
import { N8nOrchestrationService } from './n8n-orchestration.service';

@Module({
  providers: [N8nOrchestrationService],
  exports: [N8nOrchestrationService],
})
export class N8nOrchestrationModule {}
