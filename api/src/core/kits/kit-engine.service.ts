import { BadRequestException, Injectable, Logger, Optional } from "@nestjs/common";
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { AiGatewayService } from "../../infrastructure/ai/ai-gateway.service";
import { KitRepository } from "./kit.repository";
import { KitStateMachineService } from "./kit-state-machine.service";
import { ApplicationTextsAgentService } from "./agents/application-texts-agent.service";
import { InterviewScriptAgentService } from "./agents/interview-script-agent.service";
import { getMaterialsForPlan, MaterialType } from "./catalog/plan.catalog";
import type { AgentInput, ApplicationMaterialsOutput } from "./interfaces/agent-output.interfaces";
import type { KitRecord } from "./interfaces/kit.interfaces";
import type {
  MaterialTelemetry,
  TelemetryErrorCategory,
} from "./interfaces/telemetry.interfaces";
import { MonitoringService } from '../monitoring/monitoring.service';
import { KitCandidateService } from './kit-candidate.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';
import { KitDeliveryArtifactService } from './kit-delivery-artifact.service';
import { KIT_ARTIFACT_CONTENT_TYPES } from './interfaces/kit.interfaces';
import { OptimizationAgentService } from './agents/optimization-agent.service';
import type { OptimizeAndAnalyzeOutput } from './agents/optimization-agent.service';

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
    private readonly textsAgent: ApplicationTextsAgentService,
    private readonly interviewAgent: InterviewScriptAgentService,
    private readonly pdfRenderer: PdfRendererService,
    private readonly docxGenerator: DocxGeneratorService,
    private readonly candidateService: KitCandidateService,
    private readonly deliveryArtifacts: KitDeliveryArtifactService,
    private readonly optimizationAgent: OptimizationAgentService,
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
    this.logger.log(JSON.stringify({
      event: 'KIT_MATERIALS_SCHEDULED',
      kitId,
      planId: current.planId,
      materials,
      materialCount: materials.length,
    }));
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
      resumeId: current.resumeId,
      targetLanguage: current.targetLanguage ?? 'pt',
    };
    const optimizedResumePromise = materials.some((material) =>
      material === MaterialType.OPTIMIZED_RESUME || material === MaterialType.ADAPTED_RESUME,
    )
      ? this.optimizationAgent.optimize({
          resumeId: input.resumeId,
          jobDescription: input.jobDescription ?? 'Objetivo profissional geral para otimização ATS.',
          resumeData: input.candidateData,
          targetLanguage: input.targetLanguage ?? 'pt',
        })
      : undefined;
    // These material types are different projections of the same agent output.
    // Keep one in-flight request per kit instead of sending the same prompt once
    // for every material (especially important for the public test endpoint).
    const applicationMaterialsPromise = materials.some((material) =>
      [MaterialType.WHATSAPP_MESSAGE, MaterialType.EMAIL_TEXT, MaterialType.COVER_LETTER].includes(material),
    )
      ? this.textsAgent.generateBundle(input)
      : undefined;
    const interviewPromise = materials.some((material) =>
      [
        MaterialType.INTERVIEW_QUESTIONS,
        MaterialType.SUGGESTED_ANSWERS,
        MaterialType.OBJECTIONS,
        MaterialType.PERSONAL_PITCH_30S,
        MaterialType.PERSONAL_PITCH_60S,
      ].includes(material),
    )
      ? this.interviewAgent.generate(input)
      : undefined;
    const materialResults = await Promise.allSettled(
      materials.map((material) =>
        this.generateMaterial(
          current,
          material,
          input,
          optimizedResumePromise,
          applicationMaterialsPromise,
          interviewPromise,
        ),
      ),
    );
    const generatedValues = new Map<MaterialType, unknown>();
    materialResults.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value !== undefined) {
        generatedValues.set(materials[index], result.value);
      }
    });
    const unexpectedFailures = materialResults
      .map((result, index) => ({ result, material: materials[index] }))
      .filter(
        (entry): entry is {
          result: PromiseRejectedResult;
          material: MaterialType;
        } => entry.result.status === 'rejected',
      );
    for (const failure of unexpectedFailures) {
      this.logger.error(JSON.stringify({
        event: 'KIT_MATERIAL_UNEXPECTED_FAILURE',
        kitId,
        material: failure.material,
        error: this.errorDetails(failure.result.reason),
      }));
    }
    const generatedKit = await this.repository.requireKit(kitId);
    if (generatedKit.status !== 'FAILED' && generatedValues.size > 0) {
      const applicationTypes = new Set<MaterialType>([
        MaterialType.COMPATIBILITY_REPORT, MaterialType.WHATSAPP_MESSAGE,
        MaterialType.EMAIL_TEXT, MaterialType.COVER_LETTER,
      ]);
      const interviewTypes = new Set<MaterialType>([
        MaterialType.INTERVIEW_QUESTIONS, MaterialType.SUGGESTED_ANSWERS,
        MaterialType.OBJECTIONS, MaterialType.PERSONAL_PITCH_30S,
        MaterialType.PERSONAL_PITCH_60S,
      ]);
      const application = new Map([...generatedValues].filter(([type]) => applicationTypes.has(type)));
      const interview = new Map([...generatedValues].filter(([type]) => interviewTypes.has(type)));
      if (application.size > 0) await this.repository.updateArtifact(kitId, 'applicationMaterials', await this.deliveryArtifacts.createPdf(kitId, 'APPLICATION', application, current.targetLanguage ?? 'pt'));
      if (interview.size > 0) await this.repository.updateArtifact(kitId, 'interviewMaterials', await this.deliveryArtifacts.createPdf(kitId, 'INTERVIEW', interview, current.targetLanguage ?? 'pt'));
    }
    await this.stateMachine.reevaluateKitStatus(kitId);
    const completed = await this.repository.requireKit(kitId);
    const materialTypes = Object.entries(completed.materials).filter(([, material]) => material.status === 'COMPLETED').map(([type]) => type);
    const failedMaterials = Object.entries(completed.materials)
      .filter(([, material]) => material.status === 'FAILED')
      .map(([type, material]) => ({ type, error: material.error ?? null }));
    this.logger.log(JSON.stringify({
      event: 'KIT_MATERIALS_RESULT',
      kitId,
      completedMaterials: materialTypes,
      failedMaterials,
    }));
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
    const input: AgentInput = {
      candidateData: context.candidateData,
      jobDescription: context.jobDescription,
      companyName: null,
      resumeId: current.resumeId,
      targetLanguage: current.targetLanguage ?? 'pt',
    };
    const optimizedResumePromise = [
      MaterialType.OPTIMIZED_RESUME,
      MaterialType.ADAPTED_RESUME,
      MaterialType.COMPATIBILITY_REPORT,
    ].includes(materialType)
      ? this.optimizationAgent.optimize({
          resumeId: input.resumeId,
          jobDescription: input.jobDescription ?? 'Objetivo profissional geral para otimização ATS.',
          resumeData: input.candidateData,
          targetLanguage: input.targetLanguage ?? 'pt',
        })
      : undefined;
    const applicationMaterialsPromise = [
      MaterialType.WHATSAPP_MESSAGE,
      MaterialType.EMAIL_TEXT,
      MaterialType.COVER_LETTER,
    ].includes(materialType)
      ? this.textsAgent.generateBundle(input)
      : undefined;
    const interviewPromise = [
      MaterialType.INTERVIEW_QUESTIONS,
      MaterialType.SUGGESTED_ANSWERS,
      MaterialType.OBJECTIONS,
      MaterialType.PERSONAL_PITCH_30S,
      MaterialType.PERSONAL_PITCH_60S,
    ].includes(materialType)
      ? this.interviewAgent.generate(input)
      : undefined;
    await this.generateMaterial(
      current,
      materialType,
      input,
      optimizedResumePromise,
      applicationMaterialsPromise,
      interviewPromise,
    );
    await this.stateMachine.reevaluateKitStatus(kitId);
  }

  private async generateMaterial(
    kit: KitRecord,
    material: MaterialType,
    input: AgentInput,
    optimizedResumePromise?: Promise<OptimizeAndAnalyzeOutput>,
    applicationMaterialsPromise?: Promise<ApplicationMaterialsOutput>,
    interviewPromise?: Promise<unknown>,
  ): Promise<unknown | undefined> {
    const existing = (await this.repository.requireKit(kit.kitId)).materials[
      material
    ];
    if (!existing || existing.status === "COMPLETED") {
      this.logger.warn(JSON.stringify({
        event: 'KIT_MATERIAL_SKIPPED',
        kitId: kit.kitId,
        material,
        reason: !existing ? 'MATERIAL_NOT_REGISTERED' : 'ALREADY_COMPLETED',
      }));
      return undefined;
    }
    const materialStartedAt = Date.now();
    this.logger.log(JSON.stringify({
      event: 'KIT_MATERIAL_STARTED',
      kitId: kit.kitId,
      material,
      previousStatus: existing.status,
    }));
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
        const deliveryKey = `kits/${kit.kitId}/${material === MaterialType.PDF ? 'resume.pdf' : 'resume.docx'}`;
        await this.s3.copyObject(s3Key, deliveryKey);
        await this.stateMachine.transitionMaterialStatus(kit.kitId, material, "PROCESSING", "COMPLETED", {
          s3Key: deliveryKey, artifactType: material === MaterialType.PDF ? 'PDF' : 'DOCX', contentType: material === MaterialType.PDF ? KIT_ARTIFACT_CONTENT_TYPES.PDF : KIT_ARTIFACT_CONTENT_TYPES.DOCX, schemaVersion: 1, generatedAt: Date.now(), error: null,
        });
        this.logger.log(JSON.stringify({
          event: 'KIT_MATERIAL_COMPLETED',
          kitId: kit.kitId,
          material,
          durationMs: Date.now() - materialStartedAt,
          s3Key,
        }));
      } catch (error: unknown) {
        this.logger.error(JSON.stringify({
          event: 'KIT_MATERIAL_FAILED',
          kitId: kit.kitId,
          material,
          stage: 'ARTIFACT_GENERATION',
          durationMs: Date.now() - materialStartedAt,
          error: this.errorDetails(error),
        }));
        await this.stateMachine.transitionMaterialStatus(kit.kitId, material, "PROCESSING", "FAILED", {
          error: error instanceof Error ? error.message : "Resume artifact generation failed",
        });
      }
      return undefined;
    }

    const result = await this.executeWithTelemetry(input.resumeId, () =>
      this.generateValue(
        material,
        input,
        optimizedResumePromise,
        applicationMaterialsPromise,
        interviewPromise,
      ),
    );
    if (!result.ok) {
      this.logger.error(JSON.stringify({
        event: 'KIT_MATERIAL_FAILED',
        kitId: kit.kitId,
        material,
        stage: 'AGENT_GENERATION',
        durationMs: Date.now() - materialStartedAt,
        error: this.errorDetails(result.error),
        telemetry: result.telemetry,
      }));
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
      return undefined;
    }
    try {
      const extension = "json";
      const key = `kits/${kit.kitId}/metadata/${material}.${extension}`;
      await this.s3.uploadBufferWithKey(
        Buffer.from(JSON.stringify(result.value), "utf8"),
        key,
        KIT_ARTIFACT_CONTENT_TYPES.JSON,
      );
      await this.stateMachine.transitionMaterialStatus(
        kit.kitId,
        material,
        "PROCESSING",
        "COMPLETED",
        {
          s3Key: key,
          artifactType: 'JSON',
          contentType: KIT_ARTIFACT_CONTENT_TYPES.JSON,
          schemaVersion: 1,
          generatedAt: Date.now(),
          error: null,
          telemetry: result.telemetry,
        },
      );
      this.logger.log(JSON.stringify({
        event: 'KIT_MATERIAL_COMPLETED',
        kitId: kit.kitId,
        material,
        durationMs: Date.now() - materialStartedAt,
        s3Key: key,
      }));
      return result.value;
    } catch (error: unknown) {
      this.logger.error(JSON.stringify({
        event: 'KIT_MATERIAL_FAILED',
        kitId: kit.kitId,
        material,
        stage: 'MATERIAL_PERSISTENCE',
        durationMs: Date.now() - materialStartedAt,
        s3Key: `kits/${kit.kitId}/metadata/${material}.json`,
        error: this.errorDetails(error),
      }));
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
      return undefined;
    }
  }

  private errorDetails(error: unknown): { message: string; name?: string; stack?: string } {
    if (error instanceof Error) {
      return { message: error.message, name: error.name, stack: error.stack };
    }
    return { message: String(error) };
  }

  private async executeWithTelemetry(
    resumeId: string,
    agentFn: () => Promise<unknown>,
  ): Promise<GenerationResult> {
    const startedAt = Date.now();
    this.aiGateway.clearModelUsed(resumeId);
    try {
      const value = await agentFn();
      return {
        ok: true,
        value,
        telemetry: this.createTelemetry(resumeId, startedAt, "COMPLETED"),
      };
    } catch (error: unknown) {
      return {
        ok: false,
        error,
        telemetry: this.createTelemetry(
          resumeId,
          startedAt,
          "FAILED",
          this.classifyError(error),
        ),
      };
    }
  }

  private createTelemetry(
    resumeId: string,
    startedAt: number,
    status: MaterialTelemetry["status"],
    errorCategory?: TelemetryErrorCategory,
  ): MaterialTelemetry {
    const metadata = this.aiGateway.getLastGenerationMetadata(resumeId);
    return {
      aiModel: this.aiGateway.getModelUsed(resumeId) ?? "unknown",
      durationMs: Date.now() - startedAt,
      status,
      schemaVersion: 1,
      timestamp: Date.now(),
      ...(errorCategory ? { errorCategory } : {}),
      ...(metadata ? { promptHash: metadata.promptHash, inputChars: metadata.inputChars, outputChars: metadata.outputChars, estimatedCostUsd: metadata.estimatedCostUsd, attempts: metadata.attempts } : {}),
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
    optimizedResumePromise?: Promise<OptimizeAndAnalyzeOutput>,
    applicationMaterialsPromise?: Promise<ApplicationMaterialsOutput>,
    interviewPromise?: Promise<unknown>,
  ): Promise<unknown> {
    switch (material) {
      case MaterialType.OPTIMIZED_RESUME:
      case MaterialType.ADAPTED_RESUME: {
        if (!optimizedResumePromise) throw new BadRequestException('Resume optimization context is unavailable');
        return (await optimizedResumePromise).resumeData;
      }
      case MaterialType.ATS_TEMPLATES:
        return {
          version: 1,
          templates: [
            { id: 'ats-clean', name: 'ATS Clean', format: 'DOCX', recommended: true },
            { id: 'ats-classic', name: 'ATS Classic', format: 'DOCX', recommended: false },
          ],
        };
      case MaterialType.COMPATIBILITY_REPORT:
        if (!optimizedResumePromise) throw new BadRequestException('Resume optimization context is unavailable');
        return (await optimizedResumePromise).compatibilityReport;
      case MaterialType.COVER_LETTER:
        if (!applicationMaterialsPromise) throw new BadRequestException('Application materials context is unavailable');
        return (await applicationMaterialsPromise).coverLetter;
      case MaterialType.WHATSAPP_MESSAGE:
      case MaterialType.EMAIL_TEXT: {
        if (!applicationMaterialsPromise) throw new BadRequestException('Application materials context is unavailable');
        const application = await applicationMaterialsPromise;
        return { whatsappMessage: application.whatsappMessage, emailSubject: application.emailSubject, emailBody: application.emailBody };
      }
      case MaterialType.INTERVIEW_QUESTIONS:
      case MaterialType.SUGGESTED_ANSWERS:
      case MaterialType.OBJECTIONS:
      case MaterialType.PERSONAL_PITCH_30S:
      case MaterialType.PERSONAL_PITCH_60S:
        if (!interviewPromise) throw new BadRequestException('Interview context is unavailable');
        return interviewPromise;
      default:
        throw new BadRequestException(`Material ${material} is not implemented yet`);
    }
  }
}
