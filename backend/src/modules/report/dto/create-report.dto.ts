// src/modules/report/dto/create-report.dto.ts
import { IsString, IsNotEmpty, IsUUID, IsOptional, IsUrl, IsIn } from 'class-validator';

export class CreateReportDto {
  @IsUUID()
  @IsOptional()
  reportedUserId?: string;

  @IsUUID()
  @IsOptional()
  articleId?: string;

  @IsUUID()
  @IsOptional()
  commentId?: string;

  @IsUUID()
  @IsNotEmpty()
  categoryId: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsUrl()
  @IsOptional()
  evidence?: string;

  @IsString()
  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  @IsOptional()
  priority?: string;
}