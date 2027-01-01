// backend/src/modules/users/dto/admin-users-query.dto.ts
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class AdminUsersQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(['USER', 'EDITOR', 'ADMIN'])
  role?: 'USER' | 'EDITOR' | 'ADMIN';

  @IsOptional()
  @IsIn(['true', 'false'])
  isActive?: 'true' | 'false';
}