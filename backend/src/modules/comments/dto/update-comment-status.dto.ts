// backend/src/modules/comments/dto/update-comment-status.dto.ts
import { IsIn, IsString } from 'class-validator';

export class UpdateCommentStatusDto {
  @IsString()
  @IsIn(['PUBLISHED', 'HIDDEN', 'FLAGGED'], {
    message: 'Status must be PUBLISHED, HIDDEN, or FLAGGED',
  })
  status: 'PUBLISHED' | 'HIDDEN' | 'FLAGGED';
}