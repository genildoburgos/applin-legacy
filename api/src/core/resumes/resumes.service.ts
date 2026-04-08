import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { CreateResumeDto } from './dto/create-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumeEntity } from './entities/resume.entity';

@Injectable()
export class ResumesService {
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async create(dto: CreateResumeDto): Promise<ResumeEntity> {
    const now = Date.now();
    const item: ResumeEntity = {
      id: uuidv4(),
      candidateId: dto.candidateId,
      data: dto.data,
      jobDescription: dto.jobDescription,
      createdAt: now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
  }

  async findOne(id: string): Promise<ResumeEntity> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    if (!result.Item) {
      throw new NotFoundException(`Resume with id "${id}" not found`);
    }

    return result.Item as ResumeEntity;
  }

  async findByCandidateId(candidateId: string): Promise<ResumeEntity[]> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'CandidateIndex',
        KeyConditionExpression: 'candidateId = :candidateId',
        ExpressionAttributeValues: {
          ':candidateId': candidateId,
        },
        ScanIndexForward: false,
      }),
    );

    console.log(result.Items)

    return (result.Items ?? []) as ResumeEntity[];
  }

  async update(id: string, dto: UpdateResumeDto): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      data: (dto.data && Object.keys(dto.data).length > 0) ? dto.data : existing.data,
      jobDescription: dto.jobDescription ?? existing.jobDescription,
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async attachGeneratedPdf(
    id: string,
    pdfKey: string,
    pdfUrl: string,
  ): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      pdfKey,
      pdfUrl,
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async attachGeneratedPdfByCandidateId(
    candidateId: string,
    pdfKey: string,
    pdfUrl: string,
  ): Promise<ResumeEntity> {
    const resumes = await this.findByCandidateId(candidateId);
    if (resumes.length === 0) {
      throw new NotFoundException(
        `No resume found for candidate "${candidateId}"`,
      );
    }

    return this.attachGeneratedPdf(resumes[0].id, pdfKey, pdfUrl);
  }
}
