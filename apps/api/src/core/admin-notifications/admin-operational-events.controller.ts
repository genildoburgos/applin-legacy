import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guard/auth.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user-role.enum';
import { AdminNotificationsService } from './admin-notifications.service';
import { RecentOperationalEventResponseDto } from './dto/recent-operational-event-response.dto';

@ApiTags('admin-notifications')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/notifications/events')
export class AdminOperationalEventsController {
  constructor(
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  @Get('recent')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Get recent operational events (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Recent operational events',
    type: RecentOperationalEventResponseDto,
    isArray: true,
  })
  getRecentEvents(): RecentOperationalEventResponseDto[] {
    return this.adminNotificationsService.getRecentOperationalEvents();
  }
}
