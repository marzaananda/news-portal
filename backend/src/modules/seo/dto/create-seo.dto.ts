import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';

export class CreateSeoDto {
  @IsUUID()
  @IsOptional()
  articleId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(60, { message: 'Meta title should be max 60 characters' })
  metaTitle?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160, { message: 'Meta description should be max 160 characters' })
  metaDescription?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200, { message: 'Meta keywords should be max 200 characters' })
  metaKeywords?: string;
}