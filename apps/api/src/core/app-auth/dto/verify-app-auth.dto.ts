import { IsString, Length, MaxLength, MinLength } from 'class-validator';

export class VerifyAppAuthDto {
  @IsString()
  @MinLength(16)
  @MaxLength(128)
  challengeId: string;

  @IsString()
  @Length(6, 6)
  code: string;
}
