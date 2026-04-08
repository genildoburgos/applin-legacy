import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({ summary: 'Get aggregated dashboard data for authenticated user' })
  @ApiResponse({ status: 200, description: 'Dashboard payload loaded' })
  getUserDashboard(@Req() req: Request) {
    const authUser = req.user as { id: string };
    return this.dashboardService.getUserDashboard(authUser.id);
  }
}
