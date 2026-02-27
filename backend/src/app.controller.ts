// src/app.controller.ts
import { Controller, Get, Request } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { Public } from './common/decorators/public.decorator';

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  @Get('health')
  @Public()
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'News Portal API',
    };
  }

  @Get('db-test')
  @Public()
  async testDb() {
    try {
      const result = await this.prisma.$queryRaw`
        SELECT current_database() as db, current_timestamp as time
      `;
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('users-test')
  @Public()
  async testUsers() {
    try {
      const users = await this.prisma.user.findMany({
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          isActive: true,
          createdAt: true
        }
      });
      
      return {
        success: true,
        data: users,
        total: users.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('profile')
  async getProfile(@Request() req) {
    // req.user sudah diisi oleh JWT Strategy
    const user = req.user;
    
    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isActive: user.isActive
      },
      message: 'Profile retrieved successfully'
    };
  }
}