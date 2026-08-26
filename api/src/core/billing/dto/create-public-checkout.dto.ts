import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsEmail, MinLength, IsOptional, IsIn, ValidateNested } from 'class-validator';

class AttributionTouchDto {
  @IsOptional()
  @IsString()
  utm_source?: string;

  @IsOptional()
  @IsString()
  utm_medium?: string;

  @IsOptional()
  @IsString()
  utm_campaign?: string;

  @IsOptional()
  @IsString()
  utm_content?: string;

  @IsOptional()
  @IsString()
  utm_term?: string;

  @IsOptional()
  @IsString()
  referrer?: string;

  @IsString()
  landingPage: string;

  @IsString()
  initialUrl: string;

  @IsString()
  capturedAt: string;

  @IsString()
  @IsIn(['utm', 'direct', 'referral'])
  trafficType: 'utm' | 'direct' | 'referral';
}

class AttributionSnapshotDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => AttributionTouchDto)
  firstTouch?: AttributionTouchDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AttributionTouchDto)
  lastTouch?: AttributionTouchDto;

  @IsOptional()
  @IsString()
  landingPage?: string;

  @IsOptional()
  @IsString()
  referrer?: string;

  @IsOptional()
  @IsString()
  expiresAt?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class CreatePublicCheckoutDto {
  @IsOptional()
  @IsString()
  @IsIn(['resume_complete', 'resume_pdf', 'career_kit'])
  offerId?: string;

  @IsOptional()
  @IsString()
  @IsIn(['PDF_ONLY', 'COMPLETE', 'PRO_INTERVIEW'])
  offerCode?: string;

  @ApiProperty({
    example: 'user@email.com',
    description: 'E-mail do candidato para o micro-saas',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'uuid-do-curriculo',
    description: 'ID do currículo a ser baixado',
  })
  @IsString()
  @MinLength(1)
  resumeId: string;

  @ApiProperty({
    example: '/canvas?status=success',
    description: 'Caminho interno opcional para retorno',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  returnUrl?: string;

  @IsOptional()
  @IsString()
  utmSource?: string;

  @IsOptional()
  @IsString()
  utmMedium?: string;

  @IsOptional()
  @IsString()
  utmCampaign?: string;

  @IsOptional()
  @IsString()
  utmContent?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AttributionTouchDto)
  firstTouch?: AttributionTouchDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AttributionTouchDto)
  lastTouch?: AttributionTouchDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AttributionSnapshotDto)
  attribution?: AttributionSnapshotDto;

  @IsOptional()
  @IsString()
  landingPage?: string;

  @IsOptional()
  @IsString()
  referrer?: string;

  @ApiProperty({
    example: 'COUPOM_SECRETO',
    description: 'Cupom opcional de desconto ou bypass administrativo configurado no ambiente',
    required: false,
  })
  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  uiLanguage?: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'RESUME_OPTIMIZATION', 'RESUME_PDF', 'RESUME_ADAPTATION', 'COVER_LETTER',
    'APPLICATION_MATERIALS', 'INTERVIEW_PREPARATION', 'APPLICATION_KIT', 'INTERVIEW_KIT',
  ])
  productId?:
    | 'RESUME_OPTIMIZATION'
    | 'RESUME_PDF'
    | 'RESUME_ADAPTATION'
    | 'COVER_LETTER'
    | 'APPLICATION_MATERIALS'
    | 'INTERVIEW_PREPARATION'
    | 'APPLICATION_KIT'
    | 'INTERVIEW_KIT';

  @IsOptional()
  @IsString()
  @IsIn(['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'])
  planId?: 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';
}
