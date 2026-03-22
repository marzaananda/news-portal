// src/modules/comments/dto/update-comment.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCommentDto } from './create-comments.dto';
export class UpdateCommentDto extends PartialType(CreateCommentDto) {}