import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  Post,
  BadRequestException,
} from "@nestjs/common";
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { KitRepository } from "./kit.repository";
import { KitEngineService } from "./kit-engine.service";
import { MaterialType } from "./catalog/plan.catalog";
import { DeliveryFailureRepository } from "./dlq.repository";

@Controller("kits")
export class KitsController {
  constructor(
    private readonly kits: KitRepository,
    private readonly engine: KitEngineService,
    private readonly s3: S3Service,
    private readonly failures: DeliveryFailureRepository,
  ) {}
  @Get(":kitId") async getKit(
    @Param("kitId") kitId: string,
    @Headers("x-user-id") userId?: string,
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, userId);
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
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, userId);
    const material = kit.materials[materialType];
    if (!material || material.status !== "COMPLETED" || !material.s3Key)
      throw new NotFoundException("Material not available");
    const expiry = Number(process.env.KIT_PRESIGNED_URL_EXPIRY_SECONDS ?? 3600);
    return {
      url: await this.s3.getPresignedDownloadUrl(material.s3Key, expiry),
    };
  }
  @Post(":kitId/materials/:materialType/retry") async retry(
    @Param("kitId") kitId: string,
    @Param("materialType") materialType: string,
    @Headers("x-user-id") userId?: string,
  ) {
    const kit = await this.kits.requireKit(kitId);
    this.assertOwner(kit.userId, userId);
    if (!Object.values(MaterialType).includes(materialType as MaterialType))
      throw new BadRequestException("Unknown material type");
    await this.engine.retryMaterial(kitId, materialType as MaterialType);
    return this.getKit(kitId, userId);
  }
  private assertOwner(owner: string, supplied?: string): void {
    if (supplied && supplied !== owner)
      throw new BadRequestException("Kit does not belong to user");
  }
}
