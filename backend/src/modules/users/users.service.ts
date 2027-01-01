// backend/src/modules/users/users.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notification/notifications.service';
import { NotificationPriority, NotificationType } from '@prisma/client';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        role: true,
        isActive: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true,
        updatedAt: true,
        upgradeRequestStatus: true,
        upgradeRequestedAt: true,
        _count: {
          select: { articles: true, comments: true, likes: true },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByUsername(username: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        username: { equals: username.trim(), mode: 'insensitive' },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            articles: { where: { status: 'PUBLISHED' } },
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException(`User @${username} not found`);
    return user;
  }

  async updateProfile(userId: string, data: UpdateProfileDto) {
    const { name, bio, location, website, avatar } = data;

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(bio !== undefined && { bio: bio.trim() }),
        ...(location !== undefined && { location: location.trim() }),
        ...(website !== undefined && { website: website.trim() }),
        ...(avatar !== undefined && { avatar: avatar.trim() }),
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        role: true,
        isOnline: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateOnlineStatus(userId: string, isOnline: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isOnline,
        lastSeen: isOnline ? null : new Date(),
      },
      select: {
        id: true,
        name: true,
        username: true,
        isOnline: true,
        lastSeen: true,
      },
    });
  }

  async getOnlineStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, isOnline: true, lastSeen: true },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getOnlineUsers(limit = 50) {
    const safeLimit = Math.min(100, Math.max(1, limit));
    return this.prisma.user.findMany({
      where: { isOnline: true, isActive: true },
      take: safeLimit,
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        lastSeen: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async getMyProfile(userId: string) {
    return this.findById(userId);
  }

  async requestRole(userId: string, requestedRole: 'EDITOR', reason: string) {
    if (requestedRole !== 'EDITOR') {
      throw new BadRequestException('Only EDITOR role can be requested');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, upgradeRequestStatus: true },
    });

    if (!user) throw new NotFoundException('User not found');
    if (user.role !== 'USER') {
      throw new BadRequestException(`You are already a ${user.role}`);
    }
    if (user.upgradeRequestStatus === 'PENDING') {
      throw new BadRequestException(
        'You already have a pending role request. Please wait for admin approval.',
      );
    }

    const requestedAt = new Date();
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        upgradeRequestedAt: requestedAt,
        upgradeRequestStatus: 'PENDING',
      },
    });

    await this.notificationsService.notifyRoleRequest(
      userId,
      requestedRole,
      reason.trim(),
    );

    return {
      userId,
      requestedRole,
      status: 'PENDING',
      requestedAt: requestedAt.toISOString(),
    };
  }

  async getPendingRoleRequests() {
    return this.prisma.user.findMany({
      where: { upgradeRequestStatus: 'PENDING' },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        upgradeRequestedAt: true,
        upgradeRequestStatus: true,
      },
      orderBy: { upgradeRequestedAt: 'desc' },
    });
  }

  async approveRoleRequest(
    userId: string,
    adminId: string,
    role: 'USER' | 'EDITOR' | 'ADMIN',
    approved: boolean,
    adminNote?: string,
  ) {
    if (userId === adminId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    const userToUpdate = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, upgradeRequestStatus: true },
    });

    if (!userToUpdate) throw new NotFoundException('User not found');

    const isPending = userToUpdate.upgradeRequestStatus === 'PENDING';
    const updateData: any = {};

    // KRITIS: Role hanya diubah jika disetujui (approved === true)
    if (approved) {
      updateData.role = role;
      // Cabut refresh token saat role berubah agar token baru mencerminkan role terbaru
      if (userToUpdate.role !== role) {
        updateData.refreshToken = null;
      }
    }

    if (isPending) {
      updateData.upgradeRequestStatus = approved ? 'APPROVED' : 'REJECTED';
    } else if (!approved) {
      throw new BadRequestException('No pending role request to reject');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        upgradeRequestStatus: true,
        updatedAt: true,
      },
    });

    if (isPending) {
      if (approved) {
        await this.notificationsService.notifyRoleApproved(
          userId,
          role,
          adminNote || 'Congratulations! Your request has been approved.',
        );
      } else {
        await this.notificationsService.notifyRoleRejected(
          userId,
          role,
          adminNote ||
            'Your request has been rejected. Please contact admin for more information.',
        );
      }
    } else {
      await this.notificationsService.create({
        type: NotificationType.SYSTEM_ANNOUNCEMENT,
        title: 'Role Updated by Admin',
        message: `Your role has been updated to ${role} by admin. ${adminNote || ''}`.trim(),
        userId,
        actorId: adminId,
        priority: NotificationPriority.MEDIUM,
        link: '/settings/profile',
        metadata: {
          newRole: role,
          oldRole: userToUpdate.role,
          adminNote,
          changedBy: adminId,
        },
      });
    }

    return {
      success: true,
      message: approved
        ? `User role updated to ${role}`
        : `Role request for ${role} rejected`,
      data: updatedUser,
    };
  }
}