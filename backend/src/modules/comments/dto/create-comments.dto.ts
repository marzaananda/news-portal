// backend/src/modules/comments/dto/create-comments.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsUUID, MinLength, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty({ message: 'Content cannot be empty' })
  @MinLength(2, { message: 'Content must be at least 2 characters' })
  @MaxLength(5000, { message: 'Content must not exceed 5000 characters' })
  content: string;

  @IsUUID()
  @IsOptional() // ✅ Jadikan optional
  articleId?: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;
}