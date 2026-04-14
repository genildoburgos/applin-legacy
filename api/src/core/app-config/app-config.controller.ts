import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator';
import { AppConfigResponseDto } from './dto/app-config-response.dto';
import { AppConfigService } from './app-config.service';

@ApiTags('app')
@Controller('app')
export class AppConfigController {
  constructor(private readonly appConfigService: AppConfigService) {}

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
  getConfig(): AppConfigResponseDto {
    return this.appConfigService.getPublicConfig();
  }
}
