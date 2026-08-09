import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class FinalizePublicDraftDto {
  @IsIn(['FREE', 'PAID'])
  mode!: 'FREE' | 'PAID';

  @IsOptional()
  @IsString()
  @MaxLength(80)
  offerId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  orderId?: string;
}
