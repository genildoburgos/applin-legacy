import { Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsObject, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

class DraftSourceDto {
  @IsIn(['existing', 'scratch']) kind!: 'existing' | 'scratch';
  @IsOptional() @IsString() @MaxLength(10000) rawText?: string;
  @IsOptional() @IsString() extractionId?: string;
  @IsOptional() @IsString() extractionToken?: string;
  @IsOptional() @IsObject() profile?: Record<string, unknown>;
}

class DraftJobDto {
  @IsOptional() @IsString() @MaxLength(8000) description?: string;
  @IsOptional() @IsString() @MaxLength(160) targetRole?: string;
  @IsOptional() @IsBoolean() specific?: boolean;
}

class DraftPreferencesDto {
  @IsIn(['pt', 'en', 'es']) language!: 'pt' | 'en' | 'es';
  @IsOptional() @IsString() templateId?: string;
}

class DraftContactDto {
  @IsEmail() email!: string;
  @IsBoolean() consentGiven!: boolean;
}

export class CreatePublicDraftDto {
  @ValidateNested() @Type(() => DraftSourceDto) source!: DraftSourceDto;
  @IsOptional() @ValidateNested() @Type(() => DraftJobDto) job?: DraftJobDto;
  @ValidateNested() @Type(() => DraftPreferencesDto) preferences!: DraftPreferencesDto;
  @ValidateNested() @Type(() => DraftContactDto) contact!: DraftContactDto;
  @IsOptional() @IsObject() attribution?: Record<string, unknown>;
}
