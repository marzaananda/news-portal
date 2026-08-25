// backend/src/modules/articles/dto/update-article.dto.ts

import { PartialType } from '@nestjs/mapped-types';
import { CreateArticleDto } from './create-article.dto';
import { IsIn, IsOptional } from 'class-validator';

export class UpdateArticleDto extends PartialType(CreateArticleDto) {
  @IsOptional()
  @IsIn(['ARTICLE', 'NEWS'])
  type?: string;
}