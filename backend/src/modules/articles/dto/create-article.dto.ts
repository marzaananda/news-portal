// backend/src/modules/articles/dto/create-article.dto.ts

import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  IsUUID, 
  IsBoolean, 
  IsDateString, 
  IsIn,
  IsArray 
} from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  excerpt?: string;

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsArray()
  @IsOptional()
  tagIds?: string[];

  @IsString()
  @IsOptional()
  featuredImage?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  // ✅ BARU
  @IsString()
  @IsOptional()
  @IsIn(['ARTICLE', 'NEWS'])
  type?: string;

  // ✅ BARU: News fields
  @IsString()
  @IsOptional()
  newsSource?: string;

  @IsString()
  @IsOptional()
  newsLocation?: string;

  @IsDateString()
  @IsOptional()
  newsDate?: string;

  @IsBoolean()
  @IsOptional()
  isBreaking?: boolean;

  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;
}