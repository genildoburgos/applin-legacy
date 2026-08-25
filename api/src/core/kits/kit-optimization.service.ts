import { Inject, Injectable } from '@nestjs/common';
import { DynamoDBDocumentClient, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { OptimizationAgentService } from '../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { KitCandidateService } from './kit-candidate.service';

export interface KitOptimizationResult {
  resumeId: string;
  data: Record<string, unknown>;
  analysis: {
    alignmentScore: number;
    improvements: Array<{ title: string; description: string }>;
    strengths: string[];
    attentionPoints: string[];
    recommendations: string[];
    resultSummary?: string;
  };
  warnings: string[];
  model: string;
}

@Injectable()
export class KitOptimizationService {
  private readonly resumeTable = process.env.TABLE_RESUMES ?? 'applin-resumes';
  private readonly analysisTable = process.env.TABLE_RESUME_ANALYSES ?? 'applin-resume-analyses';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly candidates: KitCandidateService,
    private readonly optimizer: OptimizationAgentService,
  ) {}

  async optimize(resumeId: string, jobDescription?: string | null): Promise<KitOptimizationResult> {
    const context = await this.candidates.getContext(resumeId, jobDescription);
    const optimized = await this.optimizer.optimize({
      candidateId: context.candidateId,
      jobDescription: context.jobDescription ?? 'Objetivo profissional geral para otimização ATS.',
      resumeData: context.candidateData,
      targetLanguage: context.targetLanguage,
    });
    const data = optimized.resumeData as unknown as Record<string, unknown>;
    const now = Date.now();

    await this.client.send(new UpdateCommand({
      TableName: this.resumeTable,
      Key: { id: resumeId },
      UpdateExpression: 'SET #data = :data, alignmentScore = :alignmentScore, contentVersion = :contentVersion, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#data': 'data' },
      ExpressionAttributeValues: {
        ':data': data,
        ':alignmentScore': optimized.analysis.alignmentScore,
        ':contentVersion': context.contentVersion + 1,
        ':updatedAt': now,
      },
    }));

    await this.client.send(new PutCommand({
      TableName: this.analysisTable,
      Item: {
        id: uuidv4(),
        resumeId,
        candidateId: context.candidateId,
        ...optimized.analysis,
        language: context.targetLanguage,
        template: typeof data.template_key === 'string' ? data.template_key : 'harvard',
        creditsUsed: 0,
        createdAt: now,
      },
    }));

    return { resumeId, data, analysis: optimized.analysis, warnings: optimized.warnings, model: optimized.model };
  }
}
