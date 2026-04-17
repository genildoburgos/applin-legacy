import { Controller, Get, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator';
import { AppConfigResponseDto } from './dto/app-config-response.dto';
import { AppConfigService } from './app-config.service';
import type { Request } from 'express';

@ApiTags('app')
@Controller('app')
export class AppConfigController {
  constructor(private readonly appConfigService: AppConfigService) { }

  @Public()
  @Get('config')
  @ApiOperation({
    summary: 'Retorna configuracoes publicas remotas para frontend',
  })
  @ApiResponse({
    status: 200,
    description: 'Configuracao publica carregada',
    type: AppConfigResponseDto,
  })
  async getConfig(@Req() req: Request): Promise<AppConfigResponseDto> {
    const authHeader = req.headers.authorization;
    let token: string | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    return this.appConfigService.getPublicConfig(token);
  }
}
