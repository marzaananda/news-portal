// backend/src/modules/users/admin-users.controller.ts
import {
  Controller,
  Get,
  Delete,
  Patch,
  Param,
  Query,
  Request,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';

@Controller('users')
@Roles(Role.ADMIN)
export class AdminUsersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getAllUsers(@Query() query: AdminUsersQueryDto) {
    const currentPage = Math.max(1, query.page || 1);
    const take = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (currentPage - 1) * take;

    const where: any = {};

    if (query.search?.trim()) {
      const keyword = query.search.trim();
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { email: { contains: keyword, mode: 'insensitive' } },
        { username: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive === 'true';
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          role: true,
          avatar: true,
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
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    const pages = Math.ceil(total / take);
    return {
      success: true,
      data: users,
      meta: {
        page: currentPage,
        limit: take,
        total,
        pages,
        hasNext: currentPage < pages,
        hasPrevious: currentPage > 1,
      },
    };
  }

  @Get('admin/stats')
  async getUserStats() {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      activeUsers,
      onlineUsers,
      adminCount,
      editorCount,
      userCount,
      pendingRequests,
      newUsersThisMonth,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.user.count({ where: { isOnline: true } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
      this.prisma.user.count({ where: { role: 'EDITOR' } }),
      this.prisma.user.count({ where: { role: 'USER' } }),
      this.prisma.user.count({ where: { upgradeRequestStatus: 'PENDING' } }),
      this.prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    ]);

    return {
      success: true,
      data: {
        totalUsers,
        activeUsers,
        onlineUsers,
        adminCount,
        editorCount,
        userCount,
        pendingRequests,
        newUsersThisMonth,
      },
    };
  }

  @Patch(':id/toggle-active')
  async toggleUserActive(@Param('id') id: string, @Request() req) {
    if (id === req.user.id) {
      throw new ForbiddenException('You cannot deactivate your own account');
    }

    const userToUpdate = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, isActive: true },
    });

    if (!userToUpdate) {
      throw new NotFoundException('User not found');
    }

    const nextActive = !userToUpdate.isActive;

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        isActive: nextActive,
        // Cabut refresh token dan set offline segera saat akun dinonaktifkan
        ...(!nextActive && {
          refreshToken: null,
          isOnline: false,
          lastSeen: new Date(),
        }),
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        isActive: true,
      },
    });

    return {
      success: true,
      message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'}`,
      data: updatedUser,
    };
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string, @Request() req) {
    if (id === req.user.id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    const userToDelete = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!userToDelete) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.delete({ where: { id } });

    return {
      success: true,
      message: `User ${userToDelete.name} has been deleted`,
    };
  }
}