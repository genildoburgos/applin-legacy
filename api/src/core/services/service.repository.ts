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
  getMaterialsForService,
  MaterialType,
  type PlanId,
} from "./catalog/plan.catalog";
import type {
  KitRecord,
  KitArtifactRecord,
  MaterialRecord,
  MaterialStatus,
} from "./interfaces/service.interfaces";

@Injectable()
export class KitRepository {
  private readonly table = process.env.TABLE_SERVICES ?? "Services";
  constructor(
    @Inject("DYNAMO_CLIENT") private readonly client: DynamoDBDocumentClient,
  ) {}
  async createKit(input: {
    resumeId: string;
    userId: string;
    serviceId: PlanId;
    targetLanguage?: 'pt' | 'en' | 'es';
    orderId?: string;
    sourceKitId?: string;
    jobDescription?: string;
  }): Promise<KitRecord> {
    const now = Date.now();
    const kit: KitRecord = {
      kitId: `kit_${randomBytes(8).toString("hex")}`,
      serviceId: input.serviceId,
      resumeId: input.resumeId,
      userId: input.userId,
      targetLanguage: input.targetLanguage,
      status: "PENDING",
      materials: {},
      artifacts: {},
      createdAt: now,
      updatedAt: now,
      orderId: input.orderId,
      sourceKitId: input.sourceKitId,
      jobDescription: input.jobDescription,
    };
    for (const material of getMaterialsForService(input.serviceId))
      kit.materials[material] = {
        status: "PENDING",
        s3Key: null,
        generatedAt: null,
        error: null,
      };
    await this.client.send(
      new PutCommand({
        TableName: this.table,
        Item: { ...kit, serviceInstanceId: kit.kitId },
        ConditionExpression: "attribute_not_exists(serviceInstanceId)",
      }),
    );
    return kit;
  }
  async getKit(kitId: string): Promise<KitRecord | null> {
    const result = await this.client.send(
      new GetCommand({ TableName: this.table, Key: { serviceInstanceId: kitId } }),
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

  async findByUserId(userId: string): Promise<KitRecord[]> {
    return this.getKitsByUser(userId);
  }

  async updateKitUserId(kitId: string, userId: string): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: this.table,
      Key: { serviceInstanceId: kitId },
      UpdateExpression: 'SET userId = :userId, updatedAt = :updatedAt',
      ConditionExpression: 'attribute_exists(serviceInstanceId)',
      ExpressionAttributeValues: { ':userId': userId, ':updatedAt': Date.now() },
    }));
  }

  async anonymizeKit(kitId: string): Promise<void> {
    const kit = await this.requireKit(kitId);
    const materials = Object.fromEntries(Object.entries(kit.materials).map(([type, material]) => [type, {
      ...material,
      s3Key: null,
      error: null,
    }]));
    const now = Date.now();
    await this.client.send(new UpdateCommand({
      TableName: this.table,
      Key: { serviceInstanceId: kitId },
      UpdateExpression: 'SET userId = :userId, resumeId = :resumeId, materials = :materials, artifacts = :artifacts, anonymizedAt = :anonymizedAt, updatedAt = :updatedAt REMOVE jobDescription, sourceKitId',
      ConditionExpression: 'attribute_exists(serviceInstanceId)',
      ExpressionAttributeValues: {
        ':userId': 'DELETED_USER',
        ':resumeId': 'ANONYMIZED',
      ':materials': materials,
      ':artifacts': {},
        ':anonymizedAt': now,
        ':updatedAt': now,
      },
    }));
  }
  async getKitsByResume(resumeId: string): Promise<KitRecord[]> {
    // O índice provisionado pelo Terraform chama-se ResumeIdIndex.
    return this.query("ResumeIdIndex", "resumeId", resumeId);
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
      "#materials.#material.#materialStatus = :status",
      "updatedAt = :updatedAt",
    ];
    const expressionAttributeNames: Record<string, string> = {
      "#materials": "materials",
      "#material": materialType,
      "#materialStatus": "status",
    };
    for (const [index, [field, value]] of Object.entries(fields).entries()) {
      const fieldAlias = `#materialField${index}`;
      const token = `:materialField${index}`;
      expressionAttributeNames[fieldAlias] = field;
      sets.push(`#materials.#material.${fieldAlias} = ${token}`);
      values[token] = value;
    }
    await this.client.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { serviceInstanceId: kitId },
        UpdateExpression: `SET ${sets.join(", ")}`,
        ConditionExpression: expectedStatus
          ? "#materials.#material.#materialStatus = :expectedStatus"
          : "attribute_exists(serviceInstanceId)",
        ExpressionAttributeNames: expressionAttributeNames,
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
        Key: { serviceInstanceId: kitId },
        UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
        ConditionExpression: expectedStatus
          ? "#status = :expected"
          : "attribute_exists(serviceInstanceId)",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":status": status,
          ":updatedAt": Date.now(),
          ...(expectedStatus ? { ":expected": expectedStatus } : {}),
        },
      }),
    );
  }
  async findByOrderId(orderId: string, serviceId?: PlanId): Promise<KitRecord | null> {
    let result;
    try {
      result = await this.client.send(new QueryCommand({
        TableName: this.table, IndexName: 'OrderIdIndex',
        KeyConditionExpression: 'orderId = :orderId',
        ExpressionAttributeValues: { ':orderId': orderId },
      }));
    } catch (error: unknown) {
      // Compatibility fallback while the OrderIdIndex is being deployed.
      const errorInfo = error as { name?: string; message?: string };
      const missingIndex = errorInfo.name?.includes('ResourceNotFound')
        || (errorInfo.name === 'ValidationException' && errorInfo.message?.includes('specified index: OrderIdIndex'));
      if (!missingIndex) throw error;
      result = await this.client.send(new ScanCommand({
        TableName: this.table, FilterExpression: 'orderId = :orderId',
        ExpressionAttributeValues: { ':orderId': orderId },
      }));
    }
    const kits = (result.Items as KitRecord[] | undefined) ?? [];
    return kits.find((kit) => !serviceId || kit.serviceId === serviceId) ?? null;
  }
  async scanProcessingKits(cutoff: number): Promise<KitRecord[]> {
    const result = await this.client.send(new ScanCommand({
      TableName: this.table,
      FilterExpression: '#status = :processing AND updatedAt < :cutoff',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':processing': 'PROCESSING', ':cutoff': cutoff },
      Limit: 25,
    }));
    return (result.Items as KitRecord[] | undefined) ?? [];
  }

  async updateArtifact(kitId: string, name: string, artifact: KitArtifactRecord): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: this.table,
      Key: { serviceInstanceId: kitId },
      UpdateExpression: 'SET #artifacts.#name = :artifact, updatedAt = :updatedAt',
      ConditionExpression: 'attribute_exists(serviceInstanceId)',
      ExpressionAttributeNames: { '#artifacts': 'artifacts', '#name': name },
      ExpressionAttributeValues: { ':artifact': artifact, ':updatedAt': Date.now() },
    }));
  }
}
