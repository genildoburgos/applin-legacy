import { Body, Controller, Get, Param, Patch, Query, UseGuards, Delete } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { CandidateProfilesService } from './candidate-profiles.service';
import { ResumesService } from './resumes.service';
import { UpdateFollowUpDto } from './dto/update-follow-up.dto';

@ApiTags('admin/candidates')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/candidates')
export class AdminCandidatesController {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly resumesService: ResumesService,
  ) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Obter estatísticas de distribuição geográfica e registros dos candidatos',
  })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas de candidatos obtidas com sucesso',
  })
  async getCandidatesStats() {
    return this.candidateProfilesService.getCandidatesStats();
  }

  @Get()
  @ApiOperation({
    summary: 'Listar todos os perfis de candidatos registrados (apenas admin)',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de candidatos retornada com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  async getAllCandidates(
    @Query('limit') limitStr?: string,
    @Query('cursor') cursor?: string,
  ) {
    const limit = limitStr ? parseInt(limitStr, 10) : 50;
    const { items, lastEvaluatedKey } =
      await this.candidateProfilesService.listCandidatesPaginated(limit, cursor);
    const mapped = items.map((cand) => {
      let email = cand.email;
      if (!email && cand.userId && cand.userId.startsWith('anon_')) {
        email = cand.userId.slice('anon_'.length);
      }
      return {
        ...cand,
        email,
      };
    });
    // Sort candidates by createdAt descending
    const sorted = mapped.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return {
      items: sorted,
      cursor: lastEvaluatedKey
        ? Buffer.from(JSON.stringify(lastEvaluatedKey)).toString('base64')
        : null,
    };
  }

  @Get(':id/resumes')
  @ApiOperation({
    summary: 'Listar currículos e vagas de um candidato específico (apenas admin)',
  })
  @ApiResponse({ status: 200, description: 'Lista de currículos do candidato' })
  async getCandidateResumes(@Param('id') candidateId: string) {
    const resumes = await this.resumesService.findByCandidateId(candidateId);
    const bypassToken = this.resumesService.getAdminBypassToken();
    return resumes.map((resume) => ({
      ...resume,
      publicEditToken: bypassToken,
    }));
  }

  @Patch(':id/follow-up')
  @ApiOperation({ summary: 'Atualizar status de follow-up do candidato no WhatsApp' })
  @ApiResponse({ status: 200, description: 'Status de follow-up atualizado com sucesso' })
  async updateFollowUp(
    @Param('id') id: string,
    @Body() dto: UpdateFollowUpDto,
  ) {
    return this.candidateProfilesService.updateFollowUpStatus(id, dto.whatsappFollowUp);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deletar perfil de candidato e todos os currículos associados',
  })
  async deleteCandidate(@Param('id') id: string) {
    // 1. Buscar currículos associados e deletar
    const resumes = await this.resumesService.findByCandidateId(id);
    for (const resume of resumes) {
      await this.resumesService.deleteResume(resume.id);
    }
    // 2. Deletar candidato
    await this.candidateProfilesService.deleteCandidate(id);
    return { success: true };
  }
}
