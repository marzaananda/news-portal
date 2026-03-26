// src/modules/comments/dto/update-comment.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCommentDto } from './create-comments.dto';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateCommentDto extends PartialType(CreateCommentDto) {
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(1000)
  content?: string;
}