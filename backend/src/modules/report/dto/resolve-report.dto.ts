// src/modules/report/dto/resolve-report.dto.ts
import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';

export class ResolveReportDto {
  @IsString()
  @IsIn(['RESOLVED', 'REJECTED', 'ESCALATED'])
  status: string;

  @IsString()
  @IsNotEmpty()
  adminNote: string;

  @IsString()
  @IsOptional()
  action?: string; // BAN_USER, DELETE_CONTENT, WARNING, NONE
}