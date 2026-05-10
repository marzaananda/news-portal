// src/modules/report/enums/report-status.enum.ts
export enum ReportStatus {
  PENDING = 'PENDING',
  REVIEWING = 'REVIEWING',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
  ESCALATED = 'ESCALATED',
}

export enum ReportPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum ReportAction {
  BAN_USER = 'BAN_USER',
  DELETE_CONTENT = 'DELETE_CONTENT',
  WARNING = 'WARNING',
  NONE = 'NONE',
}