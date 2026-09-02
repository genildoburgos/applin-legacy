import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class WhatsappSandboxIdentityDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  instance: string;

  @IsString()
  @MinLength(8)
  @MaxLength(30)
  number: string;
}

export class WhatsappSandboxMessageDto extends WhatsappSandboxIdentityDto {

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  pushName?: string;
}
