import { forwardRef, Module } from "@nestjs/common";
import { DynamoDBModule } from "../../infrastructure/database/dynamodb.module";
import { AwsModule } from "../../infrastructure/aws/s3/aws.module";
import { AiModule } from "../../infrastructure/ai/ai.module";
import { MailModule } from "../../infrastructure/mail/mail.module";
import { KitRepository } from "./kit.repository";
import { DeliveryFailureRepository } from "./dlq.repository";
import { KitStateMachineService } from "./kit-state-machine.service";
import { AntiHallucinationValidator } from "./anti-hallucination.validator";
import { AtsReportAgentService } from "./agents/ats-report-agent.service";
import { CoverLetterAgentService } from "./agents/cover-letter-agent.service";
import { ApplicationTextsAgentService } from "./agents/application-texts-agent.service";
import { InterviewScriptAgentService } from "./agents/interview-script-agent.service";
import { KitEngineService } from "./kit-engine.service";
import { DeliveryService } from "./delivery.service";
import { KitRecoveryService } from "./kit-recovery.service";
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { KitCandidateService } from './kit-candidate.service';
import { KitCandidatePipelineService } from './kit-candidate-pipeline.service';
import { KitOptimizationService } from './kit-optimization.service';
import { KitPreparationService } from './kit-preparation.service';
import { KitsPublicController } from './kits-public.controller';
import { ExtractionAgentService } from './agents/extraction-agent.service';
import { OptimizationAgentService } from './agents/optimization-agent.service';
import { KitDeliveryArtifactService } from './kit-delivery-artifact.service';

@Module({
  imports: [DynamoDBModule, AwsModule, AiModule, MailModule, forwardRef(() => RendererModule)],
  // Material delivery is email-only. The former authenticated /kits
  // controller is intentionally not registered as an HTTP endpoint.
  controllers: [KitsPublicController],
  providers: [
    KitRepository,
    DeliveryFailureRepository,
    KitStateMachineService,
    AntiHallucinationValidator,
    AtsReportAgentService,
    CoverLetterAgentService,
    ApplicationTextsAgentService,
    InterviewScriptAgentService,
    KitEngineService,
    DeliveryService,
    KitRecoveryService,
    KitCandidateService,
    KitCandidatePipelineService,
    KitOptimizationService,
    KitPreparationService,
    ExtractionAgentService,
    OptimizationAgentService,
    KitDeliveryArtifactService,
  ],
  exports: [
    KitRepository,
    DeliveryFailureRepository,
    KitEngineService,
    DeliveryService,
    KitCandidateService,
    KitCandidatePipelineService,
    KitOptimizationService,
    KitPreparationService,
  ],
})
export class KitsModule {}
