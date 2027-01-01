// backend/src/modules/users/dto/approve-role-request.dto.ts
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ApproveRoleRequestDto {
  @IsString()
  @IsIn(['USER', 'EDITOR', 'ADMIN'], {
    message: 'Invalid role. Must be one of: USER, EDITOR, ADMIN',
  })
  role: 'USER' | 'EDITOR' | 'ADMIN';

  @IsBoolean()
  approved: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}