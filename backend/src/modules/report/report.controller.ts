// src/modules/report/report.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  Request,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ReportService } from './report.service';
import { CreateReportDto } from './dto/create-report.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { AddNoteDto } from './dto/add-note.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) { }

  // USER: Buat laporan
  @Post()
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createReport(@Body() createReportDto: CreateReportDto, @Request() req) {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.reportService.createReport(req.user.id, createReportDto, ip, userAgent);
  }

  // ADMIN: Lihat semua report
  @Get()
  @Roles(Role.ADMIN)
  async getReports(
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('categoryId') categoryId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.reportService.getReports(status, priority, categoryId, page, limit);
  }

  // ADMIN: Detail report
  @Get(':id')
  @Roles(Role.ADMIN)
  async getReportDetail(@Param('id') id: string) {
    return this.reportService.getReportDetail(id);
  }

  // ✅ NEW: Update status biasa (PENDING, REVIEWING)
  @Patch(':id/status')
  @Roles(Role.ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('adminNote') adminNote: string,
    @Request() req,
  ) {
    console.log('=== UPDATE STATUS ENDPOINT HIT ===');
    console.log('ID:', id);
    console.log('Status:', status);
    console.log('AdminNote:', adminNote);
    // Validasi status
    const validStatuses = ['PENDING', 'REVIEWING'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    return this.reportService.updateStatus(id, req.user.id, status, adminNote);
  }

  // ✅ Update status final (RESOLVED, REJECTED, ESCALATED) - tetap sama
  @Patch(':id/resolve')
  @Roles(Role.ADMIN)
  async resolveReport(
    @Param('id') id: string,
    @Body() resolveReportDto: ResolveReportDto,
    @Request() req,
  ) {
    return this.reportService.updateReportStatus(id, req.user.id, resolveReportDto);
  }

  // ADMIN: Tambah note
  @Post(':id/notes')
  @Roles(Role.ADMIN)
  async addNote(
    @Param('id') id: string,
    @Body() addNoteDto: AddNoteDto,
    @Request() req,
  ) {
    return this.reportService.addNote(id, req.user.id, addNoteDto);
  }

  // ADMIN: Statistik report
  @Get('admin/stats')
  @Roles(Role.ADMIN)
  async getStats() {
    return this.reportService.getReportStats();
  }
}