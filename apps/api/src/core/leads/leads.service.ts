import { Injectable, Inject, InternalServerErrorException, Logger, HttpException } from '@nestjs/common';
import { DynamoDBDocumentClient, PutCommand, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../../infrastructure/mail/mail.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);
  private readonly tableName: string;
  private readonly frontendUrl: string;

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
    private readonly s3Service: S3Service,
  ) {
    this.tableName = this.configService.get<string>('TABLE_LEADS') || 'applin-leads-dev';
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'https://applin.com.br';
  }

  async captureLead(email: string, phone: string): Promise<void> {
    try {
      // 1. Verificar se o e-mail já existe nas últimas 24h
      const getCommand = new GetCommand({
        TableName: this.tableName,
        Key: { email },
      });
      const existing = await this.dynamoClient.send(getCommand);
      
      if (existing.Item && existing.Item.createdAt) {
        const hoursSinceCreation = (Date.now() - existing.Item.createdAt) / (1000 * 60 * 60);
        if (hoursSinceCreation < 24) {
          throw new HttpException('Template já enviado! Verifique sua caixa de entrada e spam.', 429);
        }
      }

      // 2. Salvar Lead no DynamoDB
      const putCommand = new PutCommand({
        TableName: this.tableName,
        Item: {
          email,
          phone,
          createdAt: Date.now(),
          source: 'template-gratis',
        },
      });
      await this.dynamoClient.send(putCommand);

      // 2. Gerar URL pré-assinada para o DOCX
      // O template deverá estar no S3 com esta chave exata
      const templateKey = 'templates/temp/modelo-curriculo-ats.docx';
      const downloadUrl = await this.s3Service.getPresignedDownloadUrl(templateKey, 604800, 'attachment');
      const canvasUrl = `${this.frontendUrl}/canvas?utm_source=lead-magnet&utm_medium=email-entrega&utm_campaign=template-gratis`;

      // 3. Enviar E-mail de Marketing: Captura de Lead (Modelo Grátis)
      await this.mailService.sendLeadCaptureEmail({
        to: email,
        downloadUrl,
        canvasUrl,
      });
      
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Erro ao capturar lead', error);
      throw new InternalServerErrorException('Failed to process lead capture');
    }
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
