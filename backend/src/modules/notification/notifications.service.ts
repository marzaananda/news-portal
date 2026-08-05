// backend/src/modules/notification/notifications.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationType, NotificationStatus, NotificationPriority } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async create(createNotificationDto: CreateNotificationDto) {
    const { userId, actorId, type, title, message, link, priority, metadata } = createNotificationDto;

    console.log('🔔 Creating notification:', {
      userId,
      actorId,
      type,
      title,
      priority,
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // ✅ Pastikan data yang dikirim sesuai schema
    const notification = await this.prisma.notification.create({
      data: {
        type,
        title,
        message,
        link: link || null,
        userId,
        actorId: actorId || null,
        priority: priority || NotificationPriority.MEDIUM,
        metadata: metadata || {},
        status: NotificationStatus.UNREAD,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    console.log('✅ Notification created:', notification.id);

    return {
      success: true,
      data: notification,
    };
  }

  async getUserNotifications(userId: string, query: any) {
    try {
      const { page = 1, limit = 20, status, type } = query;
      const skip = (Number(page) - 1) * Number(limit);
      const take = Number(limit);

      console.log('📋 Get notifications for user:', userId);
      console.log('📋 Query:', { page, limit, status, type });

      const where: any = { userId };

      if (status && status !== 'all') {
        where.status = status;
      }

      if (type && type !== 'all') {
        where.type = type;
      }

      const [notifications, total] = await Promise.all([
        this.prisma.notification.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            actor: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
        }),
        this.prisma.notification.count({ where }),
      ]);

      console.log(`📋 Found ${notifications.length} notifications, total: ${total}`);

      const unreadCount = await this.prisma.notification.count({
        where: { userId, status: NotificationStatus.UNREAD },
      });

      return {
        success: true,
        data: notifications,
        unreadCount,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      };
    } catch (error) {
      console.error('❌ Error in getUserNotifications:', error);
      throw error;
    }
  }

  async getUnreadCount(userId: string) {
    try {
      const count = await this.prisma.notification.count({
        where: { userId, status: NotificationStatus.UNREAD },
      });

      return {
        success: true,
        data: { count },
      };
    } catch (error) {
      console.error('❌ Error in getUnreadCount:', error);
      throw error;
    }
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to mark this notification');
    }

    const updated = await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: NotificationStatus.READ,
        readAt: new Date(),
      },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, status: NotificationStatus.UNREAD },
      data: {
        status: NotificationStatus.READ,
        readAt: new Date(),
      },
    });

    return {
      success: true,
      message: 'All notifications marked as read',
    };
  }

  async archive(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to archive this notification');
    }

    const updated = await this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: NotificationStatus.ARCHIVED },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async delete(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this notification');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });

    return {
      success: true,
      message: 'Notification deleted successfully',
    };
  }

  // ============ NOTIFICATION HELPERS ============

  async notifyRoleRequest(userId: string, requestedRole: string, reason?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const admins = await this.prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true, name: true, email: true },
    });

    if (admins.length === 0) {
      return { success: true, message: 'No admin found to notify' };
    }

    const notifications = await Promise.all(
      admins.map(admin =>
        this.create({
          type: NotificationType.ROLE_REQUEST,
          title: `Role Request: ${user.name || user.username}`,
          message: `${user.name || user.username} (${user.email}) is requesting to become ${requestedRole}. ${reason ? `Reason: ${reason}` : ''}`,
          userId: admin.id,
          actorId: userId,
          priority: NotificationPriority.HIGH,
          link: `/admin/users/${userId}?tab=role-request`,
          metadata: {
            userId: user.id,
            requestedRole,
            username: user.username,
            name: user.name,
            email: user.email,
            reason,
          },
        })
      )
    );

    return {
      success: true,
      message: `Notified ${admins.length} admin(s)`,
      data: notifications,
    };
  }

  async notifyRoleApproved(userId: string, role: string, adminNote?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.create({
      type: NotificationType.ROLE_APPROVED,
      title: 'Role Request Approved! 🎉',
      message: `Congratulations ${user.name || user.username}! Your request to become ${role} has been approved. ${adminNote || ''}`,
      userId: user.id,
      priority: NotificationPriority.HIGH,
      link: `/settings/profile`,
      metadata: {
        role,
        adminNote,
        approvedAt: new Date().toISOString(),
      },
    });
  }

  async notifyRoleRejected(userId: string, role: string, adminNote?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.create({
      type: NotificationType.ROLE_REJECTED,
      title: 'Role Request Rejected',
      message: `Your request to become ${role} has been rejected. ${adminNote || 'Please contact admin for more information.'}`,
      userId: user.id,
      priority: NotificationPriority.MEDIUM,
      link: `/settings/profile`,
      metadata: {
        role,
        adminNote,
        rejectedAt: new Date().toISOString(),
      },
    });
  }

  async notifyReportSubmitted(reportId: string, reporterId: string, reportedUserId?: string) {
    const admins = await this.prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true, name: true, email: true },
    });

    if (admins.length === 0) {
      return { success: true, message: 'No admin found to notify' };
    }

    const reporter = await this.prisma.user.findUnique({
      where: { id: reporterId },
      select: { id: true, name: true, username: true, email: true },
    });

    const reportedUser = reportedUserId
      ? await this.prisma.user.findUnique({
          where: { id: reportedUserId },
          select: { id: true, name: true, username: true },
        })
      : null;

    const notifications = await Promise.all(
      admins.map(admin =>
        this.create({
          type: NotificationType.REPORT_SUBMITTED,
          title: 'New Report Submitted 🚨',
          message: `A new report has been submitted by ${reporter?.name || reporter?.username || 'User'}${reportedUser ? ` against ${reportedUser.name || reportedUser.username}` : ''}. Please review it.`,
          userId: admin.id,
          actorId: reporterId,
          priority: NotificationPriority.HIGH,
          link: `/admin/reports/${reportId}`,
          metadata: {
            reportId,
            reporterId,
            reportedUserId,
            reporterName: reporter?.name,
            reporterUsername: reporter?.username,
            reportedUserName: reportedUser?.name,
            reportedUserUsername: reportedUser?.username,
          },
        })
      )
    );

    return {
      success: true,
      message: `Notified ${admins.length} admin(s)`,
      data: notifications,
    };
  }
}