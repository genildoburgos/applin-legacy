import { Inject, Injectable, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, GetCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { randomBytes } from 'crypto';
import type { DeliveryFailureRecord } from './interfaces/service.interfaces';
import { MonitoringService } from '../monitoring/monitoring.service';

@Injectable()
export class DeliveryFailureRepository {
  private readonly table = process.env.TABLE_SERVICE_DELIVERY_FAILURES ?? 'ServiceDeliveryFailures';
  constructor(@Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient, @Optional() private readonly monitoring?: MonitoringService) {}
  async createFailure(input: Omit<DeliveryFailureRecord, 'id' | 'failureId' | 'createdAt' | 'retryCount' | 'lastRetryAt' | 'resolvedAt' | 'status'>): Promise<DeliveryFailureRecord> { const failureId = `dlq_${randomBytes(8).toString('hex')}`; const record: DeliveryFailureRecord = { ...input, id: failureId, failureId, retryCount: 0, lastRetryAt: null, createdAt: Date.now(), resolvedAt: null, status: 'PENDING' }; await this.client.send(new PutCommand({ TableName: this.table, Item: record, ConditionExpression: 'attribute_not_exists(id)' })); this.monitoring?.trackDlqEntry(record.serviceInstanceId, record.orderId, record.retryCount, record.error); return record; }
  async getFailure(failureId: string): Promise<DeliveryFailureRecord | null> { const result = await this.client.send(new GetCommand({ TableName: this.table, Key: { id: failureId } })); return (result.Item as DeliveryFailureRecord | undefined) ?? null; }
  async updateFailure(failureId: string, patch: Partial<DeliveryFailureRecord>): Promise<void> { const entries = Object.entries(patch).filter(([key]) => key !== 'id'); if (!entries.length) return; const names: Record<string, string> = {}; const values: Record<string, unknown> = {}; const sets = entries.map(([key, value], index) => { names[`#f${index}`] = key; values[`:v${index}`] = value; return `#f${index} = :v${index}`; }); await this.client.send(new UpdateCommand({ TableName: this.table, Key: { id: failureId }, UpdateExpression: `SET ${sets.join(', ')}`, ExpressionAttributeNames: names, ExpressionAttributeValues: values })); }
  async listPending(limit = 50): Promise<DeliveryFailureRecord[]> { const result = await this.client.send(new ScanCommand({ TableName: this.table, FilterExpression: '#status IN (:pending, :retrying)', ExpressionAttributeNames: { '#status': 'status' }, ExpressionAttributeValues: { ':pending': 'PENDING', ':retrying': 'RETRYING' }, Limit: limit })); return (result.Items as DeliveryFailureRecord[] | undefined) ?? []; }
}
