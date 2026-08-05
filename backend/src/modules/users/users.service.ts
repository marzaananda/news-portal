// src/modules/users/users.service.ts
import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notification/notifications.service';
import { NotificationPriority, NotificationType } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  // ============ GET USER BY ID ============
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
          select: {
            articles: true,
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // ============ GET USER BY USERNAME ============
  async findByUsername(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        role: true,
        isOnline: true,
        isActive: true,
        lastSeen: true,
        createdAt: true,
        _count: {
          select: {
            articles: {
              where: { status: 'PUBLISHED' },
            },
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User @${username} not found`);
    }

    return user;
  }

  // ============ UPDATE PROFILE ============
  async updateProfile(userId: string, data: any) {
    const { name, bio, location, website, avatar } = data;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(location !== undefined && { location }),
        ...(website !== undefined && { website }),
        ...(avatar && { avatar }),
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

    return user;
  }

  // ============ UPDATE ONLINE STATUS ============
  async updateOnlineStatus(userId: string, isOnline: boolean) {
    const user = await this.prisma.user.update({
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

    return user;
  }

  // ============ GET ONLINE STATUS ============
  async getOnlineStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        isOnline: true,
        lastSeen: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // ============ GET ONLINE USERS ============
  async getOnlineUsers(limit: number = 50) {
    const users = await this.prisma.user.findMany({
      where: { isOnline: true, isActive: true },
      take: limit,
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        lastSeen: true,
      },
      orderBy: { name: 'asc' },
    });

    return users;
  }

  // ============ GET MY PROFILE ============
  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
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
          select: {
            articles: true,
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // ============ REQUEST ROLE ============
  async requestRole(userId: string, requestedRole: string, reason: string) {
    const validRoles = ['EDITOR', 'ADMIN'];
    if (!validRoles.includes(requestedRole)) {
      throw new BadRequestException(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === requestedRole) {
      throw new BadRequestException(`You are already a ${requestedRole}`);
    }

    if (user.upgradeRequestStatus === 'PENDING') {
      throw new BadRequestException('You already have a pending role request. Please wait for admin approval.');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        upgradeRequestedAt: new Date(),
        upgradeRequestStatus: 'PENDING',
      },
    });

    // Kirim notifikasi ke admin
    await this.notificationsService.notifyRoleRequest(userId, requestedRole, reason);

    return {
      userId,
      requestedRole,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
  }

  // ============ GET PENDING ROLE REQUESTS (ADMIN) ============
  async getPendingRoleRequests() {
    const users = await this.prisma.user.findMany({
      where: {
        upgradeRequestStatus: 'PENDING',
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        upgradeRequestedAt: true,
        upgradeRequestStatus: true,
      },
      orderBy: {
        upgradeRequestedAt: 'desc',
      },
    });

    return users;
  }

  // ============ APPROVE/REJECT ROLE REQUEST (ADMIN) ============
async approveRoleRequest(
  userId: string,
  adminId: string,
  role: string,
  approved: boolean,
  adminNote?: string,
) {
  const validRoles = ['USER', 'EDITOR', 'ADMIN'];
  if (!validRoles.includes(role)) {
    throw new BadRequestException(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
  }

  const userToUpdate = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  if (!userToUpdate) {
    throw new NotFoundException('User not found');
  }

  if (userId === adminId) {
    throw new ForbiddenException('You cannot change your own role');
  }

  // ✅ Cek status dengan lebih baik
  console.log('📝 User upgrade status:', userToUpdate.upgradeRequestStatus);
  
  // ✅ Jika tidak ada pending request, tetap bisa update role (direct change)
  const isApproved = approved !== undefined ? approved : true;

  const updateData: any = {
    role,
  };

  // ✅ Update status request jika ada
  if (userToUpdate.upgradeRequestStatus === 'PENDING') {
    updateData.upgradeRequestStatus = isApproved ? 'APPROVED' : 'REJECTED';
  } else {
    // ✅ Jika tidak ada pending request, tetap update role tanpa mengubah status
    console.log('📝 No pending request, updating role directly');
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

  // ✅ Kirim notifikasi ke user jika ada pending request
  if (userToUpdate.upgradeRequestStatus === 'PENDING') {
    if (isApproved) {
      await this.notificationsService.notifyRoleApproved(
        userId,
        role,
        adminNote || 'Congratulations! Your request has been approved.',
      );
    } else {
      await this.notificationsService.notifyRoleRejected(
        userId,
        role,
        adminNote || 'Your request has been rejected. Please contact admin for more information.',
      );
    }
  } else {
    // ✅ Kirim notifikasi untuk direct role change
    await this.notificationsService.create({
      type: NotificationType.SYSTEM_ANNOUNCEMENT,
      title: 'Role Updated by Admin',
      message: `Your role has been updated to ${role} by admin. ${adminNote || ''}`,
      userId: userId,
      actorId: adminId,
      priority: NotificationPriority.MEDIUM,
      link: `/settings/profile`,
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
    message: `User role ${isApproved ? 'updated to' : 'rejected for'} ${role}`,
    data: updatedUser,
  };
}
}