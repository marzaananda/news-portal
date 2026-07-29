// backend/src/modules/notifications/notifications.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { 
  NotificationType, 
  NotificationStatus, 
  NotificationPriority 
} from '../../common/enums/notification-type.enum'; // ✅ Import enum

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  // ✅ Create notification - Gunakan enum
  async create(createNotificationDto: CreateNotificationDto) {
    const { userId, actorId, type, title, message, link, priority, metadata } = createNotificationDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const notification = await this.prisma.notification.create({
      data: {
        type, // ✅ type sudah bertipe NotificationType
        title,
        message,
        link,
        userId,
        actorId,
        priority: priority || NotificationPriority.MEDIUM,
        metadata,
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

    return {
      success: true,
      data: notification,
    };
  }

  // ✅ Notify role request - Gunakan enum
  async notifyRoleRequest(userId: string, requestedRole: string, reason?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Dapatkan semua admin
    const admins = await this.prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true, name: true, email: true },
    });

    if (admins.length === 0) {
      return { success: true, message: 'No admin found to notify' };
    }

    // ✅ Kirim notifikasi ke semua admin dengan enum
    const notifications = await Promise.all(
      admins.map(admin =>
        this.create({
          type: NotificationType.ROLE_REQUEST, // ✅ Pakai enum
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

  // ✅ Notify report submitted - Gunakan enum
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
          type: NotificationType.REPORT_SUBMITTED, // ✅ Pakai enum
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

  // ✅ Notify role approved - Gunakan enum
  async notifyRoleApproved(userId: string, role: string, adminNote?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.create({
      type: NotificationType.ROLE_APPROVED, // ✅ Pakai enum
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

  // ✅ Notify role rejected - Gunakan enum
  async notifyRoleRejected(userId: string, role: string, adminNote?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.create({
      type: NotificationType.ROLE_REJECTED, // ✅ Pakai enum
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

  // ✅ Notify article status - Gunakan enum
  async notifyArticleStatus(
    articleId: string,
    authorId: string,
    status: 'APPROVED' | 'REJECTED' | 'REVISION',
    note?: string,
  ) {
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      select: { id: true, title: true, slug: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    let type: NotificationType;
    let title: string;
    let message: string;
    let priority: NotificationPriority;

    switch (status) {
      case 'APPROVED':
        type = NotificationType.ARTICLE_APPROVED;
        title = 'Article Approved! ✅';
        message = `Your article "${article.title}" has been approved and published.`;
        priority = NotificationPriority.MEDIUM;
        break;
      case 'REJECTED':
        type = NotificationType.ARTICLE_REJECTED;
        title = 'Article Rejected ❌';
        message = `Your article "${article.title}" has been rejected. ${note || 'Please review the feedback and resubmit.'}`;
        priority = NotificationPriority.HIGH;
        break;
      case 'REVISION':
        type = NotificationType.ARTICLE_NEEDS_REVISION;
        title = 'Article Needs Revision 📝';
        message = `Your article "${article.title}" needs revision. ${note || 'Please make the requested changes.'}`;
        priority = NotificationPriority.MEDIUM;
        break;
    }

    return this.create({
      type,
      title,
      message,
      userId: authorId,
      priority,
      link: `/editor/article/${articleId}`,
      metadata: {
        articleId,
        status,
        note,
        articleTitle: article.title,
        articleSlug: article.slug,
      },
    });
  }

  // ✅ Notify comment reply - Gunakan enum
  async notifyCommentReply(
    parentAuthorId: string,
    commentId: string,
    articleId: string,
    content: string,
    replierName: string,
  ) {
    return this.create({
      type: NotificationType.COMMENT_REPLY, // ✅ Pakai enum
      title: 'New Reply to Your Comment 💬',
      message: `${replierName} replied to your comment: "${content.substring(0, 100)}${content.length > 100 ? '...' : ''}"`,
      userId: parentAuthorId,
      priority: NotificationPriority.MEDIUM,
      link: `/articles/${articleId}#comment-${commentId}`,
      metadata: {
        commentId,
        articleId,
        content: content.substring(0, 500),
      },
    });
  }

  // ✅ Get user notifications
  async getUserNotifications(userId: string, query: any) {
    const { page = 1, limit = 20, status, type } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (status) where.status = status;
    if (type) where.type = type;

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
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

    const unreadCount = await this.prisma.notification.count({
      where: { userId, status: NotificationStatus.UNREAD },
    });

    return {
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ✅ Get unread count
  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, status: NotificationStatus.UNREAD },
    });

    return {
      success: true,
      data: { count },
    };
  }

  // ✅ Mark as read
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

  // ✅ Mark all as read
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

  // ✅ Archive notification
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

  // ✅ Delete notification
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
}