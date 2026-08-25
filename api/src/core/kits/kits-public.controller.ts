import {
  Body,
  Controller,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import * as crypto from 'crypto';
import { KitCandidatePipelineService } from './kit-candidate-pipeline.service';
import { CreateKitPublicCandidateDto } from './dto/create-kit-public-candidate.dto';

@Controller('kits/public')
export class KitsPublicController {
  constructor(private readonly pipeline: KitCandidatePipelineService) {}

  @Post('candidates')
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @UseInterceptors(FileInterceptor('file'))
  async createCandidate(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
        fileIsRequired: false,
      }),
    )
    file: Express.Multer.File | undefined,
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    body: CreateKitPublicCandidateDto,
  ) {
    const email = body.email.trim().toLowerCase();
    const candidateId = `anon_${crypto.createHash('sha256').update(email).digest('hex').slice(0, 32)}`;
    const result = await this.pipeline.create({
      candidateId,
      rawText: body.rawText,
      fileBuffer: file?.buffer,
      mimeType: file?.mimetype,
      jobDescription: body.jobDescription?.trim() || undefined,
      targetLanguage: body.targetLanguage,
    });

    return {
      resumeId: result.resumeId,
      candidateId: result.candidateId,
      kitId: null,
      status: 'READY',
      data: result.data,
      analysis: null,
      warnings: result.warnings,
    };
  }
}
