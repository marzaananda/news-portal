// backend/src/modules/users/dto/request-role.dto.ts
import { IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RequestRoleDto {
  @IsString()
  @IsIn(['EDITOR'], { message: 'Requested role must be EDITOR' })
  requestedRole: 'EDITOR';

  @IsString()
  @IsNotEmpty({ message: 'Reason is required' })
  @MinLength(10, { message: 'Reason must be at least 10 characters' })
  @MaxLength(500, { message: 'Reason must not exceed 500 characters' })
  reason: string;
}