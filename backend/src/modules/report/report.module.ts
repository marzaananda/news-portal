// src/modules/report/report.module.ts
import { Module } from '@nestjs/common';
import { ReportController } from './report.controller';
import { ReportCategoryController } from './report-category.controller';  // ← IMPORT
import { ReportService } from './report.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [
    ReportController,
    ReportCategoryController,  // ← DAFTARKAN DI SINI
  ],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}