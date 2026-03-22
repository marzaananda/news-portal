// src/modules/comments/dto/create-comment.dto.ts
import { IsString, IsNotEmpty, IsUUID, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(1000)
  content: string;

  @IsUUID()
  @IsOptional()
  parentId?: string; // Untuk reply ke komentar lain
}