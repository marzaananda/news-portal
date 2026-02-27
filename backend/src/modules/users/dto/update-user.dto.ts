// src/modules/users/dto/update-role.dto.ts
import { IsEnum, IsUUID } from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class UpdateRoleDto {
  @IsUUID()
  userId: string;

  @IsEnum(Role)
  role: Role;
}