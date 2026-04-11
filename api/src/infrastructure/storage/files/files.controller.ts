import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../core/auth/guard/auth.guard';
import { FilesService } from './files.service';

@ApiTags('files')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get(':id/presigned-url')
  @ApiOperation({ summary: 'Get private file download URL' })
  @ApiParam({ name: 'id', description: 'File id in domain source' })
  @ApiQuery({
    name: 'source',
    required: false,
    enum: ['resume', 'candidate-profile'],
  })
  @ApiResponse({ status: 200, description: 'Presigned URL generated' })
  getPresignedUrl(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('source') source?: 'resume' | 'candidate-profile',
  ) {
    const authUser = req.user as { id: string };
    return this.filesService.getPresignedUrl(authUser.id, id, source);
  }
}
