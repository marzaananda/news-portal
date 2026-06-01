// src/modules/users/users.controller.ts
import { Controller, Put, Param, Body, Request, Get, Patch } from '@nestjs/common'; // Tambahkan Patch
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateRoleDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  // Hanya ADMIN yang bisa mengubah role user lain
  @Put(':id/role')
  @Roles(Role.ADMIN)
  async updateUserRole(
    @Param('id') id: string,
    @Body('role') role: Role,
    @Request() req
  ) {
    // Cek apakah user yang di-update ada
    const userToUpdate = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!userToUpdate) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    // Update role
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true
      }
    });

    return {
      success: true,
      message: `User role updated to ${role}`,
      data: updatedUser,
      note: 'User needs to login again to get new token with updated role'
    };
  }

  // Lihat semua users (khusus admin)
  @Get()
  @Roles(Role.ADMIN)
  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        isOnline: true,  // Tambahkan isOnline
        lastSeen: true,   // Tambahkan lastSeen
        createdAt: true
      }
    });

    return {
      success: true,
      data: users
    };
  }

  // ============ UPDATE ONLINE STATUS ============
  @Patch('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateOnlineStatus(
    @Body('isOnline') isOnline: boolean,
    @Request() req
  ) {
    console.log('=== ONLINE STATUS UPDATE ===');
    console.log('User ID:', req.user.id);
    console.log('Is Online:', isOnline);

    const user = await this.prisma.user.update({
      where: { id: req.user.id },
      data: { 
        isOnline: isOnline,
        lastSeen: isOnline ? null : new Date()
      },
      select: {
        id: true,
        name: true,
        username: true,
        isOnline: true,
        lastSeen: true
      }
    });

    console.log('Updated user:', user);

    return {
      success: true,
      message: `User is now ${isOnline ? 'online' : 'offline'}`,
      data: user
    };
  }

  // ============ GET ONLINE STATUS ============
  @Get('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineStatus(@Request() req) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        isOnline: true,
        lastSeen: true
      }
    });

    return {
      success: true,
      data: user
    };
  }

  // ============ GET ALL ONLINE USERS ============
  @Get('online')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineUsers() {
    const users = await this.prisma.user.findMany({
      where: { isOnline: true, isActive: true },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        lastSeen: true
      },
      orderBy: { name: 'asc' }
    });

    return {
      success: true,
      data: users,
      total: users.length
    };
  }
}