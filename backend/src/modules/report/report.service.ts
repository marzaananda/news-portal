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

    try {
      const { reportedUserId, articleId, commentId, categoryId, title, description, evidence, priority } = createReportDto;

      // Validasi: minimal satu target yang dilapor
      if (!reportedUserId && !articleId && !commentId) {
        throw new BadRequestException('Must specify at least one target (user, article, or comment)');
      }

      // Validasi categoryId
      const categoryExists = await this.prisma.reportCategory.findUnique({
        where: { id: categoryId }
      });

      if (!categoryExists) {
        throw new BadRequestException('Category not found');
      }

      // Validasi target yang dilapor
      if (reportedUserId) {
        const userExists = await this.prisma.user.findUnique({ where: { id: reportedUserId } });
        if (!userExists) throw new NotFoundException('Reported user not found');
      }

      if (articleId) {
        const articleExists = await this.prisma.article.findUnique({ where: { id: articleId } });
        if (!articleExists) throw new NotFoundException('Article not found');
      }

      if (commentId) {
        const commentExists = await this.prisma.comment.findUnique({ where: { id: commentId } });
        if (!commentExists) throw new NotFoundException('Comment not found');
      }

      // Cek apakah user sudah pernah report target yang sama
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

      if (existingReport) {
        throw new BadRequestException('You already have an active report for this content');
      }

      // Buat laporan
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

      // ✅ TAMBAHKAN HISTORY - CREATED
      await this.prisma.reportHistory.create({
        data: {
          reportId: report.id,
          action: 'CREATED',
          newStatus: 'PENDING',
          performedBy: userId,
          note: 'Report submitted by user',
        }
      });

      console.log('[NEW REPORT]', report.id, '- Priority:', report.priority);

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
      const err = error as Error;
      console.error('=== CREATE REPORT ERROR ===');
      console.error('Error message:', err.message);
      throw error;
    }
  }
  async updateStatus(reportId: string, adminId: string, status: string, adminNote?: string) {
    console.log('=== UPDATE STATUS ===');
    console.log('Report ID:', reportId);
    console.log('New Status:', status);
    console.log('Admin ID:', adminId);
    console.log('Admin Note:', adminNote);

    const report = await this.prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    // ✅ Validasi: hanya PENDING dan REVIEWING
    const validStatuses = ['PENDING', 'REVIEWING'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    const oldStatus = report.status;

    // Update report
    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        adminNotes: adminNote
          ? (report.adminNotes || '') + `[${new Date().toISOString()}] Admin ${adminId}: ${adminNote}\n`
          : report.adminNotes,
      }
    });

    // ✅ Tambahkan history
    await this.prisma.reportHistory.create({
      data: {
        reportId,
        action: 'STATUS_CHANGED',
        oldStatus,
        newStatus: status,
        note: adminNote || `Status changed from ${oldStatus} to ${status}`,
        performedBy: adminId,
      }
    });

    return {
      success: true,
      message: `Report status updated to ${status}`,
      data: updatedReport
    };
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
          },
          // ✅ TAMBAHKAN HISTORY COUNT (opsional)
          _count: {
            select: { history: true }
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

  // ADMIN: Lihat detail report (termasuk history)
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
          select: {
            id: true,
            title: true,
            content: true,
            createdAt: true,
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                email: true
              }
            }
          }
        },
        // ✅ FIX: Ganti 'user' dengan 'author'
        comment: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            author: {  // ← Gunakan 'author'
              select: {
                id: true,
                name: true,
                username: true,
                email: true,
                avatar: true
              }
            }
          }
        },
        history: {
          orderBy: { createdAt: 'desc' }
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

    const oldStatus = report.status;

    // Lakukan action berdasarkan resolusi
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

    // Update report
    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        adminNotes: adminNote,
        resolvedBy: adminId,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined
      }
    });

    // ✅ TAMBAHKAN HISTORY - STATUS CHANGED
    await this.prisma.reportHistory.create({
      data: {
        reportId,
        action: status === 'RESOLVED' ? 'RESOLVED' : 'STATUS_CHANGED',
        oldStatus,
        newStatus: status,
        note: adminNote,
        performedBy: adminId,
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

    // ✅ TAMBAHKAN HISTORY - NOTE ADDED
    await this.prisma.reportHistory.create({
      data: {
        reportId,
        action: 'NOTE_ADDED',
        note: addNoteDto.note,
        performedBy: adminId,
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