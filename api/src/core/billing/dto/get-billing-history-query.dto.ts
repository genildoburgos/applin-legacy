import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class GetBillingHistoryQueryDto {
  @ApiPropertyOptional({
    description: 'Quantidade de itens por página (1..50). Padrão: 20.',
    minimum: 1,
    maximum: 50,
    example: 20,
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined ? undefined : Number.parseInt(String(value), 10),
  )
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;

  @ApiPropertyOptional({
    description:
      'Cursor opaco para paginação (base64url do LastEvaluatedKey da consulta por GSI).',
    example: 'eyJ1c2VySWQiOiJ1c2VyLTEiLCJjcmVhdGVkQXQiOjE3MDAwMDAwMDAsInBheW1lbnRJZCI6InBheS0xIn0',
  })
  @IsOptional()
  @IsString()
  cursor?: string;
}
