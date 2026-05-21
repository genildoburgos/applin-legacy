import {
  Body,
  Controller,
  Get,
  MaxFileSizeValidator,
  Patch,
  ParseFilePipe,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpsertCandidateProfileDto } from './dto/upsert-candidate-profile.dto';
import { AuthGuard } from '../auth/guard/auth.guard';
import { CandidateProfilesService } from './candidate-profiles.service';

@ApiTags('candidate-profile')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('candidate-profile')
export class CandidateProfilesController {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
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
    return profile;
  }

  @Patch()
  @ApiOperation({
    summary: 'Update candidate profile data',
    description:
      'Edit profile information after creation. Recommended flow: POST /resumes/generate-from-file (creates profile), then PATCH here to review data.',
  })
  @ApiResponse({ status: 200, description: 'Candidate profile saved' })
  async patchOwnProfile(
    @Req() req: Request,
    @Body() dto: UpsertCandidateProfileDto,
  ) {
    const authUser = req.user as { id: string };
    return this.candidateProfilesService.upsertByUserId(authUser.id, dto);
  }

  @Post('extract-base-from-pdf')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Extract base profile from PDF (first-time setup only)',
    description:
      'Recebe PDF, extrai dados de curriculo com IA e persiste no Perfil Base. Nao consome credito e nao gera curriculo otimizado.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Arquivo PDF (ate 5MB).',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({ status: 201, description: 'Perfil Base extraido e salvo.' })
  async extractBaseFromPdf(
    @Req() req: Request,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 })],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    const authUser = req.user as { id: string };
    return this.candidateProfilesService.extractBaseProfileFromPdf(
      authUser.id,
      file.buffer,
      file.mimetype,
    );
  }
}
