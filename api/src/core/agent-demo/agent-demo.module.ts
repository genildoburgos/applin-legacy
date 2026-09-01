import { Module } from '@nestjs/common';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { AgentDemoController } from './agent-demo.controller';
import { AgentDemoService } from './agent-demo.service';

@Module({
  imports: [AiModule],
  controllers: [AgentDemoController],
  providers: [AgentDemoService],
  exports: [AgentDemoService],
})
export class AgentDemoModule {}
