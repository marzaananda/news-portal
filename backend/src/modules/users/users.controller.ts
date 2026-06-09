// src/modules/users/users.controller.ts
import { 
  Controller, 
  Put, 
  Param, 
  Body, 
  Request, 
  Get, 
  Patch, 
  Query,
  Delete
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../../common/decorators/public.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  // ============ ADMIN: UPDATE USER ROLE ============
  @Put(':id/role')
  @Roles(Role.ADMIN)
  async updateUserRole(
    @Param('id') id: string,
    @Body('role') role: Role,
    @Request() req
  ) {
    // Validasi role yang dikirim
    const validRoles = ['USER', 'EDITOR', 'ADMIN'];
    if (!validRoles.includes(role)) {
      return {
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      };
    }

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

    // Cegah admin mengubah role sendiri
    if (id === req.user.id) {
      return {
        success: false,
        message: 'You cannot change your own role'
      };
    }

    // Update role
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        username: true,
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

  // ============ ADMIN: GET ALL USERS (WITH PAGINATION) ============
  @Get()
  @Roles(Role.ADMIN)
  async getAllUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('isActive') isActive?: string
  ) {
    const take = limit ? parseInt(limit) : 20;
    const currentPage = page ? parseInt(page) : 1;
    const skip = (currentPage - 1) * take;

    // Build where condition
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } }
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
          _count: {
            select: {
              articles: true,
              comments: true,
              likes: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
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
        hasPrevious: currentPage > 1
      }
    };
  }

  // ============ PUBLIC: GET USER BY USERNAME (PROFILE PAGE) ============
  @Public()
  @Get('@:username')
  async getUserByUsername(@Param('username') username: string) {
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
        lastSeen:true,
        createdAt: true,
        _count: {
          select: {
            articles: {
              where: { status: 'PUBLISHED' }
            },
            comments: true,
            likes: true
          }
        }
      }
    });

    if (!user) {
      return {
        success: false,
        message: `User @${username} not found`
      };
    }

    // Format last seen text
    let lastSeenText = null;
    if (user.lastSeen && !user.isOnline) {
      const diffMins = Math.floor((Date.now() - new Date(user.lastSeen).getTime()) / 60000);
      if (diffMins < 1) lastSeenText = 'Just now';
      else if (diffMins < 60) lastSeenText = `${diffMins} minutes ago`;
      else if (diffMins < 1440) lastSeenText = `${Math.floor(diffMins / 60)} hours ago`;
      else lastSeenText = `${Math.floor(diffMins / 1440)} days ago`;
    }

    return {
      success: true,
      data: {
        ...user,
        lastSeenText,
        joinedDate: new Date(user.createdAt).toLocaleDateString('en-US', { 
          month: 'long', 
          year: 'numeric' 
        })
      }
    };
  }

  // ============ USER: UPDATE PROFILE ============
  @Patch('profile')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req
  ) {
    const { name, bio, location, website, avatar } = updateProfileDto;

    const user = await this.prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(location !== undefined && { location }),
        ...(website !== undefined && { website }),
        ...(avatar && { avatar })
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
        isOnline: true,
        createdAt: true
      }
    });

    return {
      success: true,
      message: 'Profile updated successfully',
      data: user
    };
  }

  // ============ USER: GET MY PROFILE ============
  @Get('me')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getMyProfile(@Request() req) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.id },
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
        _count: {
          select: {
            articles: true,
            comments: true,
            likes: true
          }
        }
      }
    });

    return {
      success: true,
      data: user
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

  // ============ GET MY ONLINE STATUS ============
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
  async getOnlineUsers(@Query('limit') limit?: string) {
    const take = limit ? parseInt(limit) : 50;

    const users = await this.prisma.user.findMany({
      where: { isOnline: true, isActive: true },
      take,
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

  // ============ ADMIN: TOGGLE USER ACTIVE STATUS ============
  @Patch(':id/toggle-active')
  @Roles(Role.ADMIN)
  async toggleUserActive(
    @Param('id') id: string,
    @Request() req
  ) {
    const userToUpdate = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!userToUpdate) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    // Cegah admin menonaktifkan diri sendiri
    if (id === req.user.id) {
      return {
        success: false,
        message: 'You cannot deactivate your own account'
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
        isActive: true
      }
    });

    return {
      success: true,
      message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'}`,
      data: updatedUser
    };
  }

  // ============ ADMIN: DELETE USER ============
  @Delete(':id')
  @Roles(Role.ADMIN)
  async deleteUser(
    @Param('id') id: string,
    @Request() req
  ) {
    // Cegah admin menghapus diri sendiri
    if (id === req.user.id) {
      return {
        success: false,
        message: 'You cannot delete your own account'
      };
    }

    const userToDelete = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!userToDelete) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    // Hapus user (Prisma akan otomatis menghapus relasi karena onDelete: Cascade)
    await this.prisma.user.delete({
      where: { id }
    });

    return {
      success: true,
      message: `User ${userToDelete.name} has been deleted`
    };
  }

  // ============ GET USER STATISTICS (ADMIN) ============
  @Get('admin/stats')
  @Roles(Role.ADMIN)
  async getUserStats() {
    const [
      totalUsers,
      activeUsers,
      onlineUsers,
      adminCount,
      editorCount,
      userCount,
      newUsersThisMonth
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.user.count({ where: { isOnline: true } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
      this.prisma.user.count({ where: { role: 'EDITOR' } }),
      this.prisma.user.count({ where: { role: 'USER' } }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setDate(1)) // First day of current month
          }
        }
      })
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
        newUsersThisMonth
      }
    };
  }
}