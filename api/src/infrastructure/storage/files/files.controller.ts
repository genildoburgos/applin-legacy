import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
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
  @ApiOperation({ summary: 'Get private generated resume download URL' })
  @ApiParam({ name: 'id', description: 'Resume id' })
  @ApiResponse({ status: 200, description: 'Presigned URL generated' })
  getPresignedUrl(
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    const authUser = req.user as { id: string };
    return this.filesService.getPresignedUrl(authUser.id, id);
  }
}
