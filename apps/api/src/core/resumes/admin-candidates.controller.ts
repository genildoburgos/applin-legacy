import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { CandidateProfilesService } from './candidate-profiles.service';

@ApiTags('admin/candidates')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/candidates')
export class AdminCandidatesController {
  constructor(
    private readonly candidateProfilesService: CandidateProfilesService,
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
}
