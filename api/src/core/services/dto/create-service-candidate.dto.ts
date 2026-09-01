import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateKitPublicCandidateDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsOptional()
  @MaxLength(8000)
  jobDescription?: string;

  @IsString()
  @IsOptional()
  @MinLength(1)
  rawText?: string;

  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es' = 'pt';
}
