import { Module } from "@nestjs/common";
import { DynamoDBModule } from "../../infrastructure/database/dynamodb.module";
import { AwsModule } from "../../infrastructure/aws/s3/aws.module";
import { AiModule } from "../../infrastructure/ai/ai.module";
import { MailModule } from "../../infrastructure/mail/mail.module";
import { AuthModule } from "../auth/auth.module";
import {
  KitsController,
  AdminDeliveryFailuresController,
  AdminKitsTelemetryController,
} from "./kits.controller";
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

@Module({
  imports: [DynamoDBModule, AwsModule, AiModule, MailModule, AuthModule],
  controllers: [
    KitsController,
    AdminDeliveryFailuresController,
    AdminKitsTelemetryController,
  ],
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
  ],
  exports: [
    KitRepository,
    DeliveryFailureRepository,
    KitEngineService,
    DeliveryService,
  ],
})
export class KitsModule {}
