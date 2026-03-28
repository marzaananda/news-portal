// src/modules/comments/dto/update-comment.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCommentDto } from './create-comments.dto';
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateCommentDto extends PartialType(CreateCommentDto) {
  @IsString()
  @IsOptional()
  @IsNotEmpty({ message: 'Content cannot be empty' })
  @MinLength(2, { message: 'Content must be at least 2 characters' })
  @MaxLength(1000, { message: 'Content must not exceed 1000 characters' })
  content?: string;
}