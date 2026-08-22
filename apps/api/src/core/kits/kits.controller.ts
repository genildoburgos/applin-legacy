import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  Post,
  BadRequestException,
  Body,
  Req,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { KitRepository } from "./kit.repository";
import { KitEngineService } from "./kit-engine.service";
import { MaterialType } from "./catalog/plan.catalog";
import { DeliveryFailureRepository } from "./dlq.repository";
import { AppAuthGuard, type AppAuthenticatedRequest } from '../app-auth/guard/app-auth.guard';
import { MonitoringService } from '../monitoring/monitoring.service';
import { resolvePlanById, type PlanId } from './catalog/plan.catalog';

@ApiTags('kits')
@Controller("kits")
@UseGuards(AppAuthGuard)
export class KitsController {
  constructor(
    private readonly kits: KitRepository,
    private readonly engine: KitEngineService,
    private readonly s3: S3Service,
    private readonly failures: DeliveryFailureRepository,
    private readonly monitoring: MonitoringService,
  ) {}

  @Get('history')
  @ApiOperation({ summary: 'Listar histórico de candidaturas do usuário' })
  @ApiResponse({ status: 200, description: 'Kits ordenados do mais recente ao mais antigo' })
  async history(@Req() request: AppAuthenticatedRequest) {
    const kits = await this.kits.findByUserId(request.appAccount!.id);
    return kits.sort((a, b) => b.createdAt - a.createdAt).map((kit) => ({ kitId: kit.kitId, planId: kit.planId, status: kit.status, jobDescription: kit.jobDescription ?? null, createdAt: kit.createdAt }));
  }

  @Post('reuse')
  @ApiOperation({ summary: 'Criar nova candidatura usando um kit concluído' })
  @ApiResponse({ status: 201, description: 'Novo kit criado' })
  async reuse(@Req() request: AppAuthenticatedRequest, @Body() body: { sourceKitId: string; jobDescription: string; planId: PlanId }) {
    const source = await this.kits.requireKit(body.sourceKitId);
    this.assertOwner(source.userId, request.appAccount!.id);
    if (source.status !== 'COMPLETED') throw new BadRequestException('Source kit must be completed');
    const plan = resolvePlanById(body.planId);
    if (!body.jobDescription?.trim()) throw new BadRequestException('jobDescription is required');
    const newKit = await this.kits.createKit({ resumeId: source.resumeId, userId: request.appAccount!.id, planId: plan.id, sourceKitId: source.kitId, jobDescription: body.jobDescription.trim() });
    return { kitId: newKit.kitId };
  }

  @Get(":kitId") async getKit(
    @Param("kitId") kitId: string,
    @Headers("x-user-id") userId?: string,
    @Req() request?: AppAuthenticatedRequest,
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, request?.appAccount?.id ?? userId);
    return {
      ...kit,
      materials: Object.fromEntries(
        Object.entries(kit.materials).map(([key, value]) => [
          key,
          {
            status: value.status,
            generatedAt: value.generatedAt,
            error: value.error,
          },
        ]),
      ),
    };
  }
  @Get(":kitId/materials/:materialType/download") async download(
    @Param("kitId") kitId: string,
    @Param("materialType") materialType: string,
    @Headers("x-user-id") userId?: string,
    @Req() request?: AppAuthenticatedRequest,
    @Query('preview') preview?: string,
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, request?.appAccount?.id ?? userId);
    if (!resolvePlanById(kit.planId).entitlements.includes(materialType as MaterialType)) throw new NotFoundException("Material not unlocked");
    const material = kit.materials[materialType];
    if (!material || material.status !== "COMPLETED" || !material.s3Key)
      throw new NotFoundException("Material not available");
    const expiry = Number(process.env.KIT_PRESIGNED_URL_EXPIRY_SECONDS ?? 900);
    this.monitoring.trackMaterialDownloaded(kit.kitId, materialType, request?.appAccount?.id ?? userId ?? kit.userId);
    return {
      url: await this.s3.getPresignedDownloadUrl(material.s3Key, expiry, preview === '1' ? 'inline' : 'attachment'),
    };
  }
  @Post(":kitId/materials/:materialType/retry") async retry(
    @Param("kitId") kitId: string,
    @Param("materialType") materialType: string,
    @Headers("x-user-id") userId?: string,
    @Req() request?: AppAuthenticatedRequest,
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, request?.appAccount?.id ?? userId);
    if (!Object.values(MaterialType).includes(materialType as MaterialType))
      throw new BadRequestException("Unknown material type");
    await this.engine.retryMaterial(kitId, materialType as MaterialType);
    return this.getKit(kitId, userId, request);
  }

  private assertOwner(owner: string, supplied?: string): void {
    if (supplied && supplied !== owner)
      throw new BadRequestException("Kit does not belong to user");
  }
}
