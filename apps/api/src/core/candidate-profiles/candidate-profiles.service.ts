import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { normalizeAtsResumeData } from '../../common/shared/resume-data-normalize';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { ResumeParserService } from '../../infrastructure/renderer/services/resume-parser.service';
import { UpsertCandidateProfileDto } from './dto/upsert-candidate-profile.dto';
import { CandidateProfileEntity } from './entities/candidate-profile.entity';

@Injectable()
export class CandidateProfilesService {
  private readonly tableName =
    process.env.TABLE_CANDIDATE_PROFILES ?? 'applin-candidate-profiles';
  private readonly logger = new Logger(CandidateProfilesService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly resumeParserService: ResumeParserService,
    private readonly extractionAgentService: ExtractionAgentService,
  ) { }

  async getByUserId(userId: string): Promise<CandidateProfileEntity | null> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'UserIndex',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
        ScanIndexForward: false,
        Limit: 1,
      }),
    );

    if (!result.Items || result.Items.length === 0) {
      return null;
    }

    return result.Items[0] as CandidateProfileEntity;
  }

  async getById(id: string): Promise<CandidateProfileEntity | null> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    return (result.Item as CandidateProfileEntity | undefined) ?? null;
  }

  async upsertByUserId(
    userId: string,
    dto: UpsertCandidateProfileDto,
  ): Promise<CandidateProfileEntity> {
    const existing = await this.getByUserId(userId);
    const now = Date.now();

    const item: CandidateProfileEntity = {
      id: existing?.id ?? uuidv4(),
      userId,
      name: dto.name !== undefined ? dto.name : existing?.name,
      email: dto.email !== undefined ? dto.email : existing?.email,
      phoneE164:
        dto.phoneE164 !== undefined ? dto.phoneE164 : existing?.phoneE164,
      location: dto.location !== undefined ? dto.location : existing?.location,
      masterData:
        dto.masterData !== undefined
          ? normalizeAtsResumeData(dto.masterData as Record<string, unknown>)
          : existing?.masterData,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async updateMasterDataByUserId(
    userId: string,
    masterData: Record<string, unknown>,
  ): Promise<CandidateProfileEntity> {
    const existing = await this.getByUserId(userId);
    if (!existing) {
      throw new NotFoundException('Candidate profile not found');
    }
    const now = Date.now();
    const item: CandidateProfileEntity = {
      ...existing,
      masterData: normalizeAtsResumeData(masterData),
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async extractBaseProfileFromPdf(
    userId: string,
    fileBuffer: Buffer,
    mimeType: string,
  ): Promise<CandidateProfileEntity> {
    if (mimeType !== 'application/pdf') {
      throw new BadRequestException(
        'Formato de arquivo nao suportado. Apenas PDF e permitido.',
      );
    }

    const existing = await this.getByUserId(userId);
    if (this.hasConfiguredMasterData(existing?.masterData)) {
      throw new BadRequestException(
        'Seu Perfil Base ja foi configurado. A extração por PDF e permitida apenas na primeira configuracao.',
      );
    }

    const profile = existing ?? (await this.upsertByUserId(userId, {}));
    const documentText = await this.resumeParserService.parseFromBuffer(
      fileBuffer,
      mimeType,
    );
    const normalizedDocumentText = documentText.trim();
    if (!normalizedDocumentText) {
      throw new BadRequestException(
        'Falha ao extrair texto: documento vazio.',
      );
    }

    try {
      const extracted = await this.extractionAgentService.extractFromDocumentText({
        candidateId: profile.id,
        sourcePdfKey: '',
        documentText: normalizedDocumentText,
      });

      return this.updateMasterDataByUserId(
        userId,
        extracted.resumeData as unknown as Record<string, unknown>,
      );
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'CANDIDATE_PROFILE_EXTRACTION_FAILED',
          userId,
          candidateId: profile.id,
          reason: error instanceof Error ? error.message : 'unknown_error',
        }),
      );
      throw new InternalServerErrorException(
        'Falha na extração de dados via IA. Tente novamente mais tarde.',
      );
    }
  }

  private hasConfiguredMasterData(masterData: unknown): boolean {
    if (!masterData || typeof masterData !== 'object' || Array.isArray(masterData)) {
      return false;
    }

    return Object.keys(masterData).length > 0;
  }
}
