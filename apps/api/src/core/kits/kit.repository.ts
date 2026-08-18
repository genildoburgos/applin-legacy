import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { randomBytes } from "crypto";
import {
  getMaterialsForPlan,
  MaterialType,
  type PlanId,
} from "./catalog/plan.catalog";
import type {
  KitRecord,
  MaterialRecord,
  MaterialStatus,
} from "./interfaces/kit.interfaces";

@Injectable()
export class KitRepository {
  private readonly table = process.env.TABLE_KITS ?? "kits";
  constructor(
    @Inject("DYNAMO_CLIENT") private readonly client: DynamoDBDocumentClient,
  ) {}
  async createKit(input: {
    resumeId: string;
    userId: string;
    planId: PlanId;
    orderId?: string;
  }): Promise<KitRecord> {
    const now = Date.now();
    const kit: KitRecord = {
      kitId: `kit_${randomBytes(8).toString("hex")}`,
      resumeId: input.resumeId,
      userId: input.userId,
      planId: input.planId,
      status: "PENDING",
      materials: {},
      createdAt: now,
      updatedAt: now,
      orderId: input.orderId,
    };
    for (const material of getMaterialsForPlan(input.planId))
      kit.materials[material] = {
        status: "PENDING",
        s3Key: null,
        generatedAt: null,
        error: null,
      };
    await this.client.send(
      new PutCommand({
        TableName: this.table,
        Item: kit,
        ConditionExpression: "attribute_not_exists(kitId)",
      }),
    );
    return kit;
  }
  async getKit(kitId: string): Promise<KitRecord | null> {
    const result = await this.client.send(
      new GetCommand({ TableName: this.table, Key: { kitId } }),
    );
    return (result.Item as KitRecord | undefined) ?? null;
  }
  async requireKit(kitId: string): Promise<KitRecord> {
    const kit = await this.getKit(kitId);
    if (!kit) throw new NotFoundException("Kit not found");
    return kit;
  }
  async getKitsByUser(userId: string): Promise<KitRecord[]> {
    return this.query("UserIndex", "userId", userId);
  }
  async getKitsByResume(resumeId: string): Promise<KitRecord[]> {
    return this.query("ResumeIndex", "resumeId", resumeId);
  }
  async scanForTelemetry(from?: number, to?: number): Promise<KitRecord[]> {
    const items: KitRecord[] = [];
    let exclusiveStartKey: Record<string, unknown> | undefined;
    do {
      const values: Record<string, number> = {};
      const filters: string[] = [];
      if (from !== undefined) {
        filters.push("#updatedAt >= :from");
        values[":from"] = from;
      }
      if (to !== undefined) {
        filters.push("#updatedAt <= :to");
        values[":to"] = to;
      }
      const result = await this.client.send(
        new ScanCommand({
          TableName: this.table,
          ExclusiveStartKey: exclusiveStartKey,
          ...(filters.length
            ? {
                FilterExpression: filters.join(" AND "),
                ExpressionAttributeNames: { "#updatedAt": "updatedAt" },
                ExpressionAttributeValues: values,
              }
            : {}),
        }),
      );
      items.push(...((result.Items as KitRecord[] | undefined) ?? []));
      exclusiveStartKey = result.LastEvaluatedKey;
    } while (exclusiveStartKey);
    return items;
  }
  private async query(
    index: string,
    key: string,
    value: string,
  ): Promise<KitRecord[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.table,
        IndexName: index,
        KeyConditionExpression: "#key = :value",
        ExpressionAttributeNames: { "#key": key },
        ExpressionAttributeValues: { ":value": value },
      }),
    );
    return (result.Items as KitRecord[] | undefined) ?? [];
  }
  async updateMaterial(
    kitId: string,
    materialType: MaterialType,
    status: MaterialStatus,
    fields: Partial<MaterialRecord> = {},
    expectedStatus?: MaterialStatus,
  ): Promise<void> {
    const values: Record<string, unknown> = {
      ":status": status,
      ":updatedAt": Date.now(),
    };
    const sets = [
      "#materials.#material.status = :status",
      "updatedAt = :updatedAt",
    ];
    for (const [field, value] of Object.entries(fields)) {
      const token = `:${field}`;
      sets.push(`#materials.#material.${field} = ${token}`);
      values[token] = value;
    }
    await this.client.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { kitId },
        UpdateExpression: `SET ${sets.join(", ")}`,
        ConditionExpression: expectedStatus
          ? "#materials.#material.status = :expectedStatus"
          : "attribute_exists(kitId)",
        ExpressionAttributeNames: {
          "#materials": "materials",
          "#material": materialType,
        },
        ExpressionAttributeValues: {
          ...values,
          ...(expectedStatus ? { ":expectedStatus": expectedStatus } : {}),
        },
      }),
    );
  }
  async updateStatus(
    kitId: string,
    status: KitRecord["status"],
    expectedStatus?: KitRecord["status"],
  ): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { kitId },
        UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
        ConditionExpression: expectedStatus
          ? "#status = :expected"
          : "attribute_exists(kitId)",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":status": status,
          ":updatedAt": Date.now(),
          ...(expectedStatus ? { ":expected": expectedStatus } : {}),
        },
      }),
    );
  }
}
