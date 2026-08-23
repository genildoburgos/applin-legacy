import { ApiProperty } from '@nestjs/swagger';

export class AppAuthAccountResponseDto {
  @ApiProperty({ example: 'app_6a8c2e7d...' })
  id: string;

  @ApiProperty({ example: 'usuario@exemplo.com', format: 'email' })
  email: string;

  @ApiProperty({ example: 'ACTIVE', enum: ['ACTIVE', 'DELETED'] })
  status: 'ACTIVE' | 'DELETED';

  @ApiProperty({ example: 1710000000000, description: 'Timestamp Unix em milissegundos.' })
  createdAt: number;

  @ApiProperty({ example: 1710000000000, description: 'Timestamp Unix em milissegundos.' })
  updatedAt: number;
}

export class AppAuthChallengeResponseDto {
  @ApiProperty({ example: true })
  accepted: true;

  @ApiProperty({
    example: '00000000-0000-0000-0000-000000000000',
    description: 'ID necessário para a etapa de verificação.',
  })
  challengeId: string;

  @ApiProperty({ example: 600, description: 'Validade do código em segundos.' })
  expiresInSeconds: number;
}

export class AppAuthSessionResponseDto {
  @ApiProperty({ example: 2592000, description: 'Validade da sessão em segundos.' })
  expiresInSeconds: number;

  @ApiProperty({ type: AppAuthAccountResponseDto })
  account: AppAuthAccountResponseDto;
}

export class AppAuthMeResponseDto {
  @ApiProperty({ type: AppAuthAccountResponseDto })
  account: AppAuthAccountResponseDto;
}

export class AppAuthLogoutResponseDto {
  @ApiProperty({ example: true })
  revoked: true;
}
