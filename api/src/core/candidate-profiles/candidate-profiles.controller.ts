import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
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
}
