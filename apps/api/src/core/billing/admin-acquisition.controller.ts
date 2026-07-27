import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { AcquisitionService } from './acquisition.service';

@ApiTags('admin/acquisition')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/acquisition')
export class AdminAcquisitionController {
  constructor(private readonly acquisitionService: AcquisitionService) {}

  @Get()
  @ApiOperation({ summary: 'Resumo agregado de aquisição por origem e campanha' })
  async getAcquisition(@Query('days') days?: string) {
    const parsedDays = days ? Number.parseInt(days, 10) : undefined;
    return this.acquisitionService.getAcquisition(parsedDays);
  }
}
