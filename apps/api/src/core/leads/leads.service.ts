import { Injectable, Inject, InternalServerErrorException, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);
  private readonly tableName: string;

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly configService: ConfigService,
  ) {
    this.tableName = this.configService.get<string>('TABLE_LEADS') || 'applin-leads-dev';
  }

  async getAllLeads() {
    try {
      const { ScanCommand } = await import('@aws-sdk/lib-dynamodb');
      const command = new ScanCommand({
        TableName: this.tableName,
      });
      const result = await this.dynamoClient.send(command);
      
      // Ordenar do mais recente para o mais antigo
      const items = result.Items || [];
      return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch (error) {
      this.logger.error('Erro ao buscar leads', error);
      throw new InternalServerErrorException('Failed to fetch leads');
    }
  }

  async deleteLead(email: string): Promise<void> {
    await this.dynamoClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { email },
      }),
    );
  }
}
