// src/modules/articles/dto/article-query.dto.ts
import { 
  IsOptional, 
  IsString, 
  IsUUID, 
  IsInt, 
  Min, 
  IsIn,
  IsDateString,
  IsArray
} from 'class-validator';
import { Type } from 'class-transformer';

export class ArticleQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  // SEARCH
  @IsOptional()
  @IsString()
  search?: string;

  // FILTER BY CATEGORY
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  // FILTER BY MULTIPLE CATEGORIES
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  categoryIds?: string[];

  // FILTER BY TAG
  @IsOptional()
  @IsUUID()
  tagId?: string;

  // FILTER BY MULTIPLE TAGS
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  tagIds?: string[];

  // FILTER BY AUTHOR
  @IsOptional()
  @IsUUID()
  authorId?: string;

  // FILTER BY STATUS
  @IsOptional()
  @IsString()
  @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
  status?: string;

  // FILTER BY DATE RANGE
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  // FILTER BY FEATURED
  @IsOptional()
  @Type(() => Boolean)
  isFeatured?: boolean;

  // SORTING
  @IsOptional()
  @IsString()
  @IsIn(['createdAt', 'updatedAt', 'publishedAt', 'views', 'title', 'random'])
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';

  // MINIMUM VIEWS (untuk trending)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minViews?: number;
}