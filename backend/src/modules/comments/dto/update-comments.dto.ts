// backend/src/modules/comments/dto/update-comments.dto.ts
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class UpdateCommentDto {
  @IsString()
  @IsNotEmpty({ message: 'Content cannot be empty' })
  @MinLength(2, { message: 'Content must be at least 2 characters' })
  @MaxLength(5000, { message: 'Content must not exceed 5000 characters' })
  content: string;
}