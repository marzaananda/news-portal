// src/app.controller.ts
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}  // ← nama parameter prisma

  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'News Portal API',
    };
  }

  @Get('db-test')
  async testDb() {
    try {
      // Langsung akses $queryRaw dari PrismaService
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
  async testUsers() {
    try {
      // Test query ke tabel users
      const users = await this.prisma.user.findMany({
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
        }
      });
      
      return {
        success: true,
        data: users,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}