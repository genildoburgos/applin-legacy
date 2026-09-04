import { forwardRef, Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { KitRepository } from './service.repository';
import { DeliveryFailureRepository } from './dlq.repository';
import { KitStateMachineService } from './service-state-machine.service';
import { ApplicationTextsAgentService } from './agents/application-texts-agent.service';
import { InterviewScriptAgentService } from './agents/interview-script-agent.service';
import { ServiceEngineService } from './service-engine.service';
import { DeliveryService } from './delivery.service';
import { KitRecoveryService } from './service-recovery.service';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { KitCandidateService } from './service-candidate.service';
import { KitCandidatePipelineService } from './service-candidate-pipeline.service';
import { KitOptimizationService } from './service-optimization.service';
import { KitPreparationService } from './service-preparation.service';
import { KitsPublicController } from './services-public.controller';
import { ExtractionAgentService } from './agents/extraction-agent.service';
import { OptimizationAgentService } from './agents/optimization-agent.service';
import { KitDeliveryArtifactService } from './service-delivery-artifact.service';
import { QueueModule } from '../../infrastructure/queue/queue.module';
import { ServiceDeliveryProcessor } from './service-delivery.processor';

@Module({
  imports: [DynamoDBModule, AwsModule, AiModule, MailModule, QueueModule, forwardRef(() => RendererModule)],
  // Material delivery is email-only. The former authenticated /kits
  // controller is intentionally not registered as an HTTP endpoint.
  controllers: [KitsPublicController],
  providers: [
    KitRepository,
    DeliveryFailureRepository,
    KitStateMachineService,
    ApplicationTextsAgentService,
    InterviewScriptAgentService,
    ServiceEngineService,
    DeliveryService,
    KitRecoveryService,
    KitCandidateService,
    KitCandidatePipelineService,
    KitOptimizationService,
    KitPreparationService,
    ExtractionAgentService,
    OptimizationAgentService,
    KitDeliveryArtifactService,
    ServiceDeliveryProcessor,
  ],
  exports: [
    KitRepository,
    DeliveryFailureRepository,
    ServiceEngineService,
    DeliveryService,
    KitCandidateService,
    KitCandidatePipelineService,
    KitOptimizationService,
    KitPreparationService,
  ],
})
export class ServicesModule {}
