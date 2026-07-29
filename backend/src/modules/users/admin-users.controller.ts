// src/modules/users/admin-users.controller.ts
import {
  Controller,
  Get,
  Put,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminUsersController {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) {}

  // ============ GET ALL USERS ============
  @Get()
  async getAllUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('isActive') isActive?: string,
  ) {
    const take = limit ? parseInt(limit) : 20;
    const currentPage = page ? parseInt(page) : 1;
    const skip = (currentPage - 1) * take;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role && ['USER', 'EDITOR', 'ADMIN'].includes(role)) {
      where.role = role;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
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
            select: {
              articles: true,
              comments: true,
              likes: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      success: true,
      data: users,
      meta: {
        page: currentPage,
        limit: take,
        total,
        pages: Math.ceil(total / take),
        hasNext: currentPage < Math.ceil(total / take),
        hasPrevious: currentPage > 1,
      },
    };
  }

  // ============ GET USER STATISTICS ============
  @Get('admin/stats')
  async getUserStats() {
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
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setDate(1)),
          },
        },
      }),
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

  // ============ TOGGLE USER ACTIVE STATUS ============
  @Patch(':id/toggle-active')
  async toggleUserActive(@Param('id') id: string, @Request() req) {
    if (id === req.user.id) {
      return {
        success: false,
        message: 'You cannot deactivate your own account',
      };
    }

    const userToUpdate = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!userToUpdate) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { isActive: !userToUpdate.isActive },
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

  // ============ DELETE USER ============
  @Delete(':id')
  async deleteUser(@Param('id') id: string, @Request() req) {
    if (id === req.user.id) {
      return {
        success: false,
        message: 'You cannot delete your own account',
      };
    }

    const userToDelete = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!userToDelete) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return {
      success: true,
      message: `User ${userToDelete.name} has been deleted`,
    };
  }
}