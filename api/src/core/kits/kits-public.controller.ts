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
import { KitCandidatePipelineService } from './kit-candidate-pipeline.service';
import { CreateKitPublicCandidateDto } from './dto/create-kit-public-candidate.dto';

@Controller('kits/public')
export class KitsPublicController {
  constructor(private readonly pipeline: KitCandidatePipelineService) {}

  @Post('resumes')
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
    const result = await this.pipeline.create({
      email: body.email,
      rawText: body.rawText,
      fileBuffer: file?.buffer,
      mimeType: file?.mimetype,
      jobDescription: body.jobDescription?.trim() || undefined,
      targetLanguage: body.targetLanguage,
    });

    return {
      resumeId: result.resumeId,
      kitId: null,
      status: 'READY',
      data: result.data,
      analysis: null,
      warnings: result.warnings,
    };
  }
}
