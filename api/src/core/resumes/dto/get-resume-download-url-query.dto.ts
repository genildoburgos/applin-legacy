import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class GetResumeDownloadUrlQueryDto {
  @ApiPropertyOptional({
    description: 'Tempo de expiração da URL assinada em segundos.',
    minimum: 60,
    maximum: 3600,
    example: 900,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(60)
  @Max(3600)
  expiresInSeconds?: number;

  @ApiPropertyOptional({
    description: 'Define se a URL deve abrir no navegador (inline) ou forçar download (attachment).',
    enum: ['inline', 'attachment'],
    example: 'attachment',
  })
  @IsOptional()
  @IsIn(['inline', 'attachment'])
  disposition?: 'inline' | 'attachment';
}
