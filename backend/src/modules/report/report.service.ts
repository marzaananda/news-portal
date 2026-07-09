// src/modules/report/report.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { AddNoteDto } from './dto/add-note.dto';
import { ReportAction } from './enums/report-status.enum';

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) { }

  // USER: Buat laporan baru
  async createReport(userId: string, createReportDto: CreateReportDto, ipAddress: string, userAgent: string) {
    console.log('=== CREATE REPORT START ===');
    console.log('User ID:', userId);
    console.log('CreateReportDto:', JSON.stringify(createReportDto, null, 2));
    console.log('IP Address:', ipAddress);
    console.log('User Agent:', userAgent);

    try {
      const { reportedUserId, articleId, commentId, categoryId, title, description, evidence, priority } = createReportDto;

      // Validasi: minimal satu target yang dilapor
      if (!reportedUserId && !articleId && !commentId) {
        console.log('ERROR: No target specified');
        throw new BadRequestException('Must specify at least one target (user, article, or comment)');
      }

      // Validasi categoryId
      console.log('Checking category:', categoryId);
      const categoryExists = await this.prisma.reportCategory.findUnique({
        where: { id: categoryId }
      });
      console.log('Category exists:', !!categoryExists);

      if (!categoryExists) {
        console.log('ERROR: Category not found');
        throw new BadRequestException('Category not found');
      }

      // Validasi target yang dilapor
      if (reportedUserId) {
        console.log('Checking reported user:', reportedUserId);
        const userExists = await this.prisma.user.findUnique({ where: { id: reportedUserId } });
        console.log('Reported user exists:', !!userExists);
        if (!userExists) throw new NotFoundException('Reported user not found');
      }

      if (articleId) {
        console.log('Checking article:', articleId);
        const articleExists = await this.prisma.article.findUnique({ where: { id: articleId } });
        console.log('Article exists:', !!articleExists);
        if (!articleExists) throw new NotFoundException('Article not found');
      }

      if (commentId) {
        console.log('Checking comment:', commentId);
        const commentExists = await this.prisma.comment.findUnique({ where: { id: commentId } });
        console.log('Comment exists:', !!commentExists);
        if (!commentExists) throw new NotFoundException('Comment not found');
      }

      // Cek apakah user sudah pernah report target yang sama
      console.log('Checking existing report...');
      const existingReport = await this.prisma.report.findFirst({
        where: {
          reporterId: userId,
          OR: [
            { reportedUserId },
            { articleId },
            { commentId },
          ],
          status: { in: ['PENDING', 'REVIEWING'] }
        }
      });
      console.log('Existing report found:', !!existingReport);

      if (existingReport) {
        throw new BadRequestException('You already have an active report for this content');
      }

      // Buat laporan
      console.log('Creating report...');
      const report = await this.prisma.report.create({
        data: {
          reporterId: userId,
          reportedUserId,
          articleId,
          commentId,
          categoryId,
          title,
          description,
          evidence,
          priority: priority || 'MEDIUM',
          status: 'PENDING',
          ipAddress,
          userAgent,
        },
        include: {
          category: true,
          reporter: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      console.log('[NEW REPORT]', report.id, '- Priority:', report.priority);
      console.log('=== CREATE REPORT SUCCESS ===');

      return {
        success: true,
        message: 'Report submitted successfully. Our team will review it shortly.',
        data: {
          reportId: report.id,
          referenceCode: report.id.slice(0, 8).toUpperCase(),
          status: report.status,
        }
      };
    } catch (error) {
      // ✅ TypeScript error handling - cast error ke Error
      const err = error as Error;
      console.error('=== CREATE REPORT ERROR ===');
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      console.error('Error name:', err.name);
      throw error;
    }
  }

  // ADMIN: Lihat semua report (dengan filter)
  async getReports(
    status?: string,
    priority?: string,
    categoryId?: string,
    page: number = 1,
    limit: number = 20
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (categoryId) where.categoryId = categoryId;

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          reporter: {
            select: { id: true, name: true, email: true }
          },
          reportedUser: {
            select: { id: true, name: true, email: true }
          },
          article: {
            select: { id: true, title: true, slug: true }
          },
          comment: {
            select: { id: true, content: true }
          }
        }
      }),
      this.prisma.report.count({ where })
    ]);

    return {
      success: true,
      data: reports,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  // ADMIN: Lihat detail report
  async getReportDetail(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        category: true,
        reporter: {
          select: { id: true, name: true, email: true, createdAt: true }
        },
        reportedUser: {
          select: { id: true, name: true, email: true, role: true, isActive: true }
        },
        article: {
          select: { id: true, title: true, content: true, createdAt: true, author: true }
        },
        comment: {
          select: { id: true, content: true, createdAt: true, user: true }
        }
      }
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return {
      success: true,
      data: report
    };
  }

  // ADMIN: Update status report
  async updateReportStatus(reportId: string, adminId: string, resolveReportDto: ResolveReportDto) {
    const { status, adminNote, action } = resolveReportDto;

    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        article: true,
        comment: true,
        reportedUser: true
      }
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    if (status === 'RESOLVED') {
      switch (action) {
        case ReportAction.BAN_USER:
          if (report.reportedUserId) {
            await this.prisma.user.update({
              where: { id: report.reportedUserId },
              data: { isActive: false }
            });
          }
          break;
        case ReportAction.DELETE_CONTENT:
          if (report.articleId) {
            await this.prisma.article.update({
              where: { id: report.articleId },
              data: { status: 'ARCHIVED' }
            });
          }
          if (report.commentId) {
            await this.prisma.comment.delete({
              where: { id: report.commentId }
            });
          }
          break;
        case ReportAction.WARNING:
          console.log(`WARNING issued to user ${report.reportedUserId}: ${adminNote}`);
          break;
      }
    }

    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        adminNotes: adminNote,
        resolvedBy: adminId,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined
      }
    });

    return {
      success: true,
      message: `Report status updated to ${status}`,
      data: updatedReport
    };
  }

  // ADMIN: Tambah note ke report
  async addNote(reportId: string, adminId: string, addNoteDto: AddNoteDto) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const existingNotes = report.adminNotes || '';
    const newNote = `[${new Date().toISOString()}] Admin ${adminId}: ${addNoteDto.note}\n`;

    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        adminNotes: existingNotes + newNote
      }
    });

    return {
      success: true,
      message: 'Note added successfully'
    };
  }

  // ADMIN: Get report statistics
  async getReportStats() {
    const [
      total,
      pending,
      reviewing,
      resolved,
      rejected,
      escalated,
      urgent,
    ] = await Promise.all([
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.report.count({ where: { status: 'REVIEWING' } }),
      this.prisma.report.count({ where: { status: 'RESOLVED' } }),
      this.prisma.report.count({ where: { status: 'REJECTED' } }),
      this.prisma.report.count({ where: { status: 'ESCALATED' } }),
      this.prisma.report.count({ where: { priority: 'URGENT' } }),
    ]);

    const byCategory = await this.prisma.report.groupBy({
      by: ['categoryId'],
      _count: true,
    });

    const categories = await this.prisma.reportCategory.findMany();

    return {
      success: true,
      data: {
        total,
        pending,
        reviewing,
        resolved,
        rejected,
        escalated,
        urgent,
        byCategory: byCategory.map(item => ({
          category: categories.find(c => c.id === item.categoryId)?.name || 'Unknown',
          count: item._count,
        })),
      },
    };
  }
}