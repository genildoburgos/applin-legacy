import { BadRequestException, Injectable, Logger, Optional } from "@nestjs/common";
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { AiGatewayService } from "../../infrastructure/ai/ai-gateway.service";
import { KitRepository } from "./service.repository";
import { KitStateMachineService } from "./service-state-machine.service";
import { ApplicationTextsAgentService } from "./agents/application-texts-agent.service";
import { InterviewScriptAgentService } from "./agents/interview-script-agent.service";
import { getMaterialsForService, MaterialType } from "./catalog/plan.catalog";
import { getDeliveryDocumentsForPlan, type KitDeliveryDocumentDefinition } from './catalog/delivery.catalog';
import type { AgentInput, ApplicationMaterialsOutput } from "./interfaces/agent-output.interfaces";
import type { KitRecord } from "./interfaces/service.interfaces";
import type {
  MaterialTelemetry,
  TelemetryErrorCategory,
} from "./interfaces/telemetry.interfaces";
import { MonitoringService } from '../monitoring/monitoring.service';
import { KitCandidateService } from './service-candidate.service';
import { PdfRendererService } from '../../infrastructure/renderer/services/pdf-renderer.service';
import { DocxGeneratorService } from '../../infrastructure/renderer/services/docx-generator.service';
import { KitDeliveryArtifactService } from './service-delivery-artifact.service';
import { KIT_ARTIFACT_CONTENT_TYPES } from './interfaces/service.interfaces';
import { OptimizationAgentService } from './agents/optimization-agent.service';
import type { OptimizeAndAnalyzeOutput } from './agents/optimization-agent.service';
import { resolveServiceProductSnapshot } from '../billing/catalog/product.catalog';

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
export class ServiceEngineService {
  private readonly logger = new Logger(ServiceEngineService.name);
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
    const service = resolveServiceProductSnapshot(kit.serviceId);
    const startedAt = Date.now();
    this.monitoring?.trackServiceGenerationStarted(kit.kitId, kit.userId, kit.serviceId);
    if (kit.status === "PENDING")
      await this.stateMachine.transitionKitStatus(
        kitId,
        "PENDING",
        "PROCESSING",
      );
    const current = await this.repository.requireKit(kitId);
    const materials = getMaterialsForService(current.serviceId).filter(
      (type) => current.materials[type]?.status !== "COMPLETED",
    );
    this.logger.log(JSON.stringify({
      event: 'SERVICE_MATERIALS_SCHEDULED',
      serviceId: service.productId,
      serviceTitle: service.title,
      serviceKind: service.kind,
      serviceInstanceId: kitId,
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
        event: 'SERVICE_RESUME_CONTEXT_UNAVAILABLE',
        serviceInstanceId: kitId,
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
      material === MaterialType.OPTIMIZED_RESUME ||
      material === MaterialType.ADAPTED_RESUME ||
      material === MaterialType.COMPATIBILITY_REPORT,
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
        event: 'SERVICE_MATERIAL_UNEXPECTED_FAILURE',
        serviceInstanceId: kitId,
        material: failure.material,
        error: this.errorDetails(failure.result.reason),
      }));
    }
    const generatedKit = await this.repository.requireKit(kitId);
    if (
      generatedKit.status !== 'FAILED' &&
      !Object.values(generatedKit.materials).some((material) => material.status === 'FAILED')
    ) {
      const deliveryDocuments = getDeliveryDocumentsForPlan(current.serviceId);
      const deliveryValues = await this.loadDeliveryValues(generatedKit, generatedValues, deliveryDocuments);

      for (const document of deliveryDocuments) {
        if (document.source.kind === 'SECTIONS') {
          const artifact = await this.deliveryArtifacts.createPdf(
            kitId,
            document.id,
            deliveryValues,
            current.targetLanguage ?? 'pt',
            current.serviceId,
          );
          await this.repository.updateArtifact(kitId, document.id, artifact);
          continue;
        }

        // The base resume PDF/DOCX are already generated by their material
        // handlers. Adapted resume files use the same canonical renderers,
        // but with the optimized snapshot returned by the existing agent.
        if (document.source.kind === 'ARTIFACT' && document.source.materialType === MaterialType.ADAPTED_RESUME) {
          const adaptedResume = deliveryValues.get(MaterialType.ADAPTED_RESUME);
          if (!adaptedResume || typeof adaptedResume !== 'object' || Array.isArray(adaptedResume)) {
            throw new Error(`Adapted resume data is missing for document ${document.id}`);
          }
          const artifact = await this.createAdaptedResumeArtifact(
            current,
            document,
            adaptedResume as Record<string, unknown>,
          );
          await this.repository.updateArtifact(kitId, document.id, artifact);
        }
      }
    }
    await this.stateMachine.reevaluateKitStatus(kitId);
    const completed = await this.repository.requireKit(kitId);
    const materialTypes = Object.entries(completed.materials).filter(([, material]) => material.status === 'COMPLETED').map(([type]) => type);
    const failedMaterials = Object.entries(completed.materials)
      .filter(([, material]) => material.status === 'FAILED')
      .map(([type, material]) => ({ type, error: material.error ?? null }));
    this.logger.log(JSON.stringify({
      event: 'SERVICE_MATERIALS_RESULT',
      serviceId: service.productId,
      serviceTitle: service.title,
      serviceInstanceId: kitId,
      completedMaterials: materialTypes,
      failedMaterials,
    }));
    const status = completed.status === 'COMPLETED' ? 'COMPLETED' : 'FAILED';
    this.monitoring?.trackServiceGenerationCompleted(kitId, Date.now() - startedAt, status, materialTypes);
    this.logger.log(JSON.stringify({ event: `SERVICE_GENERATION_${status}`, serviceId: service.productId, serviceTitle: service.title, serviceInstanceId: kitId, durationMs: Date.now() - startedAt, materialsGenerated: materialTypes }));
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
        event: 'SERVICE_MATERIAL_SKIPPED',
        serviceInstanceId: kit.kitId,
        material,
        reason: !existing ? 'MATERIAL_NOT_REGISTERED' : 'ALREADY_COMPLETED',
      }));
      return undefined;
    }
    const materialStartedAt = Date.now();
    this.logger.log(JSON.stringify({
      event: 'SERVICE_MATERIAL_STARTED',
      serviceInstanceId: kit.kitId,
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
        const deliveryKey = `services/${kit.serviceId}/${kit.kitId}/${material === MaterialType.PDF ? 'resume.pdf' : 'resume.docx'}`;
        await this.s3.copyObject(s3Key, deliveryKey);
        await this.stateMachine.transitionMaterialStatus(kit.kitId, material, "PROCESSING", "COMPLETED", {
          s3Key: deliveryKey, artifactType: material === MaterialType.PDF ? 'PDF' : 'DOCX', contentType: material === MaterialType.PDF ? KIT_ARTIFACT_CONTENT_TYPES.PDF : KIT_ARTIFACT_CONTENT_TYPES.DOCX, schemaVersion: 1, generatedAt: Date.now(), error: null,
        });
        this.logger.log(JSON.stringify({
          event: 'SERVICE_MATERIAL_COMPLETED',
          serviceInstanceId: kit.kitId,
          material,
          durationMs: Date.now() - materialStartedAt,
          s3Key,
        }));
      } catch (error: unknown) {
        this.logger.error(JSON.stringify({
          event: 'SERVICE_MATERIAL_FAILED',
          serviceInstanceId: kit.kitId,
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
        event: 'SERVICE_MATERIAL_FAILED',
        serviceInstanceId: kit.kitId,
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
      const key = `services/${kit.serviceId}/${kit.kitId}/metadata/${material}.${extension}`;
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
        event: 'SERVICE_MATERIAL_COMPLETED',
        serviceInstanceId: kit.kitId,
        material,
        durationMs: Date.now() - materialStartedAt,
        s3Key: key,
      }));
      return result.value;
    } catch (error: unknown) {
      this.logger.error(JSON.stringify({
        event: 'SERVICE_MATERIAL_FAILED',
        serviceInstanceId: kit.kitId,
        material,
        stage: 'MATERIAL_PERSISTENCE',
        durationMs: Date.now() - materialStartedAt,
        s3Key: `services/${kit.serviceId}/${kit.kitId}/metadata/${material}.json`,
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

  private async loadDeliveryValues(
    kit: KitRecord,
    generatedValues: ReadonlyMap<MaterialType, unknown>,
    documents: readonly KitDeliveryDocumentDefinition[],
  ): Promise<Map<MaterialType, unknown>> {
    const values = new Map(generatedValues);
    const requiredTypes = new Set<MaterialType>();
    for (const document of documents) {
      if (document.source.kind === 'SECTIONS') {
        document.source.sections.forEach((section) => requiredTypes.add(section.materialType));
      } else if (document.source.kind === 'ARTIFACT' && document.source.materialType === MaterialType.ADAPTED_RESUME) {
        requiredTypes.add(document.source.materialType);
      }
    }

    for (const materialType of requiredTypes) {
      if (values.has(materialType)) continue;
      const material = kit.materials[materialType];
      if (!material || material.status !== 'COMPLETED' || !material.s3Key) {
        throw new Error(`Material ${materialType} is missing for kit delivery ${kit.kitId}`);
      }
      const raw = await this.s3.getObjectBuffer(material.s3Key);
      values.set(materialType, JSON.parse(raw.toString('utf8')) as unknown);
    }
    return values;
  }

  private async createAdaptedResumeArtifact(
    kit: KitRecord,
    document: KitDeliveryDocumentDefinition,
    resumeData: Record<string, unknown>,
  ) {
    const destinationKey = `services/${kit.serviceId}/${kit.kitId}/${document.filename}`;
    const key = document.format === 'PDF'
      ? await this.pdfRenderer.generateFromResumeData(kit.resumeId, resumeData, destinationKey)
      : await this.docxGenerator.generateFromResumeData(kit.resumeId, resumeData, destinationKey);
    return {
      artifactType: document.format,
      contentType: document.contentType,
      schemaVersion: 1,
      s3Key: key,
      generatedAt: Date.now(),
    };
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
