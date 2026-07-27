import {
  Body,
  Controller,
  Post,
  Res,
  Header,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MarketingImagesService } from './marketing-images.service';
import { GenerateMarketingImageDto } from './dto/generate-marketing-image.dto';

@ApiTags('marketing-images')
@Controller('marketing-images')
export class MarketingImagesController {
  constructor(
    private readonly marketingImagesService: MarketingImagesService,
  ) {}

  @Post('generate')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Gerar imagem de marketing (PNG) a partir do template de HTML/CSS',
    description: 'Renderiza dados dinâmicos em um template Instagram 1:1 e retorna um buffer PNG.',
  })
  @ApiResponse({
    status: 201,
    description: 'Retorna a imagem PNG gerada diretamente.',
    schema: {
      type: 'string',
      format: 'binary',
    },
  })
  @Header('Content-Type', 'image/png')
  async generateImage(
    @Body() dto: GenerateMarketingImageDto,
    @Res() res: Response,
  ): Promise<void> {
    const imageBuffer = await this.marketingImagesService.generateImage(dto);
    res.end(imageBuffer);
  }
}
