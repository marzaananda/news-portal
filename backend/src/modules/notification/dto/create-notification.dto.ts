// backend/src/modules/notifications/dto/create-notification.dto.ts
import { IsString, IsNotEmpty, IsUUID, IsOptional, IsEnum, IsObject } from 'class-validator';
import { 
  NotificationType, 
  NotificationPriority,
  NotificationStatus
} from '../../../common/enums/notification-type.enum';

export class CreateNotificationDto {
  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsUUID()
  @IsOptional()
  actorId?: string;

  @IsString()
  @IsOptional()
  link?: string;

  @IsEnum(NotificationPriority)
  @IsOptional()
  priority?: NotificationPriority;

  @IsObject()
  @IsOptional()
  metadata?: any;
}

export class UpdateNotificationStatusDto {
  @IsEnum(NotificationStatus)
  @IsOptional()
  status?: NotificationStatus;
}

export class MarkAllReadDto {
  @IsString()
  @IsOptional()
  userId?: string;
}