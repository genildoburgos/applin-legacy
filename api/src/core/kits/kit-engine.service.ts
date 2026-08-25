import { BadRequestException, Injectable, Logger, Optional } from "@nestjs/common";
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { AiGatewayService } from "../../infrastructure/ai/ai-gateway.service";
import { KitRepository } from "./kit.repository";
import { KitStateMachineService } from "./kit-state-machine.service";
import { AtsReportAgentService } from "./agents/ats-report-agent.service";
import { CoverLetterAgentService } from "./agents/cover-letter-agent.service";
import { ApplicationTextsAgentService } from "./agents/application-texts-agent.service";
import { InterviewScriptAgentService } from "./agents/interview-script-agent.service";
import { getMaterialsForPlan, MaterialType } from "./catalog/plan.catalog";
import type { AgentInput } from "./interfaces/agent-output.interfaces";
import type { KitRecord } from "./interfaces/kit.interfaces";
import type {
  MaterialTelemetry,
  TelemetryErrorCategory,
} from "./interfaces/telemetry.interfaces";
import { MonitoringService } from '../monitoring/monitoring.service';
import { KitCandidateService } from './kit-candidate.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';

interface GenerationSuccess {
  ok: true;
  value: unknown;
  telemetry: MaterialTelemetry;
}
interface GenerationFailure {
  ok: false;
  error: unknown;
  telemetry: MaterialTelemetry;
}
type GenerationResult = GenerationSuccess | GenerationFailure;

@Injectable()
export class KitEngineService {
  private readonly logger = new Logger(KitEngineService.name);
  constructor(
    private readonly repository: KitRepository,
    private readonly stateMachine: KitStateMachineService,
    private readonly s3: S3Service,
    private readonly aiGateway: AiGatewayService,
    private readonly atsAgent: AtsReportAgentService,
    private readonly coverAgent: CoverLetterAgentService,
    private readonly textsAgent: ApplicationTextsAgentService,
    private readonly interviewAgent: InterviewScriptAgentService,
    private readonly pdfRenderer: PdfRendererService,
    private readonly docxGenerator: DocxGeneratorService,
    private readonly candidateService: KitCandidateService,
    @Optional() private readonly monitoring?: MonitoringService,
  ) {}

  async generateKit(kitId: string): Promise<void> {
    const kit = await this.repository.requireKit(kitId);
    const startedAt = Date.now();
    this.monitoring?.trackKitGenerationStarted(kit.kitId, kit.userId, kit.planId);
    if (kit.status === "PENDING")
      await this.stateMachine.transitionKitStatus(
        kitId,
        "PENDING",
        "PROCESSING",
      );
    const current = await this.repository.requireKit(kitId);
    const materials = getMaterialsForPlan(current.planId).filter(
      (type) => current.materials[type]?.status !== "COMPLETED",
    );
    let candidateData: Record<string, unknown> = {};
    let jobDescription: string | null = current.jobDescription ?? null;
    try {
      const context = await this.candidateService.getContext(
        current.resumeId,
        jobDescription,
      );
      candidateData = context.candidateData;
      jobDescription = context.jobDescription;
    } catch (error: unknown) {
      this.logger.warn(JSON.stringify({
        event: 'KIT_RESUME_CONTEXT_UNAVAILABLE',
        kitId,
        resumeId: current.resumeId,
        error: error instanceof Error ? error.message : String(error),
      }));
    }
    const input: AgentInput = {
      candidateData,
      jobDescription,
      companyName: null,
      candidateId: current.resumeId,
    };
    await Promise.allSettled(
      materials.map((material) =>
        this.generateMaterial(current, material, input),
      ),
    );
    await this.stateMachine.reevaluateKitStatus(kitId);
    const completed = await this.repository.requireKit(kitId);
    const materialTypes = Object.entries(completed.materials).filter(([, material]) => material.status === 'COMPLETED').map(([type]) => type);
    const status = completed.status === 'COMPLETED' ? 'COMPLETED' : 'FAILED';
    this.monitoring?.trackKitGenerationCompleted(kitId, Date.now() - startedAt, status, materialTypes);
    this.logger.log(JSON.stringify({ event: `KIT_GENERATION_${status}`, kitId, durationMs: Date.now() - startedAt, materialsGenerated: materialTypes }));
  }

  async retryMaterial(
    kitId: string,
    materialType: MaterialType,
  ): Promise<void> {
    const kit = await this.repository.requireKit(kitId);
    const material = kit.materials[materialType];
    if (!material) throw new BadRequestException("Material not found");
    if (material.status !== "FAILED")
      throw new BadRequestException("Only FAILED materials can be retried");
    if (kit.status === "FAILED")
      await this.stateMachine.transitionKitStatus(
        kitId,
        "FAILED",
        "PROCESSING",
      );
    await this.stateMachine.transitionMaterialStatus(
      kitId,
      materialType,
      "FAILED",
      "PENDING",
      { error: null },
    );
    const current = await this.repository.requireKit(kitId);
    const context = await this.candidateService.getContext(
      current.resumeId,
      current.jobDescription,
    );
    await this.generateMaterial(current, materialType, {
      candidateData: context.candidateData,
      jobDescription: context.jobDescription,
      companyName: null,
      candidateId: current.resumeId,
    });
    await this.stateMachine.reevaluateKitStatus(kitId);
  }

  private async generateMaterial(
    kit: KitRecord,
    material: MaterialType,
    input: AgentInput,
  ): Promise<void> {
    const existing = (await this.repository.requireKit(kit.kitId)).materials[
      material
    ];
    if (!existing || existing.status === "COMPLETED") return;
    await this.stateMachine.transitionMaterialStatus(
      kit.kitId,
      material,
      existing.status,
      "PROCESSING",
    );

    // PDF/DOCX are real resume artifacts, not AI JSON payloads. Reuse the
    // canonical renderer so the email contains the actual purchased files.
    if (material === MaterialType.PDF || material === MaterialType.DOCX) {
      try {
        if (material === MaterialType.PDF) {
          await this.pdfRenderer.generateFromResume(kit.resumeId, kit.userId);
        } else {
          await this.docxGenerator.generateFromResume(kit.resumeId, kit.userId);
        }
        const generatedResume = await this.candidateService.getContext(kit.resumeId);
        const s3Key = material === MaterialType.PDF ? generatedResume.pdfKey : generatedResume.docxKey;
        if (!s3Key) throw new Error(`${material} renderer did not persist an S3 key`);
        await this.stateMachine.transitionMaterialStatus(kit.kitId, material, "PROCESSING", "COMPLETED", {
          s3Key, generatedAt: Date.now(), error: null,
        });
      } catch (error: unknown) {
        await this.stateMachine.transitionMaterialStatus(kit.kitId, material, "PROCESSING", "FAILED", {
          error: error instanceof Error ? error.message : "Resume artifact generation failed",
        });
      }
      return;
    }

    const result = await this.executeWithTelemetry(input.candidateId, () =>
      this.generateValue(material, input),
    );
    if (!result.ok) {
      await this.stateMachine.transitionMaterialStatus(
        kit.kitId,
        material,
        "PROCESSING",
        "FAILED",
        {
          error:
            result.error instanceof Error
              ? result.error.message
              : "Material generation failed",
          telemetry: result.telemetry,
        },
      );
      return;
    }
    try {
      const extension = "json";
      const key = `kits/${kit.kitId}/${material}.${extension}`;
      await this.s3.uploadBufferWithKey(
        Buffer.from(JSON.stringify(result.value), "utf8"),
        key,
        extension === "json" ? "application/json" : "application/octet-stream",
      );
      await this.stateMachine.transitionMaterialStatus(
        kit.kitId,
        material,
        "PROCESSING",
        "COMPLETED",
        {
          s3Key: key,
          generatedAt: Date.now(),
          error: null,
          telemetry: result.telemetry,
        },
      );
    } catch (error: unknown) {
      await this.stateMachine.transitionMaterialStatus(
        kit.kitId,
        material,
        "PROCESSING",
        "FAILED",
        {
          error:
            error instanceof Error
              ? error.message
              : "Material persistence failed",
          telemetry: {
            ...result.telemetry,
            status: "FAILED",
            errorCategory: "UNKNOWN",
          },
        },
      );
    }
  }

  private async executeWithTelemetry(
    candidateId: string,
    agentFn: () => Promise<unknown>,
  ): Promise<GenerationResult> {
    const startedAt = Date.now();
    this.aiGateway.clearModelUsed(candidateId);
    try {
      const value = await agentFn();
      return {
        ok: true,
        value,
        telemetry: this.createTelemetry(candidateId, startedAt, "COMPLETED"),
      };
    } catch (error: unknown) {
      return {
        ok: false,
        error,
        telemetry: this.createTelemetry(
          candidateId,
          startedAt,
          "FAILED",
          this.classifyError(error),
        ),
      };
    }
  }

  private createTelemetry(
    candidateId: string,
    startedAt: number,
    status: MaterialTelemetry["status"],
    errorCategory?: TelemetryErrorCategory,
  ): MaterialTelemetry {
    return {
      aiModel: this.aiGateway.getModelUsed(candidateId) ?? "unknown",
      durationMs: Date.now() - startedAt,
      status,
      schemaVersion: 1,
      timestamp: Date.now(),
      ...(errorCategory ? { errorCategory } : {}),
    };
  }

  private classifyError(error: unknown): TelemetryErrorCategory {
    const message =
      error instanceof Error
        ? error.message.toLowerCase()
        : String(error).toLowerCase();
    if (message.includes("timeout") || message.includes("latência"))
      return "AI_TIMEOUT";
    if (message.includes("rate limit") || message.includes("429"))
      return "AI_RATE_LIMIT";
    if (message.includes("validation") || message.includes("hallucination"))
      return "VALIDATION_FAILED";
    return "UNKNOWN";
  }

  private async generateValue(
    material: MaterialType,
    input: AgentInput,
  ): Promise<unknown> {
    switch (material) {
      case MaterialType.COMPATIBILITY_REPORT:
        return this.atsAgent.generate(input);
      case MaterialType.COVER_LETTER:
        return this.coverAgent.generate(input);
      case MaterialType.WHATSAPP_MESSAGE:
      case MaterialType.EMAIL_TEXT:
        return this.textsAgent.generate(input);
      case MaterialType.INTERVIEW_QUESTIONS:
      case MaterialType.SUGGESTED_ANSWERS:
      case MaterialType.OBJECTIONS:
      case MaterialType.PERSONAL_PITCH_30S:
      case MaterialType.PERSONAL_PITCH_60S:
        return this.interviewAgent.generate(input);
      default:
        return {
          materialType: material,
          resumeId: input.candidateId,
          generatedAt: Date.now(),
        };
    }
  }
}
