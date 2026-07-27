import { Controller, Get, UseGuards, Delete, Param } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';

@UseGuards(AdminAuthGuard)
@Controller('admin/leads')
export class AdminLeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  async getLeads() {
    const leads = await this.leadsService.getAllLeads();
    return { data: leads };
  }

  @Delete(':email')
  async deleteLead(@Param('email') email: string) {
    await this.leadsService.deleteLead(email);
    return { success: true };
  }
}
