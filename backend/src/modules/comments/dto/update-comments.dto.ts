// backend/src/modules/comments/dto/update-comment.dto.ts
import { IsString, IsOptional, IsIn, MinLength, MaxLength } from 'class-validator';

export class UpdateCommentDto {
  @IsString()
  @IsOptional()
  @MinLength(2, { message: 'Content must be at least 2 characters' })
  @MaxLength(5000, { message: 'Content must not exceed 5000 characters' })
  content?: string;

  @IsString()
  @IsOptional()
  @IsIn(['PUBLISHED', 'HIDDEN', 'FLAGGED'], { 
    message: 'Status must be PUBLISHED, HIDDEN, or FLAGGED' 
  })
  status?: 'PUBLISHED' | 'HIDDEN' | 'FLAGGED';
}