import { BadRequestException, Injectable } from "@nestjs/common";
import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { KitRepository } from "./service.repository";
import type {
  KitStatus,
  MaterialRecord,
  MaterialStatus,
} from "./interfaces/service.interfaces";
import { MaterialType } from "./catalog/plan.catalog";

export const VALID_KIT_TRANSITIONS: Record<KitStatus, KitStatus[]> = {
  PENDING: ["PROCESSING"],
  PROCESSING: ["COMPLETED", "FAILED"],
  FAILED: ["PROCESSING"],
  COMPLETED: [],
};
export const VALID_MATERIAL_TRANSITIONS: Record<
  MaterialStatus,
  MaterialStatus[]
> = {
  PENDING: ["PROCESSING"],
  PROCESSING: ["COMPLETED", "FAILED"],
  FAILED: ["PENDING"],
  COMPLETED: [],
};

@Injectable()
export class KitStateMachineService {
  constructor(private readonly repository: KitRepository) {}
  async transitionKitStatus(
    kitId: string,
    from: KitStatus,
    to: KitStatus,
  ): Promise<void> {
    this.assertTransition(VALID_KIT_TRANSITIONS, from, to);
    try {
      await this.repository.updateStatus(kitId, to, from);
    } catch (error: unknown) {
      if (
        error instanceof ConditionalCheckFailedException ||
        (error as { name?: string }).name === "ConditionalCheckFailedException"
      )
        throw new BadRequestException(
          `Kit status changed concurrently: ${kitId}`,
        );
      throw error;
    }
  }
  async transitionMaterialStatus(
    kitId: string,
    materialType: MaterialType,
    from: MaterialStatus,
    to: MaterialStatus,
    fields: Partial<MaterialRecord> = {},
  ): Promise<void> {
    this.assertTransition(VALID_MATERIAL_TRANSITIONS, from, to);
    try {
      await this.repository.updateMaterial(
        kitId,
        materialType,
        to,
        fields,
        from,
      );
    } catch (error: unknown) {
      if (
        error instanceof ConditionalCheckFailedException ||
        (error as { name?: string }).name === "ConditionalCheckFailedException"
      )
        throw new BadRequestException(
          `Material status changed concurrently: ${materialType}`,
        );
      throw error;
    }
  }
  private assertTransition<T extends string>(
    map: Record<T, T[]>,
    from: T,
    to: T,
  ): void {
    if (!map[from].includes(to))
      throw new BadRequestException(`Invalid transition ${from} -> ${to}`);
  }
  async reevaluateKitStatus(kitId: string): Promise<KitStatus> {
    const kit = await this.repository.requireKit(kitId);
    const states = Object.values(kit.materials).map(
      (material) => material.status,
    );
    const next: KitStatus = states.every((status) => status === "COMPLETED")
      ? "COMPLETED"
      : states.some((status) => status === "PROCESSING")
        ? "PROCESSING"
        : states.some((status) => status === "FAILED")
          ? "FAILED"
          : "PENDING";
    if (next !== kit.status && VALID_KIT_TRANSITIONS[kit.status].includes(next))
      await this.repository.updateStatus(kitId, next, kit.status);
    return next;
  }
}
