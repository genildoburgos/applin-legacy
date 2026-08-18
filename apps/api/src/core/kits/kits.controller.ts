import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  Post,
  BadRequestException,
  UseGuards,
  Query,
} from "@nestjs/common";
import { S3Service } from "../../infrastructure/aws/s3/s3.service";
import { KitRepository } from "./kit.repository";
import { KitEngineService } from "./kit-engine.service";
import { MaterialType } from "./catalog/plan.catalog";
import { AdminAuthGuard } from "../auth/guard/admin-auth.guard";
import { DeliveryFailureRepository } from "./dlq.repository";
import type {
  MaterialTelemetry,
  TelemetryAggregate,
  TelemetrySummaryResponse,
} from "./interfaces/telemetry.interfaces";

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

@Controller("admin/delivery-failures")
@UseGuards(AdminAuthGuard)
export class AdminDeliveryFailuresController {
  constructor(
    private readonly engine: KitEngineService,
    private readonly failures: DeliveryFailureRepository,
  ) {}
  @Get() async listFailures() {
    return this.failures.listPending();
  }
  @Post(":failureId/retry") async retryFailure(
    @Param("failureId") failureId: string,
  ) {
    const failure = await this.failures.getFailure(failureId);
    if (!failure) throw new NotFoundException("Delivery failure not found");
    if (failure.retryCount >= 3) {
      await this.failures.updateFailure(failureId, { status: "ABANDONED" });
      throw new BadRequestException(
        "Delivery failure abandoned after maximum retries",
      );
    }
    for (const material of failure.failedMaterials)
      await this.engine.retryMaterial(failure.kitId, material);
    await this.failures.updateFailure(failureId, {
      status: "RESOLVED",
      resolvedAt: Date.now(),
      retryCount: failure.retryCount + 1,
      lastRetryAt: Date.now(),
    });
    return { resolved: true };
  }
}

@Controller("admin/kits")
@UseGuards(AdminAuthGuard)
export class AdminKitsTelemetryController {
  constructor(private readonly kits: KitRepository) {}
  @Get("telemetry")
  async telemetry(
    @Query("from") fromValue?: string,
    @Query("to") toValue?: string,
  ): Promise<TelemetrySummaryResponse> {
    const from = this.parseTimestamp(fromValue, "from");
    const to = this.parseTimestamp(toValue, "to");
    if (from !== undefined && to !== undefined && from > to)
      throw new BadRequestException("from must be less than or equal to to");
    const kits = await this.kits.scanForTelemetry(from, to);
    const entries = kits.flatMap((kit) =>
      Object.entries(kit.materials).flatMap(([materialType, material]) => {
        const telemetry = material.telemetry;
        return !telemetry ||
          (from !== undefined && telemetry.timestamp < from) ||
          (to !== undefined && telemetry.timestamp > to)
          ? []
          : [{ materialType, telemetry }];
      }),
    );
    const successes = entries.filter(
      ({ telemetry }) => telemetry.status === "COMPLETED",
    ).length;
    const byErrorCategory: Record<string, number> = {};
    for (const { telemetry } of entries)
      if (telemetry.errorCategory)
        byErrorCategory[telemetry.errorCategory] =
          (byErrorCategory[telemetry.errorCategory] ?? 0) + 1;
    return {
      totalGenerations: entries.length,
      successRate: this.percentage(successes, entries.length),
      avgDurationMs: entries.length
        ? Math.round(
            entries.reduce(
              (sum, { telemetry }) => sum + telemetry.durationMs,
              0,
            ) / entries.length,
          )
        : 0,
      byMaterialType: this.aggregate(
        entries.map(({ materialType, telemetry }) => [materialType, telemetry]),
      ),
      byModel: this.aggregate(
        entries.map(({ telemetry }) => [telemetry.aiModel, telemetry]),
      ),
      byErrorCategory,
    };
  }
  private aggregate(
    entries: Array<[string, MaterialTelemetry]>,
  ): Record<string, TelemetryAggregate> {
    const groups = new Map<string, MaterialTelemetry[]>();
    for (const [key, telemetry] of entries)
      groups.set(key, [...(groups.get(key) ?? []), telemetry]);
    return Object.fromEntries(
      [...groups].map(([key, values]) => [
        key,
        {
          count: values.length,
          avgDurationMs: Math.round(
            values.reduce((sum, item) => sum + item.durationMs, 0) /
              values.length,
          ),
          successRate: this.percentage(
            values.filter((item) => item.status === "COMPLETED").length,
            values.length,
          ),
        },
      ]),
    );
  }
  private percentage(successes: number, total: number): number {
    return total ? Math.round((successes / total) * 10000) / 100 : 0;
  }
  private parseTimestamp(
    value: string | undefined,
    name: string,
  ): number | undefined {
    if (value === undefined) return undefined;
    const timestamp = Number(value);
    if (!Number.isFinite(timestamp) || timestamp < 0)
      throw new BadRequestException(`${name} must be a valid epoch timestamp`);
    return timestamp;
  }
}
