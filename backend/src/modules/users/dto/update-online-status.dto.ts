// backend/src/modules/users/dto/update-online-status.dto.ts
import { IsBoolean } from 'class-validator';

export class UpdateOnlineStatusDto {
  @IsBoolean()
  isOnline: boolean;
}