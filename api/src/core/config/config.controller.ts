import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigResponseDto } from './dto/config-response.dto';
import { ConfigService } from './config.service';

@ApiTags('app')
@Controller('app')
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  @Get('config')
  @ApiOperation({ summary: 'Retorna configurações públicas para o frontend' })
  @ApiResponse({
    status: 200,
    description: 'Configuração pública carregada',
    type: ConfigResponseDto,
  })
  async getConfig(): Promise<ConfigResponseDto> {
    return this.configService.getPublicConfig();
  }
}
