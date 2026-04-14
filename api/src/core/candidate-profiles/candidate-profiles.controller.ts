import {
  Body,
  BadRequestException,
  Controller,
  Get,
  Logger,
  MaxFileSizeValidator,
  ParseFilePipe,
  Patch,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { UpsertCandidateProfileDto } from './dto/upsert-candidate-profile.dto';
import { AuthGuard } from '../auth/guard/auth.guard';
import { ParseTextDto } from '../../infrastructure/renderer/dto/parse-text.dto';
import { CandidateProfilesService } from './candidate-profiles.service';
import { ResumeParserService } from '../../infrastructure/renderer/services/resume-parser.service';
import { Throttle } from '@nestjs/throttler';

function isAiGeminiExtractEnabled(): boolean {
  return String(process.env.AI_USE_GEMINI_EXTRACT).toLowerCase() === 'true';
}

function isPdfByMagicBytes(buffer: Buffer): boolean {
  const magic = Buffer.from('%PDF-');
  return buffer.subarray(0, magic.length).equals(magic);
}

function isDocxByMagicBytes(buffer: Buffer): boolean {
  const magic = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // PK..
  return buffer.subarray(0, magic.length).equals(magic);
}

@ApiTags('candidate-profile')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('candidate-profile')
export class CandidateProfilesController {
  private readonly logger = new Logger(CandidateProfilesController.name);

  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly s3Service: S3Service,
    private readonly resumeParserService: ResumeParserService,
    private readonly extractionAgent: ExtractionAgentService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'Get authenticated user base profile' })
  @ApiResponse({ status: 200, description: 'Candidate profile loaded' })
  async getOwnProfile(@Req() req: Request) {
    const authUser = req.user as { id: string };
    const profile = await this.candidateProfilesService.getByUserId(authUser.id);
    if (!profile) {
      return null;
    }
    const { originalPdfKey, originalPdfUrl, ...sanitizedProfile } = profile;
    return sanitizedProfile;
  }

  @Patch()
  @ApiOperation({
    summary: 'Atualizar perfil de candidato (dados manuais / revisão)',
    description:
      'Preferido para edição parcial após upload. Fluxo recomendado: POST /candidate-profile/upload (extração), depois PATCH aqui para revisar dados.',
  })
  @ApiResponse({ status: 200, description: 'Candidate profile saved' })
  async patchOwnProfile(
    @Req() req: Request,
    @Body() dto: UpsertCandidateProfileDto,
  ) {
    const authUser = req.user as { id: string };
    return this.candidateProfilesService.upsertByUserId(authUser.id, dto);
  }

  @Post('upload')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload de PDF + pipeline de extração (IA quando habilitada)',
    description:
      'Envia o arquivo bruto; quando AI_USE_GEMINI_EXTRACT=true, extrai texto e preenche masterData. Depois use PATCH /candidate-profile para revisão manual.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Upload accepted and extraction triggered' })
  async uploadOriginalCv(
    @Req() req: Request,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
      }),
    )
    file: Express.Multer.File,
  ) {
    const isPdf = file.mimetype === 'application/pdf';
    const isDocx = file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.mimetype === 'application/msword';

    if (!isPdf && !isDocx) {
      throw new BadRequestException('Apenas arquivos PDF ou DOCX são permitidos');
    }

    if (isPdf && !isPdfByMagicBytes(file.buffer)) {
      throw new BadRequestException('Assinatura binária de PDF inválida');
    }
    if (isDocx && !isDocxByMagicBytes(file.buffer)) {
      throw new BadRequestException('Assinatura binária de DOCX inválida');
    }

    const authUser = req.user as { id: string };
    const userId = authUser.id;
    const upload = await this.s3Service.uploadFile(file, `candidate-profiles/${userId}`);
    const profile = await this.candidateProfilesService.attachOriginalFile(
      userId,
      upload.key,
    );

    const baseResponse = {
      message: 'CV uploaded successfully',
      candidateId: profile.id,
    };

    if (!isAiGeminiExtractEnabled()) {
      return {
        ...baseResponse,
        status: 'uploaded' as const,
      };
    }

    try {
      const documentText = await this.resumeParserService.parseFromBuffer(
        file.buffer,
        file.mimetype
      );
      const extracted = await this.extractionAgent.extractFromDocumentText({
        candidateId: profile.id,
        sourcePdfKey: upload.key,
        documentText,
      });
      await this.candidateProfilesService.updateMasterDataByUserId(
        userId,
        extracted.resumeData as unknown as Record<string, unknown>,
      );
      return {
        ...baseResponse,
        status: 'extracted' as const,
        warnings: extracted.warnings,
      };
    } catch (err) {
      if (err instanceof BadRequestException) {
        throw err;
      }
      const extractionMessage =
        err instanceof Error ? err.message : String(err);
      this.logger.error(
        JSON.stringify({
          candidateId: profile.id,
          operation: 'extract',
          status: 'failed',
          message: extractionMessage,
        }),
      );
      return {
        ...baseResponse,
        status: 'failed' as const,
        extractionMessage:
          'Extraction failed. Please retry later or contact support.',
      };
    }
  }

  @Post('parse-text')
  @ApiOperation({
    summary: 'Processamento de currículo via texto copiado (Sem upload de arquivo)',
    description: 'Recebe uma string longa de texto colado e envia para a Inteligência Artificial estruturar o masterData do candidato.',
  })
  @ApiResponse({ status: 201, description: 'Text parsed and extraction triggered' })
  async parseRawText(
    @Req() req: Request,
    @Body() dto: ParseTextDto
  ) {
    const authUser = req.user as { id: string };
    const userId = authUser.id;

    // Retorna o perfil; note que attachment pode não existir
    let profile = await this.candidateProfilesService.getByUserId(userId);
    if (!profile) {
      // Create partial if doesn't exist? Actually candidateProfilesService.upsertByUserId handles this, but here let's ensure it exists.
      profile = await this.candidateProfilesService.upsertByUserId(userId, {});
    }

    const baseResponse = {
      message: 'Text processed successfully',
      candidateId: profile.id,
    };

    if (!isAiGeminiExtractEnabled()) {
      return {
        ...baseResponse,
        status: 'uploaded' as const, // Meaning received
      };
    }

    try {
      const documentText = this.resumeParserService.parseFromText(dto.rawText);
      const extracted = await this.extractionAgent.extractFromDocumentText({
        candidateId: profile.id,
        sourcePdfKey: '', // Empty since it's just raw text
        documentText,
      });

      await this.candidateProfilesService.updateMasterDataByUserId(
        userId,
        extracted.resumeData as unknown as Record<string, unknown>,
      );

      return {
        ...baseResponse,
        status: 'extracted' as const,
        warnings: extracted.warnings,
      };
    } catch (err) {
      if (err instanceof BadRequestException) {
        throw err;
      }
      const extractionMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(
        JSON.stringify({
          candidateId: profile.id,
          operation: 'extract',
          status: 'failed',
          message: extractionMessage,
        }),
      );
      return {
        ...baseResponse,
        status: 'failed' as const,
        extractionMessage: 'Extraction failed. Please retry later or contact support.',
      };
    }
  }
}
